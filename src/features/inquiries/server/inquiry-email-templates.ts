import "server-only";

/** Render only validated data after the enquiry has been persisted. */
export type EmailInquiry = {
  fullName: string;
  email: string;
  phone?: string;
} & (
  | { kind: "contact"; topic?: string; message: string }
  | { kind: "quote"; projectName: string; scope?: string; trades?: string; planLink?: string; notes?: string }
);
export type InquiryEmailTemplate = { subject: string; html: string; text: string };
type Field = readonly [string, string];
const C = { navy: "#102c49", ink: "#183650", secondary: "#465f72", orange: "#f18d42", canvas: "#e8eff4", surface: "#f2f6f8", white: "#ffffff", line: "#cfdee8" };
const font = "Arial, Helvetica, sans-serif";
const escape = (value: string) => value.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] ?? c));
const multiline = (value: string) => escape(value).replace(/\r\n|\r|\n/g, "<br>");
const fallback = (value: string | undefined, otherwise = "Not supplied") => value?.trim() || otherwise;
const table = 'role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"';
const wrap = 'overflow-wrap:anywhere;word-break:break-word';
const ART_ROOT = "https://usestimating.com/images/email/";
const signoff = "US Estimating · Valley Stream, New York\nhttps://usestimating.com/";

function validateReference(reference: string) {
  if (!/^US-[CQ]-[A-Z0-9-]{1,100}$/i.test(reference)) throw new Error("Invalid enquiry reference for email");
}
function p(text: string, margin = "0") {
  return `<p style="margin:${margin};font-size:16px;line-height:24px;color:${C.secondary};${wrap}">${multiline(text)}</p>`;
}
function referenceBlock(reference: string) {
  return `<table ${table} bgcolor="${C.surface}" style="table-layout:fixed;border:1px solid ${C.line}"><tr><td style="padding:13px 16px"><p style="margin:0 0 4px;font-size:12px;line-height:18px;color:${C.secondary};font-weight:700">Reference number</p><p style="margin:0;font-size:14px;line-height:21px;color:${C.navy};font-weight:700;${wrap}">${escape(reference)}</p></td></tr></table>`;
}
function heading(text: string) {
  return `<h2 style="margin:24px 0 8px;font-size:17px;line-height:23px;color:${C.navy}">${escape(text)}</h2>`;
}
function fields(rows: readonly Field[]) {
  return `<table ${table} style="table-layout:fixed;border-top:1px solid ${C.line}">${rows.map(([label,value]) => `<tr><td width="34%" valign="top" style="padding:9px 10px 9px 0;border-bottom:1px solid ${C.line};font-size:13px;line-height:21px;color:${C.secondary};font-weight:700;${wrap}">${escape(label)}</td><td valign="top" style="padding:9px 0;border-bottom:1px solid ${C.line};font-size:15px;line-height:21px;color:${C.ink};${wrap}">${multiline(value)}</td></tr>`).join("")}</table>`;
}
function note(label: string, text: string) {
  return heading(label) + `<table ${table} bgcolor="${C.surface}" style="table-layout:fixed"><tr><td style="padding:14px 16px">${p(text)}</td></tr></table>`;
}
function shell(subject: string, preheader: string, main: string, internal: boolean) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>${escape(subject)}</title><style>@media only screen and (max-width:480px){.outer{padding:12px 8px!important}.pad{padding-left:20px!important;padding-right:20px!important}.hero-copy,.hero-art{display:block!important;width:100%!important;box-sizing:border-box!important}.hero-copy{padding:22px 20px 10px!important}.hero-art{padding:0 20px 18px!important;text-align:center!important}.hero-art img{width:100%!important;max-width:184px!important;height:auto!important;margin:0 auto!important}.title{font-size:28px!important;line-height:33px!important}}</style></head><body style="margin:0;padding:0;background:${C.canvas};font-family:${font};color:${C.ink};-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%"><div aria-hidden="true" style="display:none;max-height:0;max-width:0;overflow:hidden;opacity:0;mso-hide:all;font-size:1px;line-height:1px">${escape(preheader)}</div><table ${table} bgcolor="${C.canvas}"><tr><td class="outer" align="center" style="padding:24px 12px"><!--[if mso]><table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]--><table ${table} bgcolor="${C.white}" style="width:100%;max-width:600px;table-layout:fixed;border:1px solid ${C.line};font-family:${font}"><tr><td class="pad" style="padding:18px 28px;border-top:4px solid ${C.orange}"><table ${table}><tr><td width="46" valign="middle"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td width="32" height="32" align="center" style="border:2px solid #245b85;border-radius:5px;font-size:13px;font-weight:700;color:${C.navy}">US</td></tr></table></td><td valign="middle" style="font-size:17px;line-height:22px;font-weight:700;color:${C.navy}">US ESTIMATING</td></tr></table></td></tr>${main}<tr><td class="pad" bgcolor="${C.navy}" style="padding:16px 28px;font-size:12px;line-height:20px;color:#d5e3ee">${internal ? "Internal use only · US Estimating" : "US Estimating · Valley Stream, New York"}<br><a href="https://usestimating.com/" style="color:#ffffff;text-decoration:underline">usestimating.com</a></td></tr></table><!--[if mso]></td></tr></table><![endif]--></td></tr></table></body></html>`;
}
function customerHero(title: string, intro: string, quote: boolean) {
  const art = ART_ROOT + (quote ? "quote-hero-v2.jpg" : "contact-hero-v2.jpg");
  return `<tr><td bgcolor="${C.surface}" style="border-top:1px solid ${C.line};border-bottom:1px solid ${C.line}"><table ${table} style="table-layout:fixed"><tr><td class="hero-copy" valign="middle" style="padding:24px 10px 24px 28px"><h1 class="title" style="margin:0 0 12px;color:${C.navy};font-size:32px;line-height:37px;letter-spacing:-.5px;${wrap}">${escape(title)}</h1>${p(intro)}</td><td class="hero-art" width="37%" valign="middle" align="center" style="padding:12px 14px 12px 0"><img src="${art}" alt="" role="presentation" width="206" style="display:block;width:100%;max-width:206px;height:auto;border:0;outline:none"></td></tr></table></td></tr>`;
}
export function renderCustomerAcknowledgement(kind: EmailInquiry["kind"], reference: string, attachmentCount = 0, planLink?: string): InquiryEmailTemplate {
  validateReference(reference);
  const quote = kind === "quote";
  const title = quote ? "Quote request received." : "Message received.";
  const subject = `US Estimating — ${quote ? "Quote request received" : "Message received"} (${reference})`;
  const intro = quote ? "We’ll review your project details and send you a proposal." : "Thanks for reaching out. Our team will get back to you.";
  const next = "Review · Proposal · Approval";
  const approval = "Work begins only after your approval.";
  const reply = "Need to add anything? Reply to this email.";
  const unexpected = "If you didn’t submit this request, you can ignore this email.";
  const documents = quote ? [attachmentCount ? `${attachmentCount} submitted file${attachmentCount === 1 ? " is" : "s are"} attached for your records.` : "", planLink ? `Submitted document link: ${planLink}` : ""].filter(Boolean) : [];
  const main = customerHero(title, intro, quote) + `<tr><td class="pad" style="padding:24px 28px">${referenceBlock(reference)}${documents.length ? heading("Your documents") + documents.map(value => p(value, "0 0 8px")).join("") : ""}${quote ? `<p style="margin:20px 0 5px;color:${C.navy};font-size:15px;line-height:23px;font-weight:700">${next}</p><p style="margin:0;font-size:14px;line-height:21px;color:${C.secondary}">${approval}</p>` : ""}<p style="margin:20px 0 0;font-size:15px;line-height:23px;color:${C.ink}">${reply}</p><p style="margin:10px 0 0;font-size:12px;line-height:18px;color:${C.secondary}">${unexpected}</p></td></tr>`;
  const html = shell(subject, intro, main, false);
  const text = [title, intro, `Reference number: ${reference}`, ...documents, ...(quote ? [next, approval] : []), reply, unexpected, signoff].join("\n\n");
  return {subject,html,text};
}
export function renderInternalNotification(inquiry: EmailInquiry, reference: string, attachmentCount = 0): InquiryEmailTemplate {
  validateReference(reference);
  if (!Number.isSafeInteger(attachmentCount) || attachmentCount < 0) throw new Error("Invalid attachment count");
  const quote = inquiry.kind === "quote";
  const title = quote ? "New quote request" : "New contact enquiry";
  const subject = `US Estimating — ${title} (${reference})`;
  const contact: Field[] = [["Name",inquiry.fullName],["Email",inquiry.email],["Phone",fallback(inquiry.phone)]];
  const detail: Field[] = inquiry.kind === "quote" ? [["Project",inquiry.projectName],["Estimate scope",fallback(inquiry.scope,"Not specified")],["Trades",fallback(inquiry.trades,"Not specified")],["Uploaded files",attachmentCount ? `${attachmentCount} attached file${attachmentCount === 1 ? "" : "s"}` : "No uploads"],["Document link",fallback(inquiry.planLink)]] : [["Topic",fallback(inquiry.topic,"General enquiry")]];
  const noteTitle = quote ? "Additional notes" : "Message";
  const noteText = inquiry.kind === "quote" ? fallback(inquiry.notes) : inquiry.message;
  const action = quote ? "Review the attached files or submitted document link, then prepare a proposal." : "Review the message and respond to the sender.";
  const reply = "Reply to this email to contact the sender.";
  const privacy = quote ? "Handle project documents with care." : "";
  const main = `<tr><td class="pad" bgcolor="${C.surface}" style="padding:20px 28px;border-top:1px solid ${C.line};border-bottom:1px solid ${C.line}"><h1 class="title" style="margin:0 0 10px;color:${C.navy};font-size:29px;line-height:35px">${title}</h1><p style="margin:0;font-size:13px;line-height:20px;color:${C.secondary};${wrap}"><strong>Reference:</strong> ${escape(reference)}</p></td></tr><tr><td class="pad" style="padding:0 28px 24px">${heading("Contact details")}${fields(contact)}${heading(quote ? "Project details" : "Enquiry details")}${fields(detail)}${note(noteTitle,noteText)}${heading("Next action")}${p(action)}<p style="margin:8px 0 0;font-size:14px;line-height:21px;color:${C.secondary}">${reply}${privacy ? " " + privacy : ""}</p></td></tr>`;
  const text = [title,`Reference: ${reference}`,"Contact details\n"+contact.map(([k,v])=>`${k}: ${v}`).join("\n"),(quote ? "Project details" : "Enquiry details")+"\n"+detail.map(([k,v])=>`${k}: ${v}`).join("\n"),`${noteTitle}\n${noteText}`,action,reply,...(privacy?[privacy]:[]),"Internal use only",signoff].join("\n\n");
  return {subject,html:shell(subject,title,main,true),text};
}
