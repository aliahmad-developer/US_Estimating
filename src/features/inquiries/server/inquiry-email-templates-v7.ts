import "server-only";
import type { InquiryEmailTemplate } from "./inquiry-email-templates";
import { renderCustomerAcknowledgementV6, renderInternalNotificationV6 } from "./inquiry-email-templates-v6";

// Reuse the immutable V6 CID attachment; only the new renderer changes dimensions.
function compactLogo(template: InquiryEmailTemplate): InquiryEmailTemplate {
  return {
    ...template,
    html: template.html.replace(
      'src="cid:us-estimating-logo-v6" alt="US Estimating" width="156" height="51"',
      'src="cid:us-estimating-logo-v6" alt="US Estimating" width="112" height="37"',
    ),
  };
}

export function renderCustomerAcknowledgementV7(...args: Parameters<typeof renderCustomerAcknowledgementV6>) {
  return compactLogo(renderCustomerAcknowledgementV6(...args));
}

export function renderInternalNotificationV7(...args: Parameters<typeof renderInternalNotificationV6>) {
  return compactLogo(renderInternalNotificationV6(...args));
}
