import { z } from "zod";

const base = {
  fullName: z.string().trim().min(2).max(120),
  email: z.email().max(254).transform((value) => value.toLowerCase()),
  phone: z.string().trim().max(40).optional().default(""),
};

export const contactSchema = z.object({
  kind: z.literal("contact"),
  ...base,
  topic: z.enum(["", "General question", "Existing enquiry", "Partnership or business", "Other"]).optional().default(""),
  message: z.string().trim().min(10).max(3000),
});

export const quoteSchema = z.object({
  kind: z.literal("quote"),
  ...base,
  projectName: z.string().trim().min(2).max(160),
  scope: z.enum(["", "Entire project / General contractor", "Selected trades"]).optional().default(""),
  trades: z.string().trim().max(400).optional().default(""),
  planLink: z.string().trim().max(4096).refine((value) => {
    if (!value) return true;
    try {
      const url = new URL(value);
      return url.protocol === "https:" && !!url.hostname && !url.username && !url.password;
    } catch { return false; }
  }, "Provide a valid HTTPS document link.").optional().default(""),
  notes: z.string().trim().max(3000).optional().default(""),
});

export const allowedExtensions = new Set([
  "pdf", "dwg", "dxf", "xls", "xlsx", "zip", "doc", "docx",
  "jpg", "jpeg", "png", "webp", "tif", "tiff",
]);
export const FILE_LIMIT = 4 * 1024 * 1024;
export const MAX_FILES = 10;
export type Contact = z.infer<typeof contactSchema>;
export type Quote = z.infer<typeof quoteSchema>;
