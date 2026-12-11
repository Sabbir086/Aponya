export type UserRole = "citizen" | "volunteer" | "organization" | "admin";
export type OrgType = "government" | "ngo" | "community";
export type VerificationStatus =
  | "active"
  | "pending"
  | "under_review"
  | "verified"
  | "rejected"
  | "suspended";
export type HelpCategory =
  | "food_support"
  | "education"
  | "clothing"
  | "medical_assistance"
  | "emergency_essentials"
  | "other";
export type UrgencyLevel = "low" | "medium" | "high" | "critical";
export type RequestStatus =
  | "pending_review"
  | "approved"
  | "rejected"
  | "matched"
  | "in_progress"
  | "fulfilled"
  | "closed";
export type OfferStatus =
  | "pending"
  | "accepted"
  | "in_progress"
  | "declined"
  | "withdrawn"
  | "cancelled"
  | "completed";
export type ApplicationStatus =
  | "pending"
  | "approved"
  | "waitlisted"
  | "declined"
  | "cancelled"
  | "completed";
