import { z } from "zod";
import { HELP_CATEGORIES, ORG_TYPES } from "@/lib/validators/auth";
import { URGENCY_LEVELS } from "@/lib/validators/citizen";

export const createCommunityNeedSchema = z.object({
  title: z
    .string()
    .trim()
    .min(4, "Title must be at least 4 characters")
    .max(120, "Title is too long"),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(1500, "Description is too long"),
  category: z.enum(HELP_CATEGORIES),
  zone_id: z.string().regex(/^zone_0[1-8]$/, "Select a valid Dhaka zone"),
  locality_landmark: z
    .string()
    .trim()
    .min(3, "Landmark must be at least 3 characters")
    .max(160, "Landmark is too long"),
  affected_households: z.coerce
    .number()
    .int()
    .min(1, "Must be at least 1 household")
    .max(10000)
    .optional(),
  urgency: z.enum(URGENCY_LEVELS),
});

export const createPledgeSchema = z.object({
  need_id: z.string().uuid("Invalid community need ID"),
  aid_program_id: z.string().uuid().optional().or(z.literal("")),
  pledge_note: z
    .string()
    .trim()
    .min(4, "Pledge note must be at least 4 characters")
    .max(500, "Pledge note is too long"),
});

export const createAidProgramSchema = z.object({
  title: z
    .string()
    .trim()
    .min(4, "Program title must be at least 4 characters")
    .max(140, "Title is too long"),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(1800, "Description is too long"),
  category: z.enum(HELP_CATEGORIES),
  target_zone_ids: z
    .array(z.string().regex(/^zone_0[1-8]$/))
    .min(1, "Select at least one operational zone"),
  capacity_total: z.coerce
    .number()
    .int()
    .min(1, "Capacity must be at least 1")
    .max(100000),
  schedule_text: z
    .string()
    .trim()
    .min(3, "Schedule is required")
    .max(200, "Schedule is too long"),
});

export const updateAidProgramSchema = createAidProgramSchema.extend({
  id: z.string().uuid("Invalid program ID"),
  status: z.enum(["active", "paused", "completed"]),
});

export const updateOrgProfileSchema = z.object({
  display_name: z
    .string()
    .trim()
    .min(2, "Organization name must be at least 2 characters")
    .max(120),
  org_name_bn: z.string().trim().max(120).optional().default(""),
  org_type: z.enum(ORG_TYPES),
  registration_no: z.string().trim().max(80).optional().default(""),
  primary_zone_id: z.string().regex(/^zone_0[1-8]$/, "Select a valid Dhaka zone"),
  preferred_lang: z.enum(["bn", "en"]),
  phone: z.string().trim().min(6, "Valid phone number is required").max(20),
  alternate_phone: z.string().trim().max(20).optional().default(""),
  address_note: z.string().trim().max(240).optional().default(""),
  categories: z
    .array(z.enum(HELP_CATEGORIES))
    .min(1, "Select at least one aid category"),
  served_zone_ids: z
    .array(z.string().regex(/^zone_0[1-8]$/))
    .min(1, "Select at least one operational zone"),
  description: z.string().trim().max(500).optional().default(""),
});

export type CreateCommunityNeedInput = z.infer<typeof createCommunityNeedSchema>;
export type CreatePledgeInput = z.infer<typeof createPledgeSchema>;
export type CreateAidProgramInput = z.infer<typeof createAidProgramSchema>;
export type UpdateAidProgramInput = z.infer<typeof updateAidProgramSchema>;
export type UpdateOrgProfileInput = z.infer<typeof updateOrgProfileSchema>;
