const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const Module = require("node:module");
const ts = require("typescript");
const path = require("node:path");
const originalLoad = Module._load;
Module._load = function (request, parent, main) {
  if (request === "server-only") return {};
  return originalLoad.call(this, request, parent, main);
};
require.extensions[".ts"] = (module, filename) => {
  const source = fs.readFileSync(filename, "utf8");
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  module._compile(compiled.outputText, filename);
};
const root = path.join(__dirname, "..", "src", "features", "inquiries", "server");
const { renderCustomerAcknowledgementV11, renderInternalNotificationV11, formatSubmittedAt } =
  require(path.join(root, "email-templates/current.ts"));
const { prepareEmail } = require(path.join(root, "inquiry-email-delivery.ts"));
const { inlineBrandLogoV8 } = require(path.join(root, "email-templates/legacy/inquiry-email-templates-v8.ts"));
const { randomUUID } = require("node:crypto");
const previewDirectory = process.argv.includes("--preview")
  ? fs.mkdtempSync(path.join(os.tmpdir(), "us-estimating-v11-preview-")) : null;
assert.equal(formatSubmittedAt("2026-12-07T17:09:00Z"), "Dec 7, 2026 · 12:09 PM EST");
assert.equal(formatSubmittedAt("2026-07-07T16:09:00Z"), "Jul 7, 2026 · 12:09 PM EDT");
assert.equal(formatSubmittedAt("invalid"), null);
for (const kind of ["contact", "quote"]) {
  const inquiry = kind === "contact"
    ? { kind, fullName: "Test Person", email: "test@example.com", message: "Test message" }
    : { kind, fullName: "Test Person", email: "test@example.com", projectName: "Test project" };
  const reference = kind === "contact" ? "US-C-TEST" : "US-Q-TEST";
  const customer = renderCustomerAcknowledgementV11(kind, reference, 0, undefined, "2026-12-07T17:09:00Z");
  const internal = renderInternalNotificationV11(inquiry, reference, 0, "2026-12-07T17:09:00Z");
  if (previewDirectory) {
    for (const [branch, rendered] of [["customer", customer], ["internal", internal]]) {
      fs.writeFileSync(path.join(previewDirectory, `${kind}-${branch}.html`),
        rendered.html.replaceAll("cid:us-estimating-logo-v8", `data:image/png;base64,${inlineBrandLogoV8.content}`));
    }
  }
  for (const rendered of [customer, internal]) {
    assert.ok(rendered.html.includes("Submitted at"));
    assert.ok(rendered.html.includes("Dec 7, 2026 · 12:09 PM EST"));
    assert.match(rendered.text, /Submitted at: Dec 7, 2026 · 12:09 PM EST/);
  }
  assert.equal(customer.html, renderCustomerAcknowledgementV11(kind, reference, 0, undefined, "2026-12-07T17:09:00Z").html);
}
const id = randomUUID();
const job = { id: randomUUID(), contact_inquiry_id: id, quote_request_id: null,
  message_kind: "customer_acknowledgement", template_key: "contact_customer_v3",
  idempotency_key: `inquiry/contact/${id}/customer/v3`, attempt_count: 0 };
const row = { id, reference: "US-C-ABCD-EFGH", email: "test@example.com", created_at: null };
const config = { apiKey: "re_test", from: "US Estimating <inquiries@notifications.usestimating.com>",
  notifyTo: "internal@example.com", replyTo: "reply@example.com" };
const historical = prepareEmail(job, row, config);
const retry = prepareEmail({ ...job, attempt_count: 1 }, { ...row, created_at: "2026-12-07T17:09:00Z" }, config, [], historical.digest);
assert.equal(retry.digest, historical.digest);
assert.equal(retry.body, historical.body);
console.log("V11 timestamp rendering: PASS");
if (previewDirectory) console.log(`PREVIEW_DIRECTORY=${previewDirectory}`);
