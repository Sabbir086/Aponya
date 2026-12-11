import { z } from "zod";

export const PUBLIC_REGISTER_ROLES = [
  "citizen",
  "volunteer",
  "organization",
] as const;

export const ORG_TYPES = ["government", "ngo", "community"] as const;

export const HELP_CATEGORIES = [
  "food_support",
  "education",
  "clothing",
  "medical_assistance",
  "emergency_essentials",
  "other",
] as const;

export const loginSchema = z.object({
  email: z.string().trim().email("Valid email is required"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const baseRegisterSchema = z.object({
  role: z.enum(PUBLIC_REGISTER_ROLES),
  email: z.string().trim().email("Valid email is required"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(72, "Password is too long"),
  displayName: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name is too long"),
  phone: z
    .string()
    .trim()
    .min(6, "Valid phone number is required")
    .max(20, "Phone number is too long"),
  primaryZoneId: z.string().regex(/^zone_0[1-8]$/, "Select a valid Dhaka zone"),
  addressNote: z.string().trim().max(240).optional().default(""),
  preferredLang: z.enum(["bn", "en"]).default("bn"),
  // Volunteer fields
  categories: z.array(z.enum(HELP_CATEGORIES)).optional().default([]),
  servedZoneIds: z.array(z.string().regex(/^zone_0[1-8]$/)).optional().default([]),
  nidOrRefNote: z.string().trim().max(120).optional().default(""),
  bio: z.string().trim().max(400).optional().default(""),
  // Organization fields
  orgType: z.enum(ORG_TYPES).optional(),
  orgNameBn: z.string().trim().max(120).optional().default(""),
  registrationNo: z.string().trim().max(80).optional().default(""),
  description: z.string().trim().max(500).optional().default(""),
});

export const registerSchema = baseRegisterSchema.superRefine((data, ctx) => {
  if (data.role === "volunteer" && data.categories.length === 0) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["categories"],
      message: "Select at least one help category",
    });
  }
  if (data.role === "organization") {
    if (!data.orgType) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["orgType"],
        message: "Select an organization type",
      });
    }
    if (data.categories.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["categories"],
        message: "Select at least one aid category",
      });
    }
  }
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
