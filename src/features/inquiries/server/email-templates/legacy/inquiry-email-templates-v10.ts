import "server-only";
import type { InquiryEmailTemplate } from "./inquiry-email-templates";
import { renderCustomerAcknowledgementV9, renderInternalNotificationV9 } from "./inquiry-email-templates-v9";

// Widen the displayed logo without increasing the compact V8 height.
// Restrict the change to the CID logo; keep the PNG and all older renderers unchanged.
function widenLogo(template: InquiryEmailTemplate): InquiryEmailTemplate {
  return {
    ...template,
    html: template.html.replace(
      /<img src="cid:us-estimating-logo-v8"[^>]*>/,
      (tag) => tag.replace('height="40"', 'height="37"').replace('height:auto;', 'height:37px;'),
    ),
  };
}

export function renderCustomerAcknowledgementV10(...args: Parameters<typeof renderCustomerAcknowledgementV9>) {
  return widenLogo(renderCustomerAcknowledgementV9(...args));
}

export function renderInternalNotificationV10(...args: Parameters<typeof renderInternalNotificationV9>) {
  return widenLogo(renderInternalNotificationV9(...args));
}
