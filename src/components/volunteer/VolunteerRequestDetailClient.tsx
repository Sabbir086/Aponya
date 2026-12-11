"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  LockKey,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkle,
  Users,
} from "@phosphor-icons/react";
import { getDictionary, type SupportedLocale } from "@/lib/i18n";
import type { VolunteerOfferRow } from "@/lib/data/volunteer";
import type { MatchResult } from "@/lib/matching/engine";
import {
  cancelAcceptedOfferByVolunteerAction,
  startOfferDeliveryAction,
  submitSupportOfferAction,
  withdrawOfferAction,
} from "@/app/actions/volunteer";
import { DHAKA_OPERATIONAL_ZONES } from "@/lib/constants/zones";
import { getOfferStatusMeta, getRequestStatusMeta } from "@/components/citizen/StatusLabels";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { FormField, Textarea } from "@/components/ui/FormControls";
import { useToast } from "@/components/ui/Toast";
import type { HelpCategory, RequestStatus, UrgencyLevel } from "@/types/database";

export function VolunteerRequestDetailClient({
  request,
  offer,
  locale,
}: {
  request: {
    id: string;
    title: string;
    description: string;
    category: HelpCategory;
    zone_id: string;
    urgency: UrgencyLevel;
    beneficiary_count: number;
    status: RequestStatus;
    requester_masked_name: string;
    match: MatchResult;
  };
  offer: VolunteerOfferRow | null;
  locale: SupportedLocale;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const dict = getDictionary(locale);

  const [message, setMessage] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [msgError, setMsgError] = React.useState<string | null>(null);

  const zone = DHAKA_OPERATIONAL_ZONES.find((z) => z.id === request.zone_id);
  const reqStatus = getRequestStatusMeta(request.status, locale);
  const reasons =
    locale === "bn" ? request.match.reasonsBn : request.match.reasonsEn;

  const canSubmitOffer =
    request.status === "approved" &&
    (!offer ||
      ["declined", "withdrawn", "cancelled"].includes(offer.status));

  async function handleSubmitOffer(e: React.FormEvent) {
    e.preventDefault();
    setMsgError(null);
    if (message.trim().length < 5) {
      setMsgError(
        locale === "bn"
          ? "কমপক্ষে ৫ অক্ষরের একটি বার্তা লিখুন"
          : "Please enter an offer message of at least 5 characters."
      );
      return;
    }

    setBusy(true);
    const res = await submitSupportOfferAction({
      request_id: request.id,
      message,
      match_score: request.match.score,
    });
    setBusy(false);

    if (!res.ok) {
      showToast(res.error ?? "Unable to submit offer", "error");
      return;
    }

    showToast(
      locale === "bn"
        ? "আপনার সহায়তা প্রস্তাব সফলভাবে পাঠানো হয়েছে!"
        : "Support offer submitted!",
      "success"
    );
    setMessage("");
    router.refresh();
  }

  async function handleOfferRpc(
    fn: () => Promise<{ ok: boolean; error?: string }>,
    successMsg: string
  ) {
    setBusy(true);
    const res = await fn();
    setBusy(false);
    if (!res.ok) {
      showToast(res.error ?? "Action failed", "error");
      return;
    }
    showToast(successMsg, "success");
    router.refresh();
  }

  const showContact =
    offer &&
    (offer.status === "accepted" || offer.status === "in_progress") &&
    Boolean(offer.requester_contact);

  return (
    <div className="flex flex-col gap-6">
      <Link
        href="/dashboard/volunteer/requests"
        className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-moss hover:underline"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        <span>{locale === "bn" ? "অনুরোধ তালিকায় ফিরুন" : "Back to Discover"}</span>
      </Link>

      <Card className="p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            <Badge tone="moss">{dict.categories[request.category]}</Badge>
            <Badge tone={request.urgency === "critical" ? "critical" : "warning"}>
              {dict.urgency[request.urgency]}
            </Badge>
            {request.match.eligible && (
              <Badge tone="sage" icon={<Sparkle size={12} weight="fill" />}>
                Match {request.match.score}%
              </Badge>
            )}
          </div>
          <Badge tone={reqStatus.tone}>{reqStatus.label}</Badge>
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
            {request.requester_masked_name} • {request.beneficiary_count}{" "}
            {locale === "bn" ? "জন উপকৃত" : "beneficiaries"}
          </span>
        </div>

        {reasons.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-ink-muted">
              {locale === "bn" ? "ম্যাচিং কারণ:" : "Why suggested:"}
            </span>
            {reasons.map((r) => (
              <span
                key={r}
                className="rounded-lg bg-sand-soft px-2.5 py-1 text-xs font-semibold text-ink"
              >
                {r}
              </span>
            ))}
          </div>
        )}
      </Card>

      {/* Contact Privacy Panel */}
      {showContact && offer?.requester_contact ? (
        <Card className="border-[#B7D7BD] bg-[#E6F2E8] text-[#1E4627]">
          <p className="flex items-center gap-2 text-sm font-bold">
            <ShieldCheck size={18} weight="fill" aria-hidden="true" />
            {locale === "bn"
              ? "নাগরিক আপনার প্রস্তাব গ্রহণ করেছেন — যোগাযোগের তথ্য উন্মুক্ত"
              : "Citizen Accepted Your Offer — Contact Details Unlocked"}
          </p>
          <div className="mt-3 flex flex-col gap-1.5 text-sm">
            <span className="inline-flex items-center gap-2 font-semibold">
              <Phone size={15} weight="fill" aria-hidden="true" />
              {offer.requester_contact.phone}
            </span>
            {offer.requester_contact.address_note && (
              <span className="inline-flex items-center gap-2">
                <MapPin size={15} weight="fill" aria-hidden="true" />
                {offer.requester_contact.address_note}
              </span>
            )}
          </div>
        </Card>
      ) : (
        <div className="flex items-center gap-2.5 rounded-2xl border border-sand bg-surface px-4 py-3 text-xs text-ink-muted">
          <LockKey size={16} weight="fill" className="shrink-0 text-moss" aria-hidden="true" />
          <span>
            {locale === "bn"
              ? "নাগরিকের ব্যক্তিগত ফোন নম্বর ও ঠিকানা প্রস্তাব গৃহীত না হওয়া পর্যন্ত (এবং সহায়তা সম্পন্ন হওয়ার পর) গোপন থাকে।"
              : "Citizen phone number and exact address stay hidden until your offer is accepted, and are revoked after completion."}
          </span>
        </div>
      )}

      {/* Existing Offer Status & Delivery Controls */}
      {offer && !canSubmitOffer && (
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-heading text-lg font-bold text-ink">
              {locale === "bn" ? "আপনার প্রস্তাবের অবস্থা" : "Your Support Offer"}
            </h2>
            <Badge tone={getOfferStatusMeta(offer.status, locale).tone}>
              {getOfferStatusMeta(offer.status, locale).label}
            </Badge>
          </div>
          <p className="mt-2 text-sm text-ink-muted">{offer.message}</p>

          <div className="mt-5 flex flex-wrap gap-3">
            {offer.status === "pending" && (
              <Button
                variant="outline"
                size="sm"
                loading={busy}
                onClick={() =>
                  handleOfferRpc(
                    () => withdrawOfferAction(offer.id),
                    locale === "bn" ? "প্রস্তাব প্রত্যাহার করা হয়েছে" : "Offer withdrawn"
                  )
                }
              >
                {locale === "bn" ? "প্রস্তাব প্রত্যাহার করুন" : "Withdraw Offer"}
              </Button>
            )}
            {offer.status === "accepted" && (
              <>
                <Button
                  variant="primary"
                  size="sm"
                  loading={busy}
                  onClick={() =>
                    handleOfferRpc(
                      () => startOfferDeliveryAction(offer.id),
                      locale === "bn"
                        ? "সহায়তা কার্যক্রম শুরু হয়েছে!"
                        : "Delivery marked in progress!"
                    )
                  }
                >
                  {locale === "bn" ? "সহায়তা শুরু করুন" : "Start Delivery"}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  loading={busy}
                  onClick={() =>
                    handleOfferRpc(
                      () => cancelAcceptedOfferByVolunteerAction(offer.id),
                      locale === "bn"
                        ? "ম্যাচ বাতিল করা হয়েছে"
                        : "Accepted offer cancelled"
                    )
                  }
                >
                  {locale === "bn" ? "বাতিল করুন" : "Cancel Match"}
                </Button>
              </>
            )}
            {offer.status === "in_progress" && (
              <Button
                variant="outline"
                size="sm"
                loading={busy}
                onClick={() =>
                  handleOfferRpc(
                    () => cancelAcceptedOfferByVolunteerAction(offer.id),
                    locale === "bn"
                      ? "ম্যাচ বাতিল করা হয়েছে"
                      : "Delivery cancelled"
                  )
                }
              >
                {locale === "bn" ? "বাতিল করুন" : "Cancel Delivery"}
              </Button>
            )}
          </div>
        </Card>
      )}

      {/* Submit Offer Form */}
      {canSubmitOffer && (
        <Card className="p-6">
          <h2 className="font-heading text-lg font-bold text-ink">
            {locale === "bn" ? "সহায়তার প্রস্তাব পাঠান" : "Submit a Support Offer"}
          </h2>
          <p className="mt-1 text-xs text-ink-muted">
            {locale === "bn"
              ? "আপনি কীভাবে এবং কখন সহায়তা পৌঁছে দিতে পারবেন তা সংক্ষেপে লিখুন।"
              : "Describe how and when you can assist. Your contact details will only unlock if the Citizen accepts."}
          </p>

          <form onSubmit={handleSubmitOffer} noValidate className="mt-4 flex flex-col gap-4">
            <FormField
              id="offer-msg"
              label={locale === "bn" ? "প্রস্তাবের বিবরণ" : "Offer Message"}
              error={msgError ?? undefined}
              required
            >
              <Textarea
                id="offer-msg"
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                hasError={Boolean(msgError)}
                placeholder={
                  locale === "bn"
                    ? "যেমন: আমি আজ বিকেল ৫টার মধ্যে খাদ্য সামগ্রী পৌঁছে দিতে পারব।"
                    : "e.g., I can deliver the food rations today by 5 PM."
                }
                required
              />
            </FormField>
            <div className="flex justify-end">
              <Button type="submit" variant="primary" loading={busy}>
                {locale === "bn" ? "প্রস্তাব পাঠান" : "Submit Offer"}
              </Button>
            </div>
          </form>
        </Card>
      )}
    </div>
  );
}
