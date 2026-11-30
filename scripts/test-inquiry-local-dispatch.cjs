const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const source = fs.readFileSync(path.join(__dirname, '../src/app/api/inquiries/route.ts'), 'utf8');
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 }, reportDiagnostics: true });
assert.equal(compiled.diagnostics.filter(d => d.category === ts.DiagnosticCategory.Error).length, 0);
const refSource = fs.readFileSync(path.join(__dirname, '../src/features/inquiries/server/inquiry-reference.ts'), 'utf8');
const refCompiled = ts.transpileModule(refSource, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } });
const refModule = { exports: {} };
new Function('require', 'module', 'exports', refCompiled.outputText)(name => name === 'server-only' ? {} : require(name), refModule, refModule.exports);
function load({ env = {}, configured = true, failInsert = false, failWorker = false, failSchedule = false, insertErrors = [], existing = null, winner = null, lookupError = false, rateAllowed = true, rateWait = 900, rateData = rateAllowed ? 0 : rateWait, origin = "http://localhost:3100", ip = "127.0.0.1", bodyTimer = false } = {}) {
  const callbacks = [], sent = [], logs = [], inserts = [];
  let lookups = 0;
  const fakeEnv = { NODE_ENV: 'development', INQUIRY_RATE_LIMIT_SECRET: 'a'.repeat(64), INQUIRY_EMAIL_DISPATCH_ENABLED: 'true', INQUIRY_EMAIL_LOCAL_AUTO_DISPATCH: 'true', ...env };
  const db = { rpc: (name) => ({ abortSignal: async signal => { assert.equal(name, "consume_inquiry_rate_limit_with_retry"); assert.ok(signal instanceof AbortSignal); return { data: rateData }; } }), storage: { from: () => ({}) }, from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => { lookups++; return { data: lookups === 1 ? existing : winner, error: lookups > 1 && lookupError ? {code:'UNKNOWN'} : null }; } }) }), insert: async row => { inserts.push(row); return { error: failInsert ? { code: '23514' } : insertErrors[inserts.length - 1] ?? null }; } }) };
  const imports = {
    'server-only': {}, '@/features/inquiries/server/inquiry-reference': refModule.exports, 'next/server': { after: cb => { if (failSchedule) throw Error('schedule'); callbacks.push(cb); }, NextResponse: { json: (b, o) => Response.json(b, o) } },
    '@/lib/supabase': { adminDb: () => db },
    '@/features/inquiries/server/inquiry-validation': { contactSchema: { safeParse: input => ({ success: true, data: input }) }, quoteSchema: { safeParse: input => ({ success: true, data: input }) }, allowedExtensions: new Set(), FILE_LIMIT: 4194304, MAX_FILES: 10 },
    '@/features/inquiries/server/inquiry-email-delivery': { readDispatchConfig: () => configured ? { test: true } : null },
    '@/features/inquiries/server/inquiry-email': { dispatchInquiryEmails: async config => { sent.push(config); if (failWorker) throw Error('worker'); } }
  };
  const module = { exports: {} };
  new Function('require', 'module', 'exports', 'process', 'console', 'setTimeout', 'clearTimeout', compiled.outputText)(name => name in imports ? imports[name] : require(name), module, module.exports, { env: fakeEnv }, { error: (...args) => logs.push(args) }, bodyTimer ? (fn => setTimeout(fn, 0)) : setTimeout, clearTimeout);
  async function submit(kind = 'contact') {
    const form = new FormData();
    for (const [k,v] of Object.entries({ kind, fullName: 'Test Person', email: 'test@example.com', consent: 'yes', submissionKey: '12345678-1234-4234-8234-123456789abc', ...(kind === 'quote' ? { projectName: 'Test', planLink: 'https://example.com/test.pdf' } : { message: 'Synthetic test message' }) })) form.set(k,v);
    return module.exports.POST(new Request('http://localhost:3100/api/inquiries', { method: 'POST', headers: { origin, 'x-test-ip': ip }, body: form }));
  }
  async function submitStalled() {
    const body = new ReadableStream({ pull() { return new Promise(() => {}); } });
    return module.exports.POST(new Request('http://localhost:3100/api/inquiries', {method:'POST', duplex:'half', headers: {origin, 'x-test-ip':ip, 'content-type':'multipart/form-data; boundary=test'}, body}));
  }
  return { callbacks, sent, logs, submit, submitStalled, inserts };
}
for (const kind of ['contact','quote']) test(`${kind}: confirmed insert registers one post-response dispatch`, async () => {
  const m = load(); assert.equal((await m.submit(kind)).status,200); assert.equal(m.callbacks.length,1); assert.equal(m.sent.length,0); await m.callbacks[0](); assert.equal(m.sent.length,1);
});
for (const [name, options] of [ ['flag disabled',{env:{INQUIRY_EMAIL_LOCAL_AUTO_DISPATCH:'false'}}], ['dispatch disabled',{env:{INQUIRY_EMAIL_DISPATCH_ENABLED:'false'}}], ['production',{env:{NODE_ENV:'production',INQUIRY_TRUSTED_IP_HEADER:'x-test-ip',INQUIRY_ALLOWED_ORIGINS:'http://localhost:3100'}}], ['missing config',{configured:false}], ['failed insert',{failInsert:true}] ]) test(`${name}: no wake-up`, async () => {
  const m=load(options); assert.equal((await m.submit()).status,options.failInsert?503:200); assert.equal(m.callbacks.length,0); assert.equal(m.sent.length,0);
});
test('worker failure does not invalidate saved inquiry',async()=>{const m=load({failWorker:true});assert.equal((await m.submit()).status,200);await m.callbacks[0]();assert.equal(m.logs.length,1);});
test('scheduling failure does not invalidate saved inquiry',async()=>{const m=load({failSchedule:true});assert.equal((await m.submit()).status,200);assert.equal(m.logs.length,1);});

const shortPattern = /^US-[CQ]-[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{4}-[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{4}$/;
for (const kind of ['contact','quote']) test(`${kind}: persisted short reference matches API response, UUID stays separate`, async () => {
  const m = load(); const res = await m.submit(kind); assert.equal(res.status, 200);
  const { reference } = await res.json(); assert.match(reference, shortPattern); assert.equal(reference, m.inserts[0].reference);
  assert.equal(reference.length, 14); assert.equal(m.inserts[0].id.length, 36);
  assert.ok(refModule.exports.validInquiryReference(kind, m.inserts[0].id, reference));
});
test('unique collision retries without changing inquiry UUID', async () => {
  const m = load({ insertErrors: [{code:'23505'}] }); const res = await m.submit('quote'); assert.equal(res.status, 200);
  assert.equal(m.inserts.length, 2); assert.equal(m.inserts[0].id, m.inserts[1].id); assert.equal(m.inserts[0].submission_key, m.inserts[1].submission_key);
  assert.notEqual(m.inserts[0].reference, m.inserts[1].reference); assert.equal((await res.json()).reference, m.inserts[1].reference); assert.equal(m.callbacks.length, 1);
});
test('repeated uniqueness conflicts stop after four attempts', async () => {
  const m = load({insertErrors: Array(4).fill({code:'23505'})}); assert.equal((await m.submit()).status,503); assert.equal(m.inserts.length,4); assert.equal(m.callbacks.length,0);
});
test('existing and concurrent winning submissions retain their reference', async () => {
  const row = {id:'aaaaaaaa-1111-4111-8111-aaaaaaaaaaaa',reference:'US-C-AAAAAAAA-1111-4111-8111-AAAAAAAAAAAA'};
  const m = load({existing:row}); assert.equal((await (await m.submit()).json()).reference,row.reference); assert.equal(m.inserts.length,0);
  const n = load({winner:row,insertErrors:[{code:'23505'}]}); assert.equal((await (await n.submit()).json()).reference,row.reference); assert.equal(n.inserts.length,1);
});
test('uncertain lookup does not retry a unique conflict', async () => {
  const m = load({insertErrors:[{code:'23505'}],lookupError:true}); assert.equal((await m.submit()).status,503); assert.equal(m.inserts.length,1);
});

const prodEnv = {NODE_ENV:'production', INQUIRY_TRUSTED_IP_HEADER:'x-test-ip', INQUIRY_ALLOWED_ORIGINS:'http://localhost:3100'};
for (const [name, options, status] of [
  ['missing trusted IP setting', {env:{...prodEnv,INQUIRY_TRUSTED_IP_HEADER:''}},503],
  ['forwarded IP chain is not a single trusted address', {env:prodEnv, ip:'127.0.0.1, 192.0.2.1'},503],
  ['unapproved origin', {env:prodEnv,origin:'https://unapproved.example'},403],
  ['database denies rate limit', {env:prodEnv,rateAllowed:false},429],
]) test(`${name}: no inquiry insert or email wake-up`, async () => {
  const m=load(options); const res=await m.submit(); assert.equal(res.status,status); assert.equal(m.inserts.length,0); assert.equal(m.callbacks.length,0);
  if(status===429) assert.equal(res.headers.get('retry-after'),'900');
});
test('stalled multipart body times out without storing an inquiry', async () => {
  const m=load({bodyTimer:true}); assert.equal((await m.submitStalled()).status,408); assert.equal(m.inserts.length,0); assert.equal(m.callbacks.length,0);
});

for (const rateWait of [1, 60, 899]) test(`rate-limit: forwards database retry delay ${rateWait}`, async () => {
  const m = load({rateAllowed:false,rateWait}); const res = await m.submit();
  assert.equal(res.status,429); assert.equal(res.headers.get('retry-after'),String(rateWait));
  assert.equal(m.inserts.length,0); assert.equal(m.callbacks.length,0);
});
for (const rateData of [true, null, -1, 901, 1.5]) test(`rate-limit: invalid RPC result ${rateData} fails closed`, async () => {
  const m = load({rateData}); const res = await m.submit();
  assert.equal(res.status,503); assert.equal(m.inserts.length,0); assert.equal(m.callbacks.length,0);
});
