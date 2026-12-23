import { z } from "zod";

export const enquirySchema = z
  .object({
    name: z.string().trim().min(2).max(120),
    email: z.string().trim().email().max(240),
    service: z.string().trim().min(2).max(120),
    stage: z.string().trim().min(2).max(80),
    intent: z.enum(["quote", "consultation", "general"]).optional(),
    genre: z
      .string()
      .trim()
      .max(80)
      .optional()
      .transform((value) => value || undefined),
    wordCount: z
      .union([z.literal(""), z.string().regex(/^[1-9]\d{0,6}$/)])
      .optional()
      .transform((value) => (value ? Number(value) : undefined)),
    targetDate: z
      .union([
        z.literal(""),
        z.iso.date().refine((value) => !value.startsWith("0000-")),
      ])
      .optional()
      .transform((value) => value || undefined),
    availability: z
      .string()
      .trim()
      .max(240)
      .optional()
      .transform((value) => value || undefined),
    brief: z.string().trim().min(10).max(4000),
    idempotencyKey: z.string().trim().min(12).max(120),
    consent: z.literal(true),
    website: z.string().max(0).optional(),
  })
  .refine((data) => !data.availability || data.intent === "consultation");
