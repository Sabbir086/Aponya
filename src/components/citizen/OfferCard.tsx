"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LockKey, Phone, MapPin, ShieldCheck } from "@phosphor-icons/react";
import { getDictionary, type SupportedLocale } from "@/lib/i18n";
import type { CitizenOfferRow } from "@/lib/data/citizen";
import {
  acceptOfferAction,
  cancelAcceptedOfferAction,
  declineOfferAction,
} from "@/app/actions/citizen";
import { getOfferStatusMeta } from "@/components/citizen/StatusLabels";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/Card";
import { useToast } from "@/components/ui/Toast";

export function OfferCard({
  offer,
  locale,
  showRequestLink = false,
}: {
  offer: CitizenOfferRow;
  locale: SupportedLocale;
  showRequestLink?: boolean;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const dict = getDictionary(locale);
  const [busy, setBusy] = React.useState<string | null>(null);

  const st = getOfferStatusMeta(offer.status, locale);
  const isContactPermitted =
    (offer.status === "accepted" || offer.status === "in_progress") &&
    Boolean(offer.responder_contact);

  async function runAction(
    kind: "accept" | "decline" | "cancel",
    fn: () => Promise<{ ok: boolean; error?: string }>,
    successMsg: string
  ) {
    setBusy(kind);
    const res = await fn();
    setBusy(null);
    if (!res.ok) {
      showToast(res.error ?? "Action failed", "error");
      return;
    }
    showToast(successMsg, "success");
    router.refresh();
  }

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>
            {offer.responder?.display_name ?? "Verified Responder"}
          </CardTitle>
          <p className="mt-0.5 text-xs text-ink-muted">
            {offer.responder?.role
              ? dict.roles[offer.responder.role]
              : "Responder"}
            {offer.match_score !== null && ` • Match ${offer.match_score}%`}
          </p>
        </div>
        <Badge tone={st.tone}>{st.label}</Badge>
      </CardHeader>

      {showRequestLink && offer.request_title && (
        <div className="mb-3 rounded-xl bg-sand-soft/60 px-3 py-2 text-xs">
          <span className="text-ink-muted">
            {locale === "bn" ? "অনুরোধ:" : "Request:"}{" "}
          </span>
          <Link
            href={`/dashboard/citizen/requests/${offer.request_id}`}
            className="font-semibold text-moss hover:underline"
          >
            {offer.request_title}
          </Link>
        </div>
      )}

      <CardContent>{offer.message}</CardContent>

      {/* Contact Reveal Panel — strictly follows RLS */}
      {isContactPermitted && offer.responder_contact ? (
        <div className="mt-4 rounded-xl border border-[#B7D7BD] bg-[#E6F2E8] p-4 text-xs text-[#1E4627]">
          <p className="flex items-center gap-1.5 font-bold">
            <ShieldCheck size={16} weight="fill" aria-hidden="true" />
            {locale === "bn"
              ? "প্রস্তাব গৃহীত হয়েছে — যোগাযোগের তথ্য উন্মুক্ত"
              : "Offer Accepted — Contact Details Unlocked"}
          </p>
          <div className="mt-2 flex flex-col gap-1">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <Phone size={14} weight="fill" aria-hidden="true" />
              {offer.responder_contact.phone}
            </span>
            {offer.responder_contact.address_note && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin size={14} weight="fill" aria-hidden="true" />
                {offer.responder_contact.address_note}
              </span>
            )}
          </div>
        </div>
      ) : (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-sand-soft bg-canvas px-3.5 py-2.5 text-xs text-ink-muted">
          <LockKey size={15} weight="fill" className="shrink-0 text-moss" aria-hidden="true" />
          <span>
            {offer.status === "completed" || offer.status === "cancelled"
              ? locale === "bn"
                ? "কাজ সম্পন্ন বা বাতিল হওয়ায় সরাসরি যোগাযোগের তথ্য আবার সুরক্ষিত করা হয়েছে।"
                : "Direct contact access has been revoked after completion or cancellation."
              : locale === "bn"
              ? "প্রস্তাব গ্রহণ না করা পর্যন্ত যোগাযোগ নম্বর গোপন থাকবে।"
              : "Contact details remain private until you accept this offer."}
          </span>
        </div>
      )}

      {(offer.status === "pending" ||
        offer.status === "accepted" ||
        offer.status === "in_progress") && (
        <CardFooter className="mt-4">
          <span className="text-xs text-ink-muted">
            {new Date(offer.created_at).toLocaleDateString(
              locale === "bn" ? "bn-BD" : "en-US"
            )}
          </span>
          <div className="flex flex-wrap gap-2">
            {offer.status === "pending" && (
              <>
                <Button
                  size="sm"
                  variant="outline"
                  loading={busy === "decline"}
                  disabled={busy !== null}
                  onClick={() =>
                    runAction(
                      "decline",
                      () => declineOfferAction(offer.id),
                      locale === "bn" ? "প্রস্তাব প্রত্যাখ্যান করা হয়েছে" : "Offer declined"
                    )
                  }
                >
                  {locale === "bn" ? "প্রত্যাখ্যান" : "Decline"}
                </Button>
                <Button
                  size="sm"
                  variant="primary"
                  loading={busy === "accept"}
                  disabled={busy !== null}
                  onClick={() =>
                    runAction(
                      "accept",
                      () => acceptOfferAction(offer.id),
                      locale === "bn"
                        ? "প্রস্তাব গৃহীত হয়েছে! যোগাযোগের তথ্য উন্মুক্ত হয়েছে।"
                        : "Offer accepted! Contact details unlocked."
                    )
                  }
                >
                  {locale === "bn" ? "গ্রহণ করুন" : "Accept Offer"}
                </Button>
              </>
            )}

            {(offer.status === "accepted" || offer.status === "in_progress") && (
              <Button
                size="sm"
                variant="outline"
                loading={busy === "cancel"}
                disabled={busy !== null}
                onClick={() =>
                  runAction(
                    "cancel",
                    () => cancelAcceptedOfferAction(offer.id),
                    locale === "bn"
                      ? "প্রস্তাব বাতিল করা হয়েছে; অনুরোধটি পুনরায় উন্মুক্ত।"
                      : "Offer cancelled; request reopened for offers."
                  )
                }
              >
                {locale === "bn" ? "ম্যাচ বাতিল করুন" : "Cancel Match"}
              </Button>
            )}
          </div>
        </CardFooter>
      )}
    </Card>
  );
}
