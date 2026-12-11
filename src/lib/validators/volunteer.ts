import { z } from "zod";
import { HELP_CATEGORIES } from "@/lib/validators/auth";

export const submitOfferSchema = z.object({
  request_id: z.string().uuid("Invalid request identifier"),
  message: z
    .string()
    .trim()
    .min(5, "Offer message must be at least 5 characters")
    .max(600, "Offer message is too long"),
  match_score: z.number().int().min(0).max(100).nullable().optional(),
});

export const updateVolunteerProfileSchema = z.object({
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
  categories: z
    .array(z.enum(HELP_CATEGORIES))
    .min(1, "Select at least one aid category"),
  served_zone_ids: z
    .array(z.string().regex(/^zone_0[1-8]$/))
    .min(1, "Select at least one operational zone"),
  availability_status: z.enum(["available", "busy", "offline"]),
  max_active_tasks: z.coerce.number().int().min(1).max(20),
  bio: z.string().trim().max(400).optional().default(""),
});

export type SubmitOfferInput = z.infer<typeof submitOfferSchema>;
export type UpdateVolunteerProfileInput = z.infer<
  typeof updateVolunteerProfileSchema
>;
