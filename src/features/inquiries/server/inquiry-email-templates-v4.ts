import "server-only";
import type { EmailInquiry, InquiryEmailTemplate } from "./inquiry-email-templates";

// V4 is the receipt / correspondence visual revision. V3 remains immutable for retries.
const C = { navy: "#102c49", ink: "#183650", muted: "#486276", line: "#cddbe5", pale: "#f1f6f8", orange: "#e48035", rust: "#91420f", white: "#ffffff" };
const FONT = "Arial, Helvetica, sans-serif";
const TABLE = 'role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"';
const WRAP = "overflow-wrap:anywhere;word-break:break-word;";
const SITE = "https://usestimating.com/";
// Keep the temporary monogram until the client supplies approved artwork.
// Future brand changes should use a new renderer version to preserve retry fingerprints.
// Email clients do not reliably display SVG; publish a PNG export at an HTTPS URL.
const BRAND: { name: string; logo: null | { url: string; width: number; height: number } } = {
  name: "US Estimating", logo: null,
};
const esc = (value: string) => value.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] ?? c));
const lines = (value: string) => esc(value).replace(/\r\n|\r|\n/g, "<br>");
const fallback = (value: string | undefined, alternative = "Not supplied") => value?.trim() || alternative;
const paragraph = (value: string, margin = "0", color = C.ink) => `<p style="margin:${margin};font-size:16px;line-height:25px;color:${color};${WRAP}">${lines(value)}</p>`;
const sectionTitle = (value: string) => `<h2 style="margin:24px 0 8px;font-size:16px;line-height:23px;font-weight:700;color:${C.navy}">${esc(value)}</h2>`;
const title = (value: string) => `<h1 class="email-title" style="margin:0 0 12px;font-size:30px;line-height:36px;letter-spacing:-.6px;font-weight:700;color:${C.navy};${WRAP}">${esc(value)}</h1>`;
const signoff = `US Estimating · Valley Stream, New York\n${SITE}`;
function validate(reference: string, count: number) {
  if (!/^US-[CQ]-[A-Z0-9-]{1,100}$/i.test(reference)) throw new Error("Invalid enquiry reference for email");
  if (!Number.isSafeInteger(count) || count < 0) throw new Error("Invalid attachment count");
}
function brand() {
  if (BRAND.logo) {
    const { url, width, height } = BRAND.logo;
    return `<img src="${esc(url)}" alt="${esc(BRAND.name)}" width="${width}" height="${height}" style="display:block;max-width:100%;height:auto;border:0;color:${C.navy};font-size:16px;font-weight:700">`;
  }
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="${C.navy}" width="36" height="36" align="center" valign="middle" style="font-size:13px;line-height:18px;font-weight:700;color:${C.white};border-radius:3px">US</td><td style="padding-left:10px;font-size:16px;line-height:20px;font-weight:700;letter-spacing:.25px;color:${C.navy}">US ESTIMATING</td></tr></table>`;
}
function shell(subject: string, preheader: string, main: string, internal: boolean) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>${esc(subject)}</title><style>@media only screen and (max-width:480px){.email-pad{padding-left:16px!important;padding-right:16px!important}.email-title{font-size:26px!important;line-height:32px!important}.ref-code{font-size:12px!important}.field-label{width:32%!important}.step{font-size:12px!important}}</style></head><body style="margin:0;padding:0;background:${C.white};color:${C.ink};font-family:${FONT};-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%"><div aria-hidden="true" style="display:none;max-height:0;max-width:0;overflow:hidden;opacity:0;mso-hide:all;font-size:1px;line-height:1px">${esc(preheader)}</div><table ${TABLE} bgcolor="${C.white}"><tr><td align="center" style="padding:0"><!--[if mso]><table role="presentation" width="560" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]--><table ${TABLE} style="width:100%;max-width:560px;table-layout:fixed;font-family:${FONT}"><tr><td class="email-pad" style="padding:24px 24px 20px">${brand()}<table ${TABLE} style="margin-top:20px"><tr><td width="48" height="3" bgcolor="${C.orange}" style="font-size:0;line-height:0">&nbsp;</td><td height="3" bgcolor="${C.line}" style="font-size:0;line-height:0">&nbsp;</td></tr></table></td></tr><tr><td class="email-pad" style="padding:4px 24px 28px">${main}</td></tr><tr><td class="email-pad" style="padding:0 24px 24px"><table ${TABLE} style="border-top:1px solid ${C.line}"><tr><td style="padding-top:14px;font-size:12px;line-height:19px;color:${C.muted}">${internal ? "Internal use only · US Estimating" : "US Estimating · Valley Stream, New York"}<br><a href="${SITE}" style="color:${C.navy};text-decoration:underline">usestimating.com</a></td></tr></table></td></tr></table><!--[if mso]></td></tr></table><![endif]--></td></tr></table></body></html>`;
}
function referenceBlock(reference: string) {
  // A receipt strip, not a second card. The real reference stays selectable and intact.
  return `<table ${TABLE} bgcolor="${C.pale}" style="margin:22px 0 0;table-layout:fixed"><tr><td style="padding:12px 14px;border-top:1px solid ${C.line};border-bottom:1px solid ${C.line}"><p style="margin:0 0 3px;font-size:12px;line-height:18px;font-weight:700;color:${C.muted}">Reference number</p><p class="ref-code" style="margin:0;font-size:13px;line-height:20px;color:${C.navy};font-family:Consolas,'Courier New',monospace;font-weight:700;word-break:break-all;overflow-wrap:anywhere">${esc(reference)}</p></td></tr></table>`;
}
function safeLink(value: string) {
  try {
    const u = new URL(value);
    if (u.protocol === "https:" && u.hostname && !u.username && !u.password && !/[\r\n]/.test(value)) {
      return `<a href="${esc(value)}" style="color:${C.navy};text-decoration:underline;word-break:break-all;overflow-wrap:anywhere">${esc(value)}</a>`;
    }
  } catch { /* Untrusted input remains plain text. */ }
  return lines(value);
}
function steps() {
  const stages = ["Review", "Proposal", "Approval"];
  return sectionTitle("What happens next") + `<table ${TABLE} style="table-layout:fixed"><tr>${stages.map((s, i) => `<td width="33%" valign="top" style="padding:0 ${i === 2 ? 0 : 8}px 0 0"><table ${TABLE}><tr><td height="3" bgcolor="${i === 0 ? C.orange : C.line}" style="font-size:0;line-height:0">&nbsp;</td></tr><tr><td class="step" style="padding-top:8px;font-size:13px;line-height:18px;color:${i === 0 ? C.rust : C.muted};font-weight:700">0${i + 1} &nbsp;${s}</td></tr></table></td>`).join("")}</tr></table>` + paragraph("Work begins only after your approval.", "10px 0 0", C.muted);
}
export function renderCustomerAcknowledgementV4(kind: EmailInquiry["kind"], reference: string, attachmentCount = 0, planLink?: string): InquiryEmailTemplate {
  validate(reference, attachmentCount);
  const quote = kind === "quote";
  const heading = quote ? "Quote request received." : "Message received.";
  const subject = `US Estimating — ${quote ? "Quote request received" : "Message received"} (${reference})`;
  const intro = quote ? "We’ll review your project details and send you a proposal." : "Thanks for reaching out. Our team will get back to you.";
  const reply = "Need to add anything? Reply to this email.";
  const unexpected = "If you didn’t submit this request, you can ignore this email.";
  const files = quote && attachmentCount ? `${attachmentCount} submitted file${attachmentCount === 1 ? " is" : "s are"} attached for your records.` : "";
  const link = quote && planLink ? planLink : "";
  const docs = files || link ? sectionTitle("Your documents") + (files ? paragraph(files, "0 0 6px") : "") + (link ? `<p style="margin:0;font-size:14px;line-height:22px;color:${C.muted};${WRAP}">Submitted document link:<br>${safeLink(link)}</p>` : "") : "";
  const main = title(heading) + paragraph(intro) + referenceBlock(reference) + docs + (quote ? steps() : "") + paragraph(reply, "24px 0 0") + `<p style="margin:12px 0 0;font-size:12px;line-height:19px;color:${C.muted}">${esc(unexpected)}</p>`;
  const text = [heading, intro, `Reference number: ${reference}`, ...(files ? [files] : []), ...(link ? [`Submitted document link: ${link}`] : []), ...(quote ? ["Review · Proposal · Approval", "Work begins only after your approval."] : []), reply, unexpected, signoff].join("\n\n");
  return {subject, html:shell(subject, intro, main, false), text};
}
type Field = readonly [string, string, ("link")?];
function fields(rows: readonly Field[]) {
  return `<table ${TABLE} style="table-layout:fixed;border-top:1px solid ${C.line}">${rows.map(([label, value, format]) => `<tr><td class="field-label" width="33%" valign="top" style="padding:6px 10px 6px 0;border-bottom:1px solid ${C.line};font-size:13px;line-height:21px;font-weight:700;color:${C.muted};${WRAP}">${esc(label)}</td><td valign="top" style="padding:6px 0;border-bottom:1px solid ${C.line};font-size:15px;line-height:22px;color:${C.ink};${WRAP}">${format === "link" ? safeLink(value) : lines(value)}</td></tr>`).join("")}</table>`;
}
export function renderInternalNotificationV4(inquiry: EmailInquiry, reference: string, attachmentCount = 0): InquiryEmailTemplate {
  validate(reference, attachmentCount);
  const quote = inquiry.kind === "quote";
  const heading = quote ? "New quote request" : "New contact enquiry";
  const subject = `US Estimating — ${heading} (${reference})`;
  const contact: Field[] = [["Name",inquiry.fullName],["Email",inquiry.email],["Phone",fallback(inquiry.phone)]];
  const details: Field[] = inquiry.kind === "quote" ? [["Project",inquiry.projectName],["Estimate scope",fallback(inquiry.scope,"Not specified")],["Trades",fallback(inquiry.trades,"Not specified")],["Uploaded files",attachmentCount ? `${attachmentCount} attached file${attachmentCount === 1 ? "" : "s"}` : "No uploads"],["Document link",fallback(inquiry.planLink),"link"]] : [["Topic",fallback(inquiry.topic,"General enquiry")]];
  const noteTitle = quote ? "Additional notes" : "Message";
  const noteText = inquiry.kind === "quote" ? fallback(inquiry.notes) : inquiry.message;
  const action = quote ? "Review the attached files or submitted document link, then prepare a proposal." : "Review the message and respond to the sender.";
  const reply = "Reply to this email to contact the sender.";
  const privacy = quote ? "Handle project documents with care." : "";
  // Operational emails put the work first: project scope or message, then contact details.
  // Keep the reference selectable, but do not give it the prominence of the customer's receipt.
  const project = inquiry.kind === "quote" ? paragraph(inquiry.projectName, "0", C.muted) + sectionTitle("Project details") + fields(details.slice(1)) : paragraph(fallback(inquiry.topic,"General enquiry"), "0", C.muted);
  const main = title(heading) + project + sectionTitle(noteTitle) + paragraph(noteText) + sectionTitle("Contact details") + fields(contact) + `<table ${TABLE} style="margin-top:20px;border-top:1px solid ${C.line}"><tr><td style="padding-top:14px"><p style="margin:0 0 5px;font-size:14px;line-height:21px;font-weight:700;color:${C.navy}">Next action</p>${paragraph(action)}${paragraph(reply,"6px 0 0",C.muted)}${privacy ? `<p style="margin:6px 0 0;font-size:12px;line-height:19px;color:${C.muted}">${esc(privacy)}</p>` : ""}<p style="margin:16px 0 2px;font-size:12px;line-height:18px;color:${C.muted};font-weight:700">Reference number</p><p class="ref-code" style="margin:0;font-size:13px;line-height:20px;font-family:Consolas,'Courier New',monospace;color:${C.navy};word-break:break-all;overflow-wrap:anywhere">${esc(reference)}</p></td></tr></table>`;
  const text = [heading,`Reference: ${reference}`,"Contact details\n"+contact.map(([k,v])=>`${k}: ${v}`).join("\n"),(quote ? "Project details" : "Enquiry details")+"\n"+details.map(([k,v])=>`${k}: ${v}`).join("\n"),`${noteTitle}\n${noteText}`,action,reply,...(privacy?[privacy]:[]),"Internal use only",signoff].join("\n\n");
  return {subject,html:shell(subject,heading,main,true),text};
}
