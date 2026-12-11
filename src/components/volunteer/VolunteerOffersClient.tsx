"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LockKey, MapPin, Phone, ShieldCheck } from "@phosphor-icons/react";
import { getDictionary, type SupportedLocale } from "@/lib/i18n";
import type { VolunteerOfferRow } from "@/lib/data/volunteer";
import {
  cancelAcceptedOfferByVolunteerAction,
  startOfferDeliveryAction,
  withdrawOfferAction,
} from "@/app/actions/volunteer";
import { getOfferStatusMeta } from "@/components/citizen/StatusLabels";
import { DHAKA_OPERATIONAL_ZONES } from "@/lib/constants/zones";
import { FilterTabs } from "@/components/ui/FilterTabs";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { useToast } from "@/components/ui/Toast";

export function VolunteerOffersClient({
  offers,
  locale,
}: {
  offers: VolunteerOfferRow[];
  locale: SupportedLocale;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const dict = getDictionary(locale);
  const [tab, setTab] = React.useState("all");
  const [busyId, setBusyId] = React.useState<string | null>(null);

  const zoneMap = Object.fromEntries(
    DHAKA_OPERATIONAL_ZONES.map((z) => [z.id, z])
  );

  const filtered = React.useMemo(() => {
    if (tab === "all") return offers;
    if (tab === "closed") {
      return offers.filter((o) =>
        ["declined", "withdrawn", "cancelled"].includes(o.status)
      );
    }
    return offers.filter((o) => o.status === tab);
  }, [offers, tab]);

  async function runRpc(
    offerId: string,
    fn: () => Promise<{ ok: boolean; error?: string }>,
    msg: string
  ) {
    setBusyId(offerId);
    const res = await fn();
    setBusyId(null);
    if (!res.ok) {
      showToast(res.error ?? "Action failed", "error");
      return;
    }
    showToast(msg, "success");
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-ink">
          {locale === "bn" ? "আমার সহায়তা প্রস্তাবসমূহ" : "My Support Offers"}
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          {locale === "bn"
            ? "আপনার পাঠানো প্রস্তাবগুলোর অবস্থা, ডেলিভারি শুরু এবং নিরাপদ যোগাযোগ পরিচালনা করুন।"
            : "Manage pending offers, active deliveries, and unlocked citizen contacts."}
        </p>
      </div>

      <FilterTabs
        ariaLabel="Filter offers by status"
        activeId={tab}
        onChange={setTab}
        items={[
          { id: "all", label: locale === "bn" ? "সব" : "All", count: offers.length },
          {
            id: "pending",
            label: locale === "bn" ? "অপেক্ষমাণ" : "Pending",
            count: offers.filter((o) => o.status === "pending").length,
          },
          {
            id: "accepted",
            label: locale === "bn" ? "গৃহীত" : "Accepted",
            count: offers.filter((o) => o.status === "accepted").length,
          },
          {
            id: "in_progress",
            label: locale === "bn" ? "চলমান" : "In Progress",
            count: offers.filter((o) => o.status === "in_progress").length,
          },
          {
            id: "completed",
            label: locale === "bn" ? "সম্পন্ন" : "Completed",
            count: offers.filter((o) => o.status === "completed").length,
          },
          {
            id: "closed",
            label: locale === "bn" ? "বাতিল/প্রত্যাখ্যাত" : "Declined/Cancelled",
            count: offers.filter((o) =>
              ["declined", "withdrawn", "cancelled"].includes(o.status)
            ).length,
          },
        ]}
      />

      {filtered.length === 0 ? (
        <Card className="border-dashed py-12 text-center text-sm text-ink-muted">
          {locale === "bn"
            ? "এই বিভাগে কোনো প্রস্তাব নেই।"
            : "No offers found in this status."}
        </Card>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {filtered.map((offer) => {
            const st = getOfferStatusMeta(offer.status, locale);
            const z = offer.request ? zoneMap[offer.request.zone_id] : null;
            const showContact =
              (offer.status === "accepted" || offer.status === "in_progress") &&
              Boolean(offer.requester_contact);

            return (
              <Card key={offer.id} className="flex flex-col justify-between">
                <div>
                  <CardHeader>
                    <div>
                      <CardTitle>
                        <Link
                          href={`/dashboard/volunteer/requests/${offer.request_id}`}
                          className="hover:underline"
                        >
                          {offer.request?.title ?? "Help Request"}
                        </Link>
                      </CardTitle>
                      {offer.request && (
                        <p className="mt-0.5 text-xs text-ink-muted">
                          {dict.categories[offer.request.category]} •{" "}
                          {z
                            ? locale === "bn"
                              ? z.name_bn
                              : z.name_en
                            : offer.request.zone_id}{" "}
                          • {offer.request.requester_masked_name}
                        </p>
                      )}
                    </div>
                    <Badge tone={st.tone}>{st.label}</Badge>
                  </CardHeader>

                  <CardContent>{offer.message}</CardContent>

                  {showContact && offer.requester_contact ? (
                    <div className="mt-4 rounded-xl border border-[#B7D7BD] bg-[#E6F2E8] p-3.5 text-xs text-[#1E4627]">
                      <p className="flex items-center gap-1.5 font-bold">
                        <ShieldCheck size={15} weight="fill" aria-hidden="true" />
                        {locale === "bn"
                          ? "নাগরিকের যোগাযোগ উন্মুক্ত"
                          : "Citizen Contact Unlocked"}
                      </p>
                      <p className="mt-1.5 flex items-center gap-1.5 font-semibold">
                        <Phone size={14} weight="fill" aria-hidden="true" />
                        {offer.requester_contact.phone}
                      </p>
                      {offer.requester_contact.address_note && (
                        <p className="mt-1 flex items-center gap-1.5">
                          <MapPin size={14} weight="fill" aria-hidden="true" />
                          {offer.requester_contact.address_note}
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="mt-4 flex items-center gap-2 rounded-xl border border-sand-soft bg-canvas px-3 py-2 text-xs text-ink-muted">
                      <LockKey size={14} weight="fill" className="shrink-0 text-moss" aria-hidden="true" />
                      <span>
                        {offer.status === "completed" || offer.status === "cancelled"
                          ? locale === "bn"
                            ? "কাজ সম্পন্ন/বাতিল হওয়ায় যোগাযোগের তথ্য সুরক্ষিত।"
                            : "Contact access revoked after completion or cancellation."
                          : locale === "bn"
                          ? "নাগরিক গ্রহণ করলে যোগাযোগ নম্বর দেখা যাবে।"
                          : "Contact hidden until Citizen accepts."}
                      </span>
                    </div>
                  )}
                </div>

                {(offer.status === "pending" ||
                  offer.status === "accepted" ||
                  offer.status === "in_progress") && (
                  <CardFooter className="mt-4">
                    <Link
                      href={`/dashboard/volunteer/requests/${offer.request_id}`}
                      className="text-xs font-semibold text-moss hover:underline"
                    >
                      {locale === "bn" ? "বিস্তারিত" : "Details"}
                    </Link>

                    <div className="flex flex-wrap gap-2">
                      {offer.status === "pending" && (
                        <Button
                          size="sm"
                          variant="outline"
                          loading={busyId === offer.id}
                          onClick={() =>
                            runRpc(
                              offer.id,
                              () => withdrawOfferAction(offer.id),
                              locale === "bn" ? "প্রস্তাব প্রত্যাহার করা হয়েছে" : "Offer withdrawn"
                            )
                          }
                        >
                          {locale === "bn" ? "প্রত্যাহার" : "Withdraw"}
                        </Button>
                      )}
                      {offer.status === "accepted" && (
                        <>
                          <Button
                            size="sm"
                            variant="primary"
                            loading={busyId === offer.id}
                            onClick={() =>
                              runRpc(
                                offer.id,
                                () => startOfferDeliveryAction(offer.id),
                                locale === "bn"
                                  ? "সহায়তা শুরু হয়েছে!"
                                  : "Delivery started!"
                              )
                            }
                          >
                            {locale === "bn" ? "সহায়তা শুরু করুন" : "Start Delivery"}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            loading={busyId === offer.id}
                            onClick={() =>
                              runRpc(
                                offer.id,
                                () => cancelAcceptedOfferByVolunteerAction(offer.id),
                                locale === "bn" ? "বাতিল করা হয়েছে" : "Cancelled"
                              )
                            }
                          >
                            {locale === "bn" ? "বাতিল" : "Cancel"}
                          </Button>
                        </>
                      )}
                      {offer.status === "in_progress" && (
                        <Button
                          size="sm"
                          variant="outline"
                          loading={busyId === offer.id}
                          onClick={() =>
                            runRpc(
                              offer.id,
                              () => cancelAcceptedOfferByVolunteerAction(offer.id),
                              locale === "bn" ? "বাতিল করা হয়েছে" : "Cancelled"
                            )
                          }
                        >
                          {locale === "bn" ? "বাতিল" : "Cancel"}
                        </Button>
                      )}
                    </div>
                  </CardFooter>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
