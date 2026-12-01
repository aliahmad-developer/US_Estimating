const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const root = path.resolve(__dirname, '..');
// Transpile actual source. Mock only Next's response factory, not the route registry.
function load(file, env, imports = {}) {
  const filename = path.join(root, file);
  const out = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 }, reportDiagnostics: true,
  });
  assert.equal(out.diagnostics.filter(d => d.category === ts.DiagnosticCategory.Error).length, 0);
  const m = { exports: {} };
  new Function('require', 'module', 'exports', 'process', out.outputText)(
    name => Object.hasOwn(imports, name) ? imports[name] : require(name), m, m.exports, { env });
  return m.exports;
}
const trades = load('src/features/trades/data/trades.ts', {});
const policy = load('src/lib/seo-policy.ts', {}, {'../features/trades/data/trades': trades});
const nextResponse = { next: () => new Response(), redirect: (url, status) => Response.redirect(url, status) };
function proxy(env) { return load('src/proxy.ts', env, {'next/server': {NextResponse: nextResponse}, './lib/seo-policy': policy}); }
function request(host, pathname = '/', search = '', method = 'GET') {
  return { headers: new Headers(host ? {host} : {}), nextUrl: { pathname, search }, method };
}
const live = {NODE_ENV:'production', SITE_INDEXING_ENABLED:'true'};
const staged = {NODE_ENV:'production', SITE_INDEXING_ENABLED:'false'};
for (const [name, env, host] of [
  ['next dev', {NODE_ENV:'development', SITE_INDEXING_ENABLED:'true'}, 'localhost:3100'],
  ['local next start', live, '127.0.0.1:3100'],
  ['preview build', live, 'preview.example.com'],
  ['missing Host', live, ''],
  ['lookalike domain', live, 'usestimating.com.example.com'],
  ['release not approved', staged, 'usestimating.com'],
  ['release flag absent', {NODE_ENV:'production'}, 'usestimating.com'],
]) test(`${name}: published home stays noindex`, () => assert.equal(proxy(env).proxy(request(host)).headers.get('X-Robots-Tag'), 'noindex, follow'));
test('canonical release: all approved pages indexable, Projects and unknown slugs excluded', () => {
  const p = proxy(live).proxy;
  for (const route of [...policy.PUBLISHED_STATIC_PATHS, ...policy.PUBLISHED_TRADE_PATHS]) assert.equal(p(request('usestimating.com', route)).headers.get('X-Robots-Tag'), null, route);
  for (const route of ['/projects', '/projects/', '/missing', '/trades/not-real']) assert.equal(p(request('usestimating.com', route)).headers.get('X-Robots-Tag'), 'noindex, follow', route);
});
test('www canonical redirect uses fixed HTTPS origin and preserves path and query', () => {
  for (const method of ['GET','HEAD']) {
    const r = proxy(live).proxy(request('WWW.usestimating.com:443', '/contact', '?source=test', method));
    assert.equal(r.status, 308); assert.equal(r.headers.get('location'), 'https://usestimating.com/contact?source=test');
  }
  const r = proxy(live).proxy(request('www.usestimating.com', '//other.example/path'));
  assert.equal(new URL(r.headers.get('location')).hostname, 'usestimating.com');
  assert.equal(proxy(live).proxy(request('www.usestimating.com', '/contact', '', 'POST')).status, 200);
});
test('page matcher excludes API paths, framework internals and public files (regex only)', () => {
  const pattern = new RegExp(`^${proxy(live).config.matcher[0]}$`);
  for (const route of ['/api', '/api/inquiries','/api/internal/inquiry-email-dispatch','/api/webhooks/resend','/_next','/_next/static/a.js','/_next/image','/robots.txt','/sitemap.xml','/images/file.webp']) assert.equal(pattern.test(route), false, route);
  for (const route of ['/','/about','/trades/concrete','/apiary','/_next-generation']) assert.equal(pattern.test(route), true, route);
});
test('production security headers keep CSP and scope HSTS to public hosts', async () => {
  const c = load('next.config.ts', live).default;
  const rules = await c.headers();
  const main = rules[0].headers;
  assert.ok(main.find(h => h.key === 'Content-Security-Policy').value.includes('upgrade-insecure-requests'));
  assert.ok(!main.find(h => h.key === 'Content-Security-Policy').value.includes('unsafe-eval'));
  assert.ok(!main.some(h => h.key === 'Strict-Transport-Security'));
  const hsts = rules.slice(1);
  assert.equal(hsts.length,2);
  for (const rule of hsts) {
    assert.equal(rule.has[0].type,'host');
    assert.equal(rule.headers[0].value,'max-age=31536000');
    assert.equal(new RegExp(`^${rule.has[0].value}$`).test('preview.example.com'),false);
  }
  const dev = await load('next.config.ts', {NODE_ENV:'development'}).default.headers();
  assert.equal(dev.length,1);
  assert.ok(dev[0].headers.find(h=>h.key==='Content-Security-Policy').value.includes('unsafe-eval'));
  const redirects = await c.redirects();
  assert.equal(redirects.length,18);
  assert.ok(redirects.every(r=>r.permanent));
  const redirectsBySource = new Map(redirects.map(r => [r.source, r.destination]));
  assert.equal(redirectsBySource.get('/images/trades-v11/:path*'), '/images/trades/:path*');
  assert.equal(redirectsBySource.get('/images/trades-v12/:path*'), '/images/trades/:path*');
  assert.equal(redirectsBySource.get('/images/trades-v12-1/:path*'), '/images/trades/:path*');
  assert.equal(redirectsBySource.get('/brand-logos/planswift-current.webp'), '/brand-logos/planswift.webp');
  assert.equal(redirectsBySource.get('/visuals/trade-blueprint-engineering-v7.webp'), '/visuals/trade-directory-blueprint.webp');
});
