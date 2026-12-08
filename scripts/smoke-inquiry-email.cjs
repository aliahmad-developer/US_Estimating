/* Explicit opt-in provider smoke test; no database access, no real recipients.
   Default is a dry run. Never supplies the company mailbox from environment. */
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const ts = require('typescript');
const root = path.resolve(__dirname, '..');
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'inquiry-provider-smoke-'));
const send = process.argv.length === 3 && process.argv[2] === '--send-test-emails';
async function main() {
  if (process.argv.length > 2 && !send) throw new Error('unknown_flag');
  fs.mkdirSync(path.join(temp, 'node_modules/server-only'), { recursive: true });
  fs.writeFileSync(path.join(temp, 'node_modules/server-only/index.js'), 'module.exports = {};');
  for (const name of ['inquiry-reference.ts', 'email-templates/legacy/inquiry-email-templates.ts', 'email-templates/legacy/inquiry-email-templates-v4.ts', 'inquiry-email-delivery.ts']) {
    const source = fs.readFileSync(path.join(root, 'src/features/inquiries/server', name), 'utf8');
    const out = ts.transpileModule(source, { fileName: name, compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS }, reportDiagnostics: true });
    if (out.diagnostics?.some(d => d.category === ts.DiagnosticCategory.Error)) throw new Error('transpile_failed');
    fs.writeFileSync(path.join(temp, name.replace(/\.ts$/, '.js')), out.outputText);
  }
  const { createInquiryReference } = require(path.join(temp, 'inquiry-reference.js'));
  const { readProviderConfig, prepareEmail, sendPreparedEmail } = require(path.join(temp, 'inquiry-email-delivery.js'));
  const config = readProviderConfig({
    RESEND_API_KEY: send ? process.env.RESEND_API_KEY : 're_dry_run',
    RESEND_FROM: process.env.RESEND_FROM || (send ? '' : 'US Estimating <inquiries@notifications.usestimating.com>'),
    RESEND_NOTIFY_TO: 'delivered@resend.dev',
    RESEND_REPLY_TO_EMAIL: 'delivered@resend.dev',
  });
  if (!config) throw new Error('invalid_sender_or_api_key');
  console.log(send ? 'LIVE PROVIDER TEST: four synthetic sends to Resend test addresses only.' : 'DRY RUN: no external requests.');
  for (const kind of ['contact', 'quote']) {
    const parent = randomUUID();
    const reference = createInquiryReference(kind);
    for (const branch of ['internal', 'customer']) {
      const job = { id: randomUUID(), contact_inquiry_id: kind === 'contact' ? parent : null, quote_request_id: kind === 'quote' ? parent : null,
        message_kind: branch === 'internal' ? 'internal_notification' : 'customer_acknowledgement', template_key: `${kind}_${branch}_v3`, idempotency_key: `inquiry/${kind}/${parent}/${branch}/v3`, attempt_count: 0 };
      // One simulated bounce deliberately exercises the provider's test facility.
      const row = { id: parent, reference, full_name: 'Synthetic Test', email: kind === 'quote' ? 'bounced@resend.dev' : 'delivered@resend.dev', topic: 'General question', scope: 'Selected trades', project_name: 'Synthetic construction project', message: 'Synthetic contact message', document_link: kind === 'quote' ? 'https://example.invalid/sample' : null, attachments: [] };
      const prepared = prepareEmail(job, row, config);
      const payload = JSON.parse(prepared.body);
      if (payload.to.length !== 1 || !['delivered@resend.dev', 'bounced@resend.dev'].includes(payload.to[0])) throw new Error('unsafe_recipient');
      if (!send) { console.log(`${job.template_key}: rendered (${payload.to[0]})`); continue; }
      const outcome = await sendPreparedEmail(config, job, prepared.body);
      if (outcome.outcome !== 'accepted') {
        // Never print API responses, secrets or request bodies. Do not automatically resend.
        console.error(`${job.template_key}: ${outcome.outcome} (${outcome.errorCode || 'unknown'})`);
        process.exitCode = 1;
        return;
      }
      console.log(`${job.template_key}: accepted, provider ID ${outcome.providerId} (${payload.to[0]})`);
      // Stay below common provider request rate limits; no blind retry.
      await new Promise(resolve => setTimeout(resolve, 1100));
    }
  }
  if (send) console.log('Check the provider dashboard for three simulated deliveries and one simulated bounce. Acceptance is not proof of delivery.');
}
main().catch(error => { console.error('Smoke test stopped:', ['unknown_flag','transpile_failed','invalid_sender_or_api_key','unsafe_recipient'].includes(error.message) ? error.message : 'unexpected_error'); process.exitCode = 1; }).finally(() => fs.rmSync(temp, { recursive: true, force: true }));
