import { z } from "zod";

export const moderateHelpRequestSchema = z.object({
  request_id: z.string().uuid("Invalid request ID"),
  decision: z.enum(["approved", "rejected", "fulfilled"]),
  moderation_note: z.string().trim().max(400).optional().default(""),
});

export const moderateCommunityNeedSchema = z.object({
  need_id: z.string().uuid("Invalid community need ID"),
  decision: z.enum(["published", "rejected", "addressed", "archived"]),
  moderation_note: z.string().trim().max(400).optional().default(""),
});

export const verifyAccountSchema = z.object({
  user_id: z.string().uuid("Invalid user ID"),
  decision: z.enum(["verified", "rejected", "suspended"]),
  verification_note: z.string().trim().max(400).optional().default(""),
});

export const moderateProgramSchema = z.object({
  program_id: z.string().uuid("Invalid program ID"),
  decision: z.enum(["active", "suspended"]),
});

export const toggleZoneSchema = z.object({
  zone_id: z.string().regex(/^zone_0[1-8]$/, "Invalid zone ID"),
  is_enabled: z.boolean(),
});

export const assignZoneAdminSchema = z.object({
  target_user_id: z.string().uuid("Invalid user ID"),
  zone_id: z.string().regex(/^zone_0[1-8]$/, "Invalid zone ID").nullable(),
  action: z.enum(["approve", "revoke"]),
});
