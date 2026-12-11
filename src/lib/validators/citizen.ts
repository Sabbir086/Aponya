import { z } from "zod";
import { HELP_CATEGORIES } from "@/lib/validators/auth";

export const URGENCY_LEVELS = ["low", "medium", "high", "critical"] as const;

export const createHelpRequestSchema = z.object({
  title: z
    .string()
    .trim()
    .min(4, "Title must be at least 4 characters")
    .max(120, "Title must be 120 characters or less"),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(1500, "Description is too long"),
  category: z.enum(HELP_CATEGORIES),
  zone_id: z.string().regex(/^zone_0[1-8]$/, "Select a valid Dhaka zone"),
  urgency: z.enum(URGENCY_LEVELS),
  beneficiary_count: z.coerce
    .number()
    .int()
    .min(1, "At least 1 beneficiary is required")
    .max(100, "Beneficiary count cannot exceed 100"),
});

export const updateCitizenProfileSchema = z.object({
  display_name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name is too long"),
  primary_zone_id: z.string().regex(/^zone_0[1-8]$/, "Select a valid Dhaka zone"),
  preferred_lang: z.enum(["bn", "en"]),
  phone: z
    .string()
    .trim()
    .min(6, "Valid phone number is required")
    .max(20, "Phone number is too long"),
  alternate_phone: z.string().trim().max(20).optional().default(""),
  address_note: z.string().trim().max(240).optional().default(""),
});

export const uuidSchema = z.string().uuid("Invalid identifier");

export type CreateHelpRequestInput = z.infer<typeof createHelpRequestSchema>;
export type UpdateCitizenProfileInput = z.infer<typeof updateCitizenProfileSchema>;
