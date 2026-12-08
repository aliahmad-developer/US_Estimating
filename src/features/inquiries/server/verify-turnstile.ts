import "server-only";
import { z } from "zod";

const siteverify = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const dummySite = /^(?:1x0{20}(?:AA|BB)|2x0{20}(?:AB|BB)|3x0{20}FF)$/;
const dummySecret = /^[123]x0{31}AA$/;
const responseSchema = z.object({
  success: z.boolean(),
  hostname: z.string().optional(),
  action: z.string().optional(),
  "error-codes": z.array(z.string()).optional(),
});

export async function verifyTurnstile(
  token: string,
  action: "contact" | "quote",
  hostname: string,
): Promise<"verified" | "missing_token" | "invalid_token" | "expired_or_duplicate" | "hostname_mismatch" | "action_mismatch" | "missing_configuration" | "provider_error" | "connectivity_error"> {
  if (!token) return "missing_token";
  if (token.length > 2048 || /[^\x21-\x7e]/.test(token)) return "invalid_token";

  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim();
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!siteKey || !secret) return "missing_configuration";
  const testSite = dummySite.test(siteKey);
  const testSecret = dummySecret.test(secret);
  const localTest =
    (process.env.NODE_ENV === "development" ||
      process.env.NODE_ENV === "test") &&
    (hostname === "localhost" ||
      hostname === "127.0.0.1" ||
      hostname === "[::1]") &&
    testSite &&
    testSecret;
  if ((testSite || testSecret) && !localTest) return "missing_configuration";

  try {
    const response = await fetch(siteverify, {
      method: "POST",
      body: new URLSearchParams({ secret, response: token }),
      signal: AbortSignal.timeout(5000),
      cache: "no-store",
      redirect: "error",
    });
    if (!response.ok) return "provider_error";
    const parsed = responseSchema.safeParse(await response.json());
    if (!parsed.success) return "provider_error";
    const result = parsed.data;
    if (!result.success) {
      const errors = result["error-codes"] ?? [];
      if (errors.includes("timeout-or-duplicate")) return "expired_or_duplicate";
      return errors.some((code) =>
        [
          "missing-input-secret",
          "invalid-input-secret",
          "internal-error",
        ].includes(code),
      )
        ? "provider_error"
        : "invalid_token";
    }
    // Cloudflare's dummy success response intentionally omits action.
    if (
      localTest &&
      result.hostname === "example.com" &&
      result.action === undefined
    )
      return "verified";
    if (result.hostname !== hostname) return "hostname_mismatch";
    if (result.action !== action) return "action_mismatch";
    return "verified";
  } catch {
    return "connectivity_error";
  }
}
