import { z } from "zod";
const optional=z.string().trim().max(400).optional().default("");
const base={
 fullName:z.string().trim().min(2).max(120),
 email:z.email().max(254).transform(v=>v.toLowerCase()),
 phone:z.string().trim().max(40).optional().default(""),
};
export const contactSchema=z.object({
 kind:z.literal("contact"), ...base,
 topic:z.enum(["","General question","Existing enquiry","Partnership or business","Other"]).optional().default(""),
 message:z.string().trim().min(10).max(3000),
});
export const quoteSchema=z.object({
 kind:z.literal("quote"),...base,
 projectName:z.string().trim().min(2).max(160),
 scope:z.enum(["Entire project / General contractor","Selected trades"]),
 trades:optional,
 planLink:z.union([z.literal(""),z.url({protocol:/^https$/})]).default(""),
 notes:z.string().trim().max(3000).optional().default(""),
});
export const allowedExtensions=new Set(["pdf","dwg","dxf","xls","xlsx","zip"]);
export const FILE_LIMIT=4*1024*1024; // Combined across all uploaded files.
export type Contact=z.infer<typeof contactSchema>;
export type Quote=z.infer<typeof quoteSchema>;
