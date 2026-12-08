import "server-only";
import type { InquiryEmailTemplate } from "./legacy/inquiry-email-templates";
import { renderCustomerAcknowledgementV10, renderInternalNotificationV10 } from "./legacy/inquiry-email-templates-v10";

export function formatSubmittedAt(value: unknown): string | null {
  if (typeof value !== "string" || !/^\d{4}-\d\d-\d\dT.*(?:Z|[+-]\d\d:\d\d)$/.test(value)) return null;
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return null;
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York", month: "short", day: "numeric", year: "numeric",
    hour: "numeric", minute: "2-digit", hour12: true, timeZoneName: "short",
  }).formatToParts(date);
  const part = (type: string) => parts.find((item) => item.type === type)?.value ?? "";
  return `${part("month")} ${part("day")}, ${part("year")} · ${part("hour")}:${part("minute")} ${part("dayPeriod")} ${part("timeZoneName")}`;
}

export function renderCustomerAcknowledgementV11(
  ...[kind, reference, attachmentCount, planLink, createdAt]: [
    Parameters<typeof renderCustomerAcknowledgementV10>[0], string, number, string | undefined, unknown
  ]
): InquiryEmailTemplate {
  const template = renderCustomerAcknowledgementV10(kind, reference, attachmentCount, planLink);
  const timestamp = formatSubmittedAt(createdAt);
  if (!timestamp) return template;
  const referenceMarker = `${reference}</p>`;
  return {
    ...template,
    html: template.html.replace(referenceMarker, `${reference}</p><p style="margin:5px 0 0;font-size:12px;line-height:18px;color:#486276">Submitted at: ${timestamp}</p>`),
    text: template.text.replace(`Reference number: ${reference}`, `Reference number: ${reference}\nSubmitted at: ${timestamp}`),
  };
}

export function renderInternalNotificationV11(
  ...[inquiry, reference, attachmentCount, createdAt]: [
    Parameters<typeof renderInternalNotificationV10>[0], string, number, unknown
  ]
): InquiryEmailTemplate {
  const template = renderInternalNotificationV10(inquiry, reference, attachmentCount);
  const timestamp = formatSubmittedAt(createdAt);
  if (!timestamp) return template;
  const row = `<tr><td class="field-label" width="33%" valign="top" style="padding:6px 10px 6px 0;border-bottom:1px solid #cddbe5;font-size:13px;line-height:21px;font-weight:700;color:#486276;overflow-wrap:anywhere;word-break:break-word;">Submitted at</td><td valign="top" style="padding:6px 0;border-bottom:1px solid #cddbe5;font-size:15px;line-height:22px;color:#183650;overflow-wrap:anywhere;word-break:break-word;">${timestamp}</td></tr>`;
  // Insert immediately before Phone in the contact-details table.
  const phoneRow = /<tr><td class="field-label"[^>]*>Phone<\/td>/;
  return {
    ...template,
    html: template.html.replace(phoneRow, (match) => row + match),
    text: template.text.replace(`Phone: `, `Submitted at: ${timestamp}\nPhone: `),
  };
}
