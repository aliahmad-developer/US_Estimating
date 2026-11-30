/* Synthetic tests: compile the isolated server modules into a temporary directory.
   No Supabase credentials, API requests, customer data or production writes. */
const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const ts = require('typescript');
const root = path.resolve(__dirname, '..');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'inquiry-email-tests-'));
after(() => fs.rmSync(tmp, { recursive: true, force: true }));
const serverDir = 'src/features/inquiries/server/';
// The temporary harness is server-only. This stub is never installed into the app.
fs.mkdirSync(path.join(tmp, 'node_modules/server-only'), { recursive: true });
fs.writeFileSync(path.join(tmp, 'node_modules/server-only/index.js'), 'module.exports = {};');
for (const file of ['inquiry-reference.ts', 'inquiry-email-templates.ts', 'inquiry-email-templates-v4.ts', 'inquiry-email-delivery.ts', 'inquiry-email.ts']) {
  const result = ts.transpileModule(fs.readFileSync(path.join(root, serverDir, file), 'utf8'), {
    fileName: file, compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS }, reportDiagnostics: true,
  });
  assert.equal(result.diagnostics?.filter(d => d.category === ts.DiagnosticCategory.Error).length, 0);
  fs.writeFileSync(path.join(tmp, file.replace(/\.ts$/, '.js')), result.outputText);
}
const delivery = require(path.join(tmp, 'inquiry-email-delivery.js'));
const config = { apiKey: 're_test', from: 'US Estimating <inquiries@notifications.usestimating.com>', notifyTo: 'team@example.invalid', replyTo: 'reply@example.invalid' };
const parent = 'aaaaaaaa-1111-4111-8111-aaaaaaaaaaaa';
const jobId = 'bbbbbbbb-1111-4111-8111-bbbbbbbbbbbb';
const provider = 'cccccccc-1111-4111-8111-cccccccccccc';
const jobFor = (kind, internal, attempt_count = 0) => ({ id: jobId, contact_inquiry_id: kind === 'contact' ? parent : null, quote_request_id: kind === 'quote' ? parent : null, message_kind: internal ? 'internal_notification' : 'customer_acknowledgement', template_key: `${kind}_${internal ? 'internal' : 'customer'}_v3`, idempotency_key: `inquiry/${kind}/${parent}/${internal ? 'internal' : 'customer'}/v3`, attempt_count });
const sampleBytes = Buffer.from('%PDF-1.4\nsynthetic test');
const sampleFile = { original_name: 'sample.pdf', object_path: `${parent}/${jobId}.pdf`, content_type: 'application/pdf', size_bytes: sampleBytes.length };
const sampleAttachment = { filename: sampleFile.original_name, content: sampleBytes.toString('base64'), content_type: sampleFile.content_type };
const attachmentsFor = kind => kind === 'quote' ? [sampleAttachment] : [];
const rowFor = kind => ({ id: parent, reference: `US-${kind === 'contact' ? 'C' : 'Q'}-${parent.toUpperCase()}`, full_name: 'Example Person', email: 'customer@example.invalid', phone: '+1 555 0100', topic: 'General question', project_name: 'private-plan.pdf', message: 'https://private.invalid/message', notes: 'https://private.invalid/notes', trades: 'private/path', scope: 'Selected trades', document_link: 'https://private.invalid/drawing', attachments: [sampleFile] });
for (const kind of ['contact', 'quote']) for (const internal of [false, true]) {
  test(`${kind} ${internal ? 'internal' : 'customer'} V3 email includes the approved content and no storage paths`, () => {
    const job = jobFor(kind, internal), row = rowFor(kind);
    const prepared = delivery.prepareEmail(job, row, config, attachmentsFor(kind)), payload = JSON.parse(prepared.body);
    assert.equal(payload.to[0], internal ? config.notifyTo : row.email);
    assert.equal(payload.reply_to, internal ? row.email : config.replyTo);
    assert.equal(prepared.digest, delivery.sha256(prepared.body));
    assert.deepEqual(delivery.prepareEmail(job, row, config, attachmentsFor(kind)), prepared);
    assert.notEqual(delivery.prepareEmail(job, row, { ...config, from: 'changed@notifications.usestimating.com' }, attachmentsFor(kind)).digest, prepared.digest);
    assert.ok(!prepared.body.includes(sampleFile.object_path));
    if (kind === 'quote') { assert.deepEqual(payload.attachments, [sampleAttachment]); assert.ok(payload.text.includes(row.document_link)); } else assert.equal(payload.attachments, undefined);
    if (internal) assert.ok(payload.text.includes(kind === 'contact' ? row.message : row.project_name));
    else assert.ok(!payload.text.includes(row.message));
    assert.ok(payload.html.includes(row.reference));
    assert.ok(payload.text.includes(row.reference));
    assert.equal(payload.tags[0].value, jobId);
    if (!internal) assert.ok(!payload.html.includes(row.email));
    if (internal && kind === 'quote') assert.ok(payload.text.includes('1 attached file'));
  });
}
test('wrong parent, template, idempotency key or reference fail closed', () => {
  const job = jobFor('contact', true), row = rowFor('contact');
  for (const changed of [{ ...job, template_key: 'quote_internal_v3' }, { ...job, idempotency_key: 'different' }, { ...job, quote_request_id: parent }]) assert.throws(() => delivery.prepareEmail(changed, row, config));
  assert.throws(() => delivery.prepareEmail(job, { ...row, reference: 'US-C-OTHER' }, config));
  assert.throws(() => delivery.prepareEmail(job, { ...row, email: 'a@example.invalid\r\nBcc: b@example.invalid' }, config));
});
test('worker authentication and verified-domain configuration fail closed', () => {
  const secret = 'a'.repeat(64);
  assert.equal(delivery.authorizeWorker(`Bearer ${secret}`, secret), true);
  assert.equal(delivery.authorizeWorker('Bearer nope', secret), false);
  assert.equal(delivery.authorizeWorker('Bearer x', 'x'), false);
  const env = { RESEND_API_KEY: config.apiKey, RESEND_FROM: config.from, RESEND_NOTIFY_TO: config.notifyTo, RESEND_REPLY_TO_EMAIL: config.replyTo, RESEND_WEBHOOK_SECRET: 'whsec_test' };
  assert.deepEqual(delivery.readDispatchConfig(env), config);
  assert.equal(delivery.readDispatchConfig({ ...env, RESEND_FROM: 'test@usestimating.com' }), null);
  assert.equal(delivery.readDispatchConfig({ ...env, RESEND_WEBHOOK_SECRET: '' }), null);
  assert.deepEqual(delivery.readProviderConfig({ ...env, RESEND_WEBHOOK_SECRET: '' }), config);
  assert.deepEqual(delivery.readDispatchConfig({ ...env, RESEND_WEBHOOK_SECRET: '', NODE_ENV: 'development', INQUIRY_EMAIL_ALLOW_UNTRACKED_LOCAL_TEST: 'true' }), config);
  assert.equal(delivery.readDispatchConfig({ ...env, RESEND_WEBHOOK_SECRET: '', NODE_ENV: 'production', INQUIRY_EMAIL_ALLOW_UNTRACKED_LOCAL_TEST: 'true' }), null);
});
test('database wake-up signatures match PostgreSQL HMAC and expire', () => {
  const { createHmac } = require('node:crypto');
  const secret = 'a'.repeat(64), epoch = 1796040000;
  const sign = (t, key = secret) => `Dispatch v1.${t}.${createHmac('sha256', key).update(`usestimating:inquiry-email-dispatch:v1:${t}`).digest('hex')}`;
  const header = sign(epoch);
  assert.equal(header, 'Dispatch v1.1796040000.92161ae8c64901b32c39428b70c67c1195b27db264b8690b74f32847a263c0f7');
  assert.equal(delivery.authorizeWorker(header, secret, epoch), true);
  assert.equal(delivery.authorizeWorker(header, secret, epoch + 300), true);
  assert.equal(delivery.authorizeWorker(header, secret, epoch + 301), false);
  assert.equal(delivery.authorizeWorker(header, secret, epoch - 31), false);
  assert.equal(delivery.authorizeWorker(sign(epoch, 'b'.repeat(64)), secret, epoch), false);
  assert.equal(delivery.authorizeWorker(header.replace(/.$/, c => c === '0' ? '1' : '0'), secret, epoch), false);
  assert.equal(delivery.authorizeWorker(header.replace('v1.', 'v2.'), secret, epoch), false);
  assert.equal(delivery.authorizeWorker(header, undefined, epoch), false);
});
test('provider request uses exact body, idempotency key and bounded timeout', async () => {
  const job = jobFor('quote', false), prepared = delivery.prepareEmail(job, rowFor('quote'), config, [sampleAttachment]);
  const result = await delivery.sendPreparedEmail(config, job, prepared.body, async (url, init) => {
    assert.equal(url, 'https://api.resend.com/emails');
    assert.equal(init.headers['Idempotency-Key'], job.idempotency_key);
    assert.equal(init.body, prepared.body);
    assert.ok(init.signal instanceof AbortSignal);
    return Response.json({ id: provider });
  });
  assert.deepEqual(result, { outcome: 'accepted', providerId: provider });
});
test('explicit rejection, bounded backoff and ambiguous response classification', async () => {
  const job = jobFor('contact', true, 2);
  const response = (status, headers = {}) => async () => new Response('{}', { status, headers });
  const send = transport => delivery.sendPreparedEmail(config, job, '{}', transport);
  assert.equal((await send(response(429, { 'retry-after': '300' }))).retryAfter, 300);
  assert.equal((await send(response(429))).retryAfter, 240);
  assert.equal((await send(response(429, { 'retry-after': '7200' }))).outcome, 'failed_permanent');
  assert.equal((await send(response(403))).outcome, 'retry');
  assert.equal((await send(response(422))).outcome, 'failed_permanent');
  assert.equal((await send(response(409))).outcome, 'ambiguous');
  assert.equal((await send(response(500))).outcome, 'ambiguous');
  assert.equal((await send(response(200))).outcome, 'ambiguous');
  assert.equal((await send(async () => { throw new Error('synthetic timeout'); })).outcome, 'ambiguous');
});
test('verified event projection retains only metadata and digest', () => {
  for (const type of delivery.supportedEvents) {
    const event = { type, created_at: '2026-11-30T12:00:00.000Z', data: { email_id: provider, to: ['private@example.invalid'] } };
    const raw = JSON.stringify(event), meta = delivery.webhookMetadata(event, 'msg_test', raw);
    assert.deepEqual(Object.keys(meta).sort(), ['p_event_created_at','p_event_type','p_payload_sha256','p_provider_email_id','p_svix_id'].sort());
    assert.equal(meta.p_payload_sha256, delivery.sha256(raw));
    assert.ok(!JSON.stringify(meta).includes('private@example.invalid'));
  }
  assert.equal(delivery.webhookMetadata({ type: 'email.opened' }, 'msg_test', '{}'), null);
  assert.throws(() => delivery.webhookMetadata({ type: 'email.delivered' }, 'msg_test', '{}'));
});
let Resend;
try { ({ Resend } = require('resend')); } catch (error) { if (error.code !== 'MODULE_NOT_FOUND') throw error; }
test('installed SDK verifies raw signature and rejects tampering and expired timestamp', { skip: !Resend && 'Resend SDK is not installed in the test environment' }, () => {
  const crypto = require('node:crypto');
  const key = crypto.randomBytes(32), secret = `whsec_${key.toString('base64')}`;
  const client = new Resend('re_synthetic_test_only');
  const id = 'msg_synthetic', raw = JSON.stringify({ type: 'email.delivered', created_at: new Date().toISOString(), data: { email_id: provider } });
  const sign = timestamp => ({ id, timestamp, signature: `v1,${crypto.createHmac('sha256', key).update(`${id}.${timestamp}.${raw}`).digest('base64')}` });
  const now = String(Math.floor(Date.now() / 1000));
  const verified = client.webhooks.verify({ payload: raw, headers: sign(now), webhookSecret: secret });
  assert.equal(delivery.webhookMetadata(verified, id, raw).p_provider_email_id, provider);
  assert.throws(() => client.webhooks.verify({ payload: `${raw} `, headers: sign(now), webhookSecret: secret }));
  assert.throws(() => client.webhooks.verify({ payload: raw, headers: sign(String(Number(now) - 3600)), webhookSecret: secret }));
});

// Exercise the real worker and route control flow against an in-memory DB and
// intercepted fetch. The mock is not a database integration test.
const dbMockPath = path.join(tmp, 'fake-db.js');
fs.writeFileSync(dbMockPath, 'exports.adminDb = () => exports.db;');
const dbMock = require(dbMockPath);
const nextMockPath = path.join(tmp, 'fake-next.js');
fs.writeFileSync(nextMockPath, 'exports.NextResponse = { json: (body, init) => Response.json(body, init) };');
function patchRequires(source) {
  const replacements = {
    '@/lib/supabase': dbMockPath,
    'next/server': nextMockPath,
    '@/features/inquiries/server/inquiry-email-delivery': path.join(tmp, 'inquiry-email-delivery.js'),
    '@/features/inquiries/server/inquiry-email': path.join(tmp, 'inquiry-email.js'),
  };
  if (Resend) replacements.resend = require.resolve('resend');
  for (const [name, target] of Object.entries(replacements)) {
    source = source.replaceAll(`require(${JSON.stringify(name)})`, `require(${JSON.stringify(target)})`);
  }
  return source;
}
const workerPath = path.join(tmp, 'inquiry-email.js');
fs.writeFileSync(workerPath, patchRequires(fs.readFileSync(workerPath, 'utf8')));
function compileRoute(file, name) {
  const result = ts.transpileModule(fs.readFileSync(path.join(root, file), 'utf8'), {
    fileName: file, compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS }, reportDiagnostics: true,
  });
  assert.equal(result.diagnostics?.filter(d => d.category === ts.DiagnosticCategory.Error).length, 0);
  const output = path.join(tmp, name);
  fs.writeFileSync(output, patchRequires(result.outputText));
  return require(output).POST;
}
const dispatchRoute = compileRoute('src/app/api/internal/inquiry-email-dispatch/route.ts', 'dispatch-route.js');
const workerSecret = 'c'.repeat(64);
const workerRequest = (auth = `Bearer ${workerSecret}`) => new Request('http://localhost/api/internal/inquiry-email-dispatch', { method: 'POST', headers: { authorization: auth } });
const testEnv = { RESEND_API_KEY: config.apiKey, RESEND_FROM: config.from, RESEND_NOTIFY_TO: config.notifyTo, RESEND_REPLY_TO_EMAIL: config.replyTo, RESEND_WEBHOOK_SECRET: 'whsec_test', INQUIRY_EMAIL_WORKER_SECRET: workerSecret, INQUIRY_EMAIL_DISPATCH_ENABLED: 'true', INQUIRY_EMAIL_ALLOW_UNTRACKED_LOCAL_TEST: 'false' };
function setTestEnv(t, values = {}) {
  const env = { ...testEnv, ...values };
  const saved = Object.fromEntries(Object.keys(env).map(k => [k, process.env[k]]));
  for (const [k, v] of Object.entries(env)) process.env[k] = v;
  t.after(() => { for (const [k, v] of Object.entries(saved)) { if (v === undefined) delete process.env[k]; else process.env[k] = v; } });
}
function fakeWorkerDb(jobs, options = {}) {
  const calls = [];
  const queue = [...jobs];
  return { calls, db: {
    rpc(name, args) {
      calls.push({ name, args });
      return { abortSignal: async () => {
        if (name === 'claim_inquiry_email_jobs') return { data: queue.length ? [queue.shift()] : [], error: null };
        if (name === 'complete_inquiry_email_send' && options.failCompletion) return { data: null, error: { code: 'synthetic' } };
        if (name === 'begin_inquiry_email_send' && options.fenced) return { data: false, error: null };
        return { data: true, error: null };
      } };
    },
    storage: { from(bucket) { assert.equal(bucket, 'quote-documents'); return { async download(file, _options, parameters) { assert.equal(file, sampleFile.object_path); assert.ok(parameters.signal instanceof AbortSignal); calls.push({ name: 'download', file }); return options.failDownload ? { data: null, error: { code: 'synthetic' } } : { data: new Blob([sampleBytes]), error: null }; } }; } },
    from(table) { return { select: fields => ({ eq: (key, value) => ({ abortSignal: () => ({ maybeSingle: async () => {
      calls.push({ name: 'read', table, fields, key, value });
      return { data: rowFor(table === 'contact_inquiries' ? 'contact' : 'quote_requests'), error: null };
    } }) }) }) }; },
  } };
}
test('worker HTTP route rejects unauthorized, disabled and unconfigured calls before DB access', async t => {
  setTestEnv(t, { INQUIRY_EMAIL_DISPATCH_ENABLED: 'false' });
  dbMock.db = { rpc() { assert.fail('DB must not be touched'); } };
  t.mock.method(globalThis, 'fetch', () => assert.fail('Provider must not be called'));
  assert.equal((await dispatchRoute(workerRequest('Bearer wrong'))).status, 401);
  assert.equal((await dispatchRoute(workerRequest())).status, 503);
  process.env.INQUIRY_EMAIL_DISPATCH_ENABLED = 'true';
  process.env.RESEND_WEBHOOK_SECRET = '';
  assert.equal((await dispatchRoute(workerRequest())).status, 503);
});
test('worker sends both independent jobs and records rejection separately from acceptance', async t => {
  setTestEnv(t);
  // Use separate job UUIDs and independent recipient branches.
  const other = { ...jobFor('contact', false), id: 'dddddddd-1111-4111-8111-dddddddddddd' };
  const fake = fakeWorkerDb([jobFor('contact', true), other]);
  dbMock.db = fake.db;
  const requests = [];
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    assert.equal(url, 'https://api.resend.com/emails');
    requests.push({ payload: JSON.parse(init.body), key: init.headers['Idempotency-Key'] });
    return requests.length === 1 ? new Response('{}', { status: 422 }) : Response.json({ id: provider });
  });
  const response = await dispatchRoute(workerRequest());
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true, claimed: 2, accepted: 1, retry: 0, failed: 1, ambiguous: 0, fenced: 0 });
  assert.equal(requests.length, 2);
  assert.notEqual(requests[0].key, requests[1].key);
  assert.equal(requests[0].payload.to[0], config.notifyTo);
  assert.equal(requests[1].payload.to[0], rowFor('contact').email);
  const completions = fake.calls.filter(c => c.name === 'complete_inquiry_email_send');
  assert.equal(completions[0].args.p_outcome, 'failed_permanent');
  assert.equal(completions[1].args.p_provider_email_id, provider);
  const claims = fake.calls.filter(c => c.name === 'claim_inquiry_email_jobs');
  assert.notEqual(claims[0].args.p_worker_id, claims[1].args.p_worker_id);
});
test('worker never sends after a fenced claim', async t => {
  setTestEnv(t);
  const fake = fakeWorkerDb([jobFor('quote', true)], { fenced: true });
  dbMock.db = fake.db;
  t.mock.method(globalThis, 'fetch', () => assert.fail('Provider must not be called'));
  const response = await dispatchRoute(workerRequest());
  assert.equal(response.status, 200);
  assert.equal((await response.json()).fenced, 1);
  assert.equal(fake.calls.filter(c => c.name === 'complete_inquiry_email_send').length, 0);
});
test('worker stops after an accepted response cannot be persisted; does not resend or claim the next job', async t => {
  setTestEnv(t);
  const fake = fakeWorkerDb([jobFor('quote', true), jobFor('quote', false)], { failCompletion: true });
  dbMock.db = fake.db;
  let sends = 0;
  t.mock.method(globalThis, 'fetch', async () => { sends++; return Response.json({ id: provider }); });
  const response = await dispatchRoute(workerRequest());
  assert.equal(response.status, 503);
  assert.equal(sends, 1);
  assert.equal(fake.calls.filter(c => c.name === 'claim_inquiry_email_jobs').length, 1);
});
test('actual SDK webhook route verifies signature, handles persistence failure and rejects oversized body', { skip: !Resend && 'Resend SDK not installed' }, async t => {
  const crypto = require('node:crypto');
  const key = crypto.randomBytes(32);
  setTestEnv(t, { RESEND_WEBHOOK_SECRET: `whsec_${key.toString('base64')}`, INQUIRY_EMAIL_DISPATCH_ENABLED: 'false' });
  const post = compileRoute('src/app/api/webhooks/resend/route.ts', 'webhook-route.js');
  const raw = JSON.stringify({ type: 'email.delivered', created_at: new Date().toISOString(), data: { email_id: provider, to: ['private@example.invalid'] } });
  const id = 'msg_route_test', timestamp = String(Math.floor(Date.now() / 1000));
  const headers = { 'svix-id': id, 'svix-timestamp': timestamp, 'svix-signature': `v1,${crypto.createHmac('sha256', key).update(`${id}.${timestamp}.${raw}`).digest('base64')}` };
  const request = body => new Request('http://localhost/api/webhooks/resend', { method: 'POST', body, headers });
  const calls = [];
  let fail = false;
  dbMock.db = { rpc(name, args) { calls.push({ name, args }); return { abortSignal: async () => fail ? { error: { code: 'synthetic' } } : { data: false, error: null } }; } };
  assert.equal((await post(request(`${raw} `))).status, 400);
  assert.equal((await post(request('a'.repeat(128 * 1024 + 1)))).status, 400);
  assert.equal(calls.length, 0);
  assert.equal((await post(request(raw))).status, 200);
  assert.equal(calls[0].name, 'record_resend_webhook_event');
  assert.equal(calls[0].args.p_svix_id, id);
  assert.ok(!JSON.stringify(calls).includes('private@example.invalid'));
  fail = true;
  assert.equal((await post(request(raw))).status, 503);
});
// In release verification, absence of the actual SDK must be a failure, not a skip.
if (process.env.REQUIRE_RESEND_SDK_TEST === '1') test('real Resend SDK is installed', () => assert.ok(Resend, 'Run npm ci before release verification'));

 test('attachment validation rejects wrong inquiry path, oversized total, duplicates and invalid types', () => {
   for (const entries of [[{...sampleFile, object_path: `${jobId}/${parent}.pdf`}], [{...sampleFile, size_bytes: 4*1024*1024+1}], [sampleFile, sampleFile], [{...sampleFile, content_type:'text/html'}], [{...sampleFile, original_name:'../sample.pdf'}]]) assert.throws(() => delivery.validateAttachments(parent, entries));
   assert.deepEqual(delivery.validateAttachments(parent, [sampleFile]), [sampleFile]);
   assert.throws(() => delivery.prepareEmail(jobFor('quote', false), rowFor('quote'), config));
 });
 test('attachment download uses bounded signal and checks exact byte length', async () => {
   assert.deepEqual(await delivery.loadEmailAttachments([sampleFile], async (file, signal) => { assert.equal(file, sampleFile.object_path); assert.ok(signal instanceof AbortSignal); return new Blob([sampleBytes]); }), [sampleAttachment]);
   await assert.rejects(delivery.loadEmailAttachments([sampleFile], async () => new Blob(['wrong'])), /attachment_size_mismatch/);
 });
 test('quote worker sends original bytes independently to both destinations', async t => {
   setTestEnv(t);
   const fake = fakeWorkerDb([jobFor('quote', true), {...jobFor('quote', false), id: 'dddddddd-1111-4111-8111-dddddddddddd'}]);
   dbMock.db = fake.db;
   const requests = [];
   t.mock.method(globalThis, 'fetch', async (_url, init) => { requests.push(JSON.parse(init.body)); return Response.json({ id: provider }); });
   const response = await dispatchRoute(workerRequest());
   assert.equal(response.status, 200);
   assert.equal((await response.json()).accepted, 2);
   assert.deepEqual(requests.map(r => r.to[0]), [config.notifyTo, rowFor('quote').email]);
   for (const r of requests) { assert.deepEqual(r.attachments, [sampleAttachment]); assert.ok(!JSON.stringify(r).includes(sampleFile.object_path)); }
 });
 test('storage failure never sends incomplete email or starts provider attempt', async t => {
   setTestEnv(t);
   const fake = fakeWorkerDb([jobFor('quote', true)], {failDownload:true}); dbMock.db = fake.db;
   t.mock.method(globalThis, 'fetch', () => assert.fail('Provider must not be called'));
   assert.equal((await dispatchRoute(workerRequest())).status, 503);
   assert.ok(!fake.calls.some(c => c.name === 'begin_inquiry_email_send'));
 });

test('link-only quote sends a copy of the submitted link and no attachments', () => {
  const row = {...rowFor('quote'), attachments: []};
  for (const internal of [true, false]) { const payload = JSON.parse(delivery.prepareEmail(jobFor('quote', internal), row, config).body); assert.equal(payload.attachments, undefined); assert.ok(payload.text.includes(row.document_link)); }
});
test('full 4 MiB upload stays inside the aggregate attachment limit', async () => {
  const file = {...sampleFile, size_bytes: 4*1024*1024};
  const metadata = delivery.validateAttachments(parent, [file]);
  const attachment = await delivery.loadEmailAttachments(metadata, async () => new Blob([Buffer.alloc(file.size_bytes, 42)]));
  const row = {...rowFor('quote'), attachments: [file]};
  const payload = JSON.parse(delivery.prepareEmail(jobFor('quote', false), row, config, attachment).body);
  assert.equal(Buffer.from(payload.attachments[0].content, 'base64').length, file.size_bytes);
  assert.ok(payload.attachments[0].content.length < 6*1024*1024);
});

test('visual revision preserves exact legacy and current retry fingerprints', () => {
  const legacy = require(path.join(tmp, 'inquiry-email-templates.js'));
  for (const kind of ['contact', 'quote']) for (const internal of [false, true]) {
    const job = jobFor(kind, internal), row = rowFor(kind), attachments = attachmentsFor(kind);
    const inquiry = kind === 'contact' ? {kind, fullName: row.full_name, email: row.email, phone: row.phone, topic: row.topic, message: row.message} : {kind, fullName: row.full_name, email: row.email, phone: row.phone, projectName: row.project_name, scope: row.scope, trades: row.trades, planLink: row.document_link, notes: row.notes};
    const template = internal ? legacy.renderInternalNotification(inquiry, row.reference, attachments.length) : legacy.renderCustomerAcknowledgement(kind, row.reference, attachments.length, kind === 'quote' ? row.document_link : undefined);
    const oldBody = JSON.stringify({from: config.from, to: [internal ? config.notifyTo : row.email], reply_to: internal ? row.email : config.replyTo, ...template, ...(attachments.length ? {attachments} : {}), tags: [{name:'inquiry_job',value:job.id}]});
    const digest = delivery.sha256(oldBody);
    const revised = delivery.prepareEmail(job, row, config, attachments);
    assert.notEqual(revised.digest, digest);
    assert.equal(delivery.prepareEmail({...job, attempt_count:1}, row, config, attachments, digest).body, oldBody);
    assert.deepEqual(delivery.prepareEmail({...job, attempt_count:1}, row, config, attachments, revised.digest), revised);
    assert.throws(() => delivery.prepareEmail({...job, attempt_count:1}, row, config, attachments));
    assert.notEqual(delivery.prepareEmail({...job, attempt_count:1}, row, {...config, notifyTo:'different@example.invalid', replyTo:'different@example.invalid'}, attachments, digest).digest, digest);
  }
});
test('new templates are image-independent, escape hostile text and only link HTTPS documents', () => {
  const v4 = require(path.join(tmp, 'inquiry-email-templates-v4.js'));
  const quote = {...rowFor('quote'), kind:'quote', fullName:'<img src=x onerror=alert(1)>', email:'customer@example.invalid', projectName:'<script>alert(1)</script>', notes:'one\ntwo', planLink:'javascript:alert(1)'};
  const html = v4.renderInternalNotificationV4(quote, rowFor('quote').reference, 1).html;
  assert.ok(!html.includes('<img '));
  assert.ok(!html.includes('<script>'));
  assert.ok(html.includes('&lt;script&gt;'));
  assert.ok(html.includes('one<br>two'));
  assert.ok(!html.includes('href="javascript:'));
  const received = v4.renderCustomerAcknowledgementV4('quote',rowFor('quote').reference,1,'https://example.invalid/drawing?a=1&b=2');
  assert.ok(received.html.includes('href="https://example.invalid/drawing?a=1&amp;b=2"'));
  assert.ok(received.html.includes('What happens next'));
  assert.ok(!received.html.includes('hero-art'));
});
test('worker fetches the stored fingerprint for a previously attempted job', async t => {
  setTestEnv(t);
  const job = jobFor('contact', true), row = rowFor('contact');
  const legacy = require(path.join(tmp, 'inquiry-email-templates.js'));
  const tpl = legacy.renderInternalNotification({kind:'contact',fullName:row.full_name,email:row.email,phone:row.phone,topic:row.topic,message:row.message},row.reference);
  const body = JSON.stringify({from:config.from,to:[config.notifyTo],reply_to:row.email,...tpl,tags:[{name:'inquiry_job',value:job.id}]});
  const digest = delivery.sha256(body);
  const fake = fakeWorkerDb([{...job,attempt_count:1}]);
  const from = fake.db.from;
  fake.db.from = table => table === 'inquiry_email_jobs' ? {select: fields => ({eq: (key,id) => ({abortSignal: () => ({maybeSingle: async () => {assert.equal(fields,'payload_sha256');assert.equal(key,'id');assert.equal(id,job.id);return {data:{payload_sha256:digest},error:null};}})})})} : from(table);
  dbMock.db = fake.db;
  t.mock.method(globalThis,'fetch',async (_url,init) => {assert.equal(init.body,body);return Response.json({id:provider});});
  const response = await dispatchRoute(workerRequest());
  assert.equal(response.status,200);
  assert.equal((await response.json()).accepted,1);
  assert.equal(fake.calls.find(c=>c.name==='begin_inquiry_email_send').args.p_payload_sha256,digest);
});

for (const kind of ['contact','quote']) for (const internal of [true,false]) {
  test(`${kind} ${internal ? 'internal' : 'customer'}: short public reference renders and preserves retry fingerprint`, () => {
    const row = {...rowFor(kind),reference:`US-${kind==='contact'?'C':'Q'}-7K4M-9R2X`};
    const first = delivery.prepareEmail(jobFor(kind,internal),row,config,attachmentsFor(kind));
    const payload = JSON.parse(first.body);
    for (const value of [payload.subject,payload.html,payload.text]) assert.ok(value.includes(row.reference));
    assert.deepEqual(delivery.prepareEmail(jobFor(kind,internal,1),row,config,attachmentsFor(kind),first.digest),first);
  });
}
test('short references reject wrong type and ambiguous characters', () => {
  const row = rowFor('contact'); const job = jobFor('contact',true);
  for (const reference of ['US-Q-7K4M-9R2X','US-C-7K4M-9R0X','US-C-7K4M-9R1X','US-C-7K4M-9RLX','US-C-7K4M-9RIX','US-C-7K4M-9ROX','US-C-7K4M-9R2X\n','US-C-7K4M9R2X','US-C-7k4m-9r2x']) assert.throws(()=>delivery.prepareEmail(job,{...row,reference},config));
});
