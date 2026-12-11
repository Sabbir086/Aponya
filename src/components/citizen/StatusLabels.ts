import type { SupportedLocale } from "@/lib/i18n";
import type { BadgeTone } from "@/components/ui/Badge";
import type { OfferStatus, RequestStatus } from "@/types/database";

export function getRequestStatusMeta(
  status: RequestStatus,
  locale: SupportedLocale
): { label: string; tone: BadgeTone } {
  const map: Record<
    RequestStatus,
    { bn: string; en: string; tone: BadgeTone }
  > = {
    pending_review: {
      bn: "অ্যাডমিন যাচাইয়ের অপেক্ষায়",
      en: "Pending Review",
      tone: "warning",
    },
    approved: { bn: "অনুমোদিত (প্রকাশিত)", en: "Approved", tone: "sage" },
    rejected: { bn: "প্রত্যাখ্যাত", en: "Rejected", tone: "critical" },
    matched: { bn: "স্বেচ্ছাসেবক নির্ধারিত", en: "Matched", tone: "moss" },
    in_progress: { bn: "সহায়তা চলমান", en: "In Progress", tone: "moss" },
    fulfilled: { bn: "সম্পন্ন", en: "Fulfilled", tone: "success" },
    closed: { bn: "বন্ধ", en: "Closed", tone: "neutral" },
  };
  const item = map[status];
  return { label: locale === "bn" ? item.bn : item.en, tone: item.tone };
}

export function getOfferStatusMeta(
  status: OfferStatus,
  locale: SupportedLocale
): { label: string; tone: BadgeTone } {
  const map: Record<OfferStatus, { bn: string; en: string; tone: BadgeTone }> =
    {
      pending: { bn: "অপেক্ষমাণ", en: "Pending", tone: "warning" },
      accepted: { bn: "গৃহীত", en: "Accepted", tone: "moss" },
      in_progress: { bn: "চলমান", en: "In Progress", tone: "moss" },
      declined: { bn: "অস্বীকৃত", en: "Declined", tone: "neutral" },
      withdrawn: { bn: "প্রত্যাহৃত", en: "Withdrawn", tone: "neutral" },
      cancelled: { bn: "বাতিল", en: "Cancelled", tone: "critical" },
      completed: { bn: "সম্পন্ন", en: "Completed", tone: "success" },
    };
  const item = map[status];
  return { label: locale === "bn" ? item.bn : item.en, tone: item.tone };
}
