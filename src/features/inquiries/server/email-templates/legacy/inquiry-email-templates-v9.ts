import "server-only";
import type { InquiryEmailTemplate } from "./inquiry-email-templates";
import { renderCustomerAcknowledgementV8, renderInternalNotificationV8 } from "./inquiry-email-templates-v8";

// Reuse the optimized V8 CID PNG without altering historical retry payloads.
function resizeLogo(template: InquiryEmailTemplate): InquiryEmailTemplate {
  return {
    ...template,
    html: template.html.replace(
      'src="cid:us-estimating-logo-v8" alt="US Estimating" width="112" height="37"',
      'src="cid:us-estimating-logo-v8" alt="US Estimating" width="120" height="40"',
    ),
  };
}

export function renderCustomerAcknowledgementV9(...args: Parameters<typeof renderCustomerAcknowledgementV8>) {
  return resizeLogo(renderCustomerAcknowledgementV8(...args));
}

export function renderInternalNotificationV9(...args: Parameters<typeof renderInternalNotificationV8>) {
  return resizeLogo(renderInternalNotificationV8(...args));
}
