const assert = require("node:assert/strict");
const fs = require("node:fs");
const Module = require("node:module");
const ts = require("typescript");
const path = require("node:path");
const originalLoad = Module._load;
Module._load = function (request, parent, main) {
  if (request === "server-only") return {};
  return originalLoad.call(this, request, parent, main);
};
require.extensions[".ts"] = (module, filename) => module._compile(ts.transpileModule(
  fs.readFileSync(filename, "utf8"),
  { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } },
).outputText, filename);
const { verifyTurnstile } = require(path.join(__dirname, "..", "src", "features", "inquiries", "server", "verify-turnstile.ts"));
process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY = "real-site-key-fixture";
process.env.TURNSTILE_SECRET_KEY = "real-secret-fixture";
const response = (data) => ({ ok: true, json: async () => data });
async function check(data, expected) {
  global.fetch = async () => response(data);
  assert.equal(await verifyTurnstile("fixture-token", "contact", "dev.usestimating.com"), expected);
}
(async () => {
  assert.equal(await verifyTurnstile("", "contact", "dev.usestimating.com"), "missing_token");
  assert.equal(await verifyTurnstile("bad token", "contact", "dev.usestimating.com"), "invalid_token");
  await check({ success: true, hostname: "dev.usestimating.com", action: "contact" }, "verified");
  await check({ success: false, "error-codes": ["timeout-or-duplicate"] }, "expired_or_duplicate");
  await check({ success: false, "error-codes": ["invalid-input-response"] }, "invalid_token");
  await check({ success: true, hostname: "wrong.example", action: "contact" }, "hostname_mismatch");
  await check({ success: true, hostname: "dev.usestimating.com", action: "quote" }, "action_mismatch");
  global.fetch = async () => { throw new Error("offline"); };
  assert.equal(await verifyTurnstile("fixture-token", "contact", "dev.usestimating.com"), "connectivity_error");
  process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY = "1x00000000000000000000AA";
  assert.equal(await verifyTurnstile("fixture-token", "contact", "dev.usestimating.com"), "missing_configuration");
  console.log("Turnstile verification cases: PASS");
})().catch((error) => { console.error(error); process.exitCode = 1; });
