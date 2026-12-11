"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle,
  MapPin,
  Users,
  WarningCircle,
} from "@phosphor-icons/react";
import { getDictionary, type SupportedLocale } from "@/lib/i18n";
import type { CitizenOfferRow, CitizenRequestRow } from "@/lib/data/citizen";
import {
  closeHelpRequestAction,
  markRequestFulfilledAction,
} from "@/app/actions/citizen";
import { getRequestStatusMeta } from "@/components/citizen/StatusLabels";
import { OfferCard } from "@/components/citizen/OfferCard";
import { DHAKA_OPERATIONAL_ZONES } from "@/components/ui/DhakaZoneMap";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Dialog } from "@/components/ui/Dialog";
import { useToast } from "@/components/ui/Toast";

const LIFECYCLE_STEPS = [
  { key: "pending_review", bn: "অ্যাডমিন যাচাই", en: "Admin Review" },
  { key: "approved", bn: "অনুমোদিত", en: "Approved" },
  { key: "matched", bn: "স্বেচ্ছাসেবক নির্ধারিত", en: "Matched" },
  { key: "in_progress", bn: "সহায়তা চলমান", en: "In Progress" },
  { key: "fulfilled", bn: "সম্পন্ন", en: "Fulfilled" },
] as const;

export function RequestDetailClient({
  request,
  offers,
  locale,
}: {
  request: CitizenRequestRow;
  offers: CitizenOfferRow[];
  locale: SupportedLocale;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const dict = getDictionary(locale);

  const [fulfillOpen, setFulfillOpen] = React.useState(false);
  const [busy, setBusy] = React.useState(false);

  const st = getRequestStatusMeta(request.status, locale);
  const zone = DHAKA_OPERATIONAL_ZONES.find((z) => z.id === request.zone_id);

  const currentStepIdx = LIFECYCLE_STEPS.findIndex(
    (s) => s.key === request.status
  );

  async function handleConfirmFulfill() {
    setBusy(true);
    const res = await markRequestFulfilledAction(request.id);
    setBusy(false);
    if (!res.ok) {
      showToast(res.error ?? "Unable to mark fulfilled", "error");
      return;
    }
    setFulfillOpen(false);
    showToast(
      locale === "bn"
        ? "সহায়তা সম্পন্ন হিসেবে নিশ্চিত করা হয়েছে!"
        : "Help request marked as fulfilled!",
      "success"
    );
    router.refresh();
  }

  async function handleCloseRequest() {
    setBusy(true);
    const res = await closeHelpRequestAction(request.id);
    setBusy(false);
    if (!res.ok) {
      showToast(res.error ?? "Unable to close request", "error");
      return;
    }
    showToast(
      locale === "bn" ? "অনুরোধটি বন্ধ করা হয়েছে" : "Request closed",
      "info"
    );
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-3">
        <Link
          href="/dashboard/citizen/requests"
          className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-moss hover:underline"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          <span>{locale === "bn" ? "সব অনুরোধে ফিরুন" : "Back to My Requests"}</span>
        </Link>
      </div>

      {/* Main Request Summary */}
      <Card className="p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="sage">{dict.categories[request.category]}</Badge>
            <Badge tone={request.urgency === "critical" ? "critical" : "warning"}>
              {dict.urgency[request.urgency]}
            </Badge>
          </div>
          <Badge tone={st.tone}>{st.label}</Badge>
        </div>

        <h1 className="mt-4 font-heading text-2xl font-bold text-ink">
          {request.title}
        </h1>
        <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-ink-muted">
          {request.description}
        </p>

        <div className="mt-5 flex flex-wrap gap-5 border-t border-sand-soft pt-4 text-xs text-ink-muted">
          <span className="inline-flex items-center gap-1.5">
            <MapPin size={15} weight="fill" className="text-moss" aria-hidden="true" />
            {zone ? (locale === "bn" ? zone.name_bn : zone.name_en) : request.zone_id}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Users size={15} weight="fill" className="text-moss" aria-hidden="true" />
            {request.beneficiary_count} {locale === "bn" ? "জন উপকৃত" : "beneficiaries"}
          </span>
        </div>

        {request.status === "rejected" && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#FECACA] bg-[#FEE2E2] p-4 text-xs text-[#991B1B]"
          >
            <WarningCircle size={18} weight="fill" className="shrink-0" aria-hidden="true" />
            <div>
              <p className="font-bold">
                {locale === "bn"
                  ? "অনুরোধটি অ্যাডমিন কর্তৃক প্রত্যাখ্যাত হয়েছে"
                  : "Request Rejected by Admin"}
              </p>
              {request.moderation_note && (
                <p className="mt-1">{request.moderation_note}</p>
              )}
            </div>
          </div>
        )}

        {/* Action Bar */}
        <div className="mt-6 flex flex-wrap gap-3">
          {request.status === "in_progress" && (
            <Button
              variant="primary"
              onClick={() => setFulfillOpen(true)}
              disabled={busy}
            >
              <CheckCircle size={18} weight="fill" aria-hidden="true" />
              <span>
                {locale === "bn"
                  ? "সহায়তা সম্পন্ন নিশ্চিত করুন"
                  : "Confirm Fulfillment"}
              </span>
            </Button>
          )}
          {(request.status === "pending_review" ||
            request.status === "approved") && (
            <Button
              variant="outline"
              onClick={handleCloseRequest}
              loading={busy}
            >
              {locale === "bn" ? "অনুরোধ বন্ধ করুন" : "Close Request"}
            </Button>
          )}
        </div>
      </Card>

      {/* Lifecycle Tracker */}
      <Card>
        <h2 className="font-heading text-lg font-bold text-ink">
          {locale === "bn" ? "অনুরোধের ধাপসমূহ" : "Request Lifecycle"}
        </h2>
        <ol className="mt-4 grid gap-3 sm:grid-cols-5">
          {LIFECYCLE_STEPS.map((step, idx) => {
            const reached = currentStepIdx >= idx;
            return (
              <li
                key={step.key}
                className={`rounded-xl border px-3 py-3 text-xs font-semibold ${
                  reached
                    ? "border-moss bg-[#E6F2E8] text-[#1E4627]"
                    : "border-sand-soft bg-canvas text-ink-muted"
                }`}
              >
                <span className="block text-[11px] opacity-75">0{idx + 1}</span>
                <span className="mt-0.5 block">
                  {locale === "bn" ? step.bn : step.en}
                </span>
              </li>
            );
          })}
        </ol>
      </Card>

      {/* Incoming Support Offers */}
      <section aria-labelledby="request-offers-heading" className="flex flex-col gap-4">
        <h2 id="request-offers-heading" className="font-heading text-xl font-bold text-ink">
          {locale === "bn"
            ? `স্বেচ্ছাসেবক ও সংস্থার প্রস্তাব (${offers.length})`
            : `Support Offers (${offers.length})`}
        </h2>

        {offers.length === 0 ? (
          <Card className="border-dashed py-10 text-center text-sm text-ink-muted">
            {request.status === "pending_review"
              ? locale === "bn"
                ? "অ্যাডমিন অনুমোদনের পর যাচাইকৃত স্বেচ্ছাসেবক ও সংস্থা এখানে প্রস্তাব পাঠাতে পারবেন।"
                : "Verified volunteers and organizations can send offers once an Admin approves this request."
              : locale === "bn"
              ? "এখনো কোনো সহায়তা প্রস্তাব আসেনি।"
              : "No support offers received yet."}
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {offers.map((offer) => (
              <OfferCard key={offer.id} offer={offer} locale={locale} />
            ))}
          </div>
        )}
      </section>

      {/* Fulfillment Confirmation Dialog */}
      <Dialog
        open={fulfillOpen}
        onClose={() => setFulfillOpen(false)}
        title={
          locale === "bn"
            ? "সহায়তা সম্পন্ন নিশ্চিত করবেন?"
            : "Confirm Request Fulfillment?"
        }
        description={
          locale === "bn"
            ? "নিশ্চিত করলে অনুরোধটি 'সম্পন্ন' হিসেবে চিহ্নিত হবে এবং নিরাপত্তার স্বার্থে স্বেচ্ছাসেবকের সাথে সরাসরি যোগাযোগের তথ্য আবার গোপন হয়ে যাবে।"
            : "Confirming marks this request fulfilled and immediately revokes direct contact visibility."
        }
      >
        <div className="flex justify-end gap-2 pt-3">
          <Button
            variant="outline"
            onClick={() => setFulfillOpen(false)}
            disabled={busy}
          >
            {locale === "bn" ? "ফিরে যান" : "Cancel"}
          </Button>
          <Button
            variant="primary"
            onClick={handleConfirmFulfill}
            loading={busy}
          >
            {locale === "bn" ? "হ্যাঁ, সম্পন্ন হয়েছে" : "Yes, Mark Fulfilled"}
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
