import "server-only";
import { randomInt } from "node:crypto";

type InquiryKind = "contact" | "quote";
// Avoid visually ambiguous 0, O, 1, I and L. Eight random characters.
const alphabet = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
const prefix = (kind: InquiryKind) => `US-${kind === "contact" ? "C" : "Q"}-`;
const shortCode = new RegExp(`^[${alphabet}]{4}-[${alphabet}]{4}$`);

export function createInquiryReference(kind: InquiryKind): string {
  const code = Array.from({ length: 8 }, () => alphabet.charAt(randomInt(alphabet.length))).join("");
  return `${prefix(kind)}${code.slice(0, 4)}-${code.slice(4)}`;
}

export function validInquiryReference(kind: InquiryKind, parentId: string, reference: unknown): reference is string {
  if (typeof reference !== "string" || !reference.startsWith(prefix(kind))) return false;
  // Historical references must still match the exact original UUID.
  return reference === `${prefix(kind)}${parentId.toUpperCase()}` || shortCode.test(reference.slice(prefix(kind).length));
}
