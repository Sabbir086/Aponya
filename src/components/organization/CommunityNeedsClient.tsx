"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { HandCoins, MapPin, PlusCircle } from "@phosphor-icons/react";
import { getDictionary, type SupportedLocale } from "@/lib/i18n";
import type { CommunityNeedRow } from "@/lib/data/organization";
import { createCommunityPledgeAction } from "@/app/actions/organization";
import { DHAKA_OPERATIONAL_ZONES } from "@/lib/constants/zones";
import { HELP_CATEGORIES } from "@/lib/validators/auth";
import { URGENCY_LEVELS } from "@/lib/validators/citizen";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { Dialog } from "@/components/ui/Dialog";
import { FormField, Select, Textarea } from "@/components/ui/FormControls";
import { useToast } from "@/components/ui/Toast";

export function CommunityNeedsClient({
  needs,
  activePrograms,
  pledgedNeedIds,
  userId,
  locale,
}: {
  needs: CommunityNeedRow[];
  activePrograms: Array<{ id: string; title: string; status: string }>;
  pledgedNeedIds: string[];
  userId: string;
  locale: SupportedLocale;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const dict = getDictionary(locale);

  const [category, setCategory] = React.useState("all");
  const [zoneId, setZoneId] = React.useState("all");
  const [urgency, setUrgency] = React.useState("all");

  const [pledgeTarget, setPledgeTarget] = React.useState<CommunityNeedRow | null>(null);
  const [programId, setProgramId] = React.useState("");
  const [pledgeNote, setPledgeNote] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  const zoneMap = Object.fromEntries(
    DHAKA_OPERATIONAL_ZONES.map((z) => [z.id, z])
  );

  const filtered = React.useMemo(() => {
    return needs.filter((n) => {
      if (category !== "all" && n.category !== category) return false;
      if (zoneId !== "all" && n.zone_id !== zoneId) return false;
      if (urgency !== "all" && n.urgency !== urgency) return false;
      return true;
    });
  }, [needs, category, zoneId, urgency]);

  async function handleSubmitPledge(e: React.FormEvent) {
    e.preventDefault();
    if (!pledgeTarget) return;
    setBusy(true);
    const res = await createCommunityPledgeAction({
      need_id: pledgeTarget.id,
      aid_program_id: programId,
      pledge_note: pledgeNote,
    });
    setBusy(false);

    if (!res.ok) {
      showToast(res.error ?? "Unable to submit pledge", "error");
      return;
    }

    showToast(
      locale === "bn" ? "অঙ্গীকার সফলভাবে নথিভুক্ত হয়েছে!" : "Pledge recorded!",
      "success"
    );
    setPledgeTarget(null);
    setPledgeNote("");
    setProgramId("");
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-heading text-2xl font-bold text-ink">
            {locale === "bn" ? "কমিউনিটি প্রয়োজন প্রতিবেদন" : "Community Needs"}
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            {locale === "bn"
              ? "এলাকাভিত্তিক প্রকাশিত প্রয়োজনগুলো দেখুন এবং সহায়তার অঙ্গীকার করুন।"
              : "Browse published neighborhood needs, report new community needs, and pledge support."}
          </p>
        </div>
        <Link href="/dashboard/organization/needs/new">
          <Button variant="primary">
            <PlusCircle size={18} weight="fill" aria-hidden="true" />
            <span>{locale === "bn" ? "নতুন প্রতিবেদন" : "Report Need"}</span>
          </Button>
        </Link>
      </div>

      <Card className="grid gap-3 sm:grid-cols-3">
        <Select
          aria-label="Filter by category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="all">{locale === "bn" ? "সব বিভাগ" : "All Categories"}</option>
          {HELP_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {dict.categories[c]}
            </option>
          ))}
        </Select>

        <Select
          aria-label="Filter by zone"
          value={zoneId}
          onChange={(e) => setZoneId(e.target.value)}
        >
          <option value="all">{locale === "bn" ? "সব ঢাকা অঞ্চল" : "All Zones"}</option>
          {DHAKA_OPERATIONAL_ZONES.map((z, idx) => (
            <option key={z.id} value={z.id}>
              {idx + 1}. {locale === "bn" ? z.name_bn : z.name_en}
            </option>
          ))}
        </Select>

        <Select
          aria-label="Filter by urgency"
          value={urgency}
          onChange={(e) => setUrgency(e.target.value)}
        >
          <option value="all">{locale === "bn" ? "সব জরুরি অবস্থা" : "All Urgency"}</option>
          {URGENCY_LEVELS.map((u) => (
            <option key={u} value={u}>
              {dict.urgency[u]}
            </option>
          ))}
        </Select>
      </Card>

      {filtered.length === 0 ? (
        <Card className="border-dashed py-12 text-center text-sm text-ink-muted">
          {locale === "bn"
            ? "কোনো কমিউনিটি প্রয়োজন প্রতিবেদন পাওয়া যায়নি।"
            : "No community need reports found."}
        </Card>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {filtered.map((need) => {
            const z = zoneMap[need.zone_id];
            const isMine = need.reporter_id === userId;
            const hasPledged = pledgedNeedIds.includes(need.id);

            return (
              <Card key={need.id} className="flex flex-col justify-between">
                <div>
                  <CardHeader>
                    <div className="flex flex-wrap gap-1.5">
                      <Badge tone="moss">{dict.categories[need.category]}</Badge>
                      <Badge tone={need.urgency === "critical" ? "critical" : "warning"}>
                        {dict.urgency[need.urgency]}
                      </Badge>
                    </div>
                    <Badge tone={need.status === "published" ? "success" : "warning"}>
                      {need.status}
                    </Badge>
                  </CardHeader>
                  <CardTitle>{need.title}</CardTitle>
                  <CardContent className="mt-2">{need.description}</CardContent>
                  <p className="mt-2 text-xs text-ink-muted">
                    <MapPin size={13} weight="fill" className="mr-1 inline" aria-hidden="true" />
                    {z ? (locale === "bn" ? z.name_bn : z.name_en) : need.zone_id} •{" "}
                    {need.locality_landmark}
                    {need.affected_households
                      ? ` • ${need.affected_households} ${locale === "bn" ? "পরিবার" : "households"}`
                      : ""}
                  </p>
                  {isMine && need.status === "rejected" && need.moderation_note && (
                    <p className="mt-2 text-xs font-medium text-[#991B1B]">
                      {need.moderation_note}
                    </p>
                  )}
                </div>

                <CardFooter className="mt-4">
                  <span className="text-xs text-ink-muted">
                    {isMine ? (locale === "bn" ? "আপনার প্রতিবেদন" : "Your report") : ""}
                  </span>
                  {need.status === "published" && (
                    <Button
                      size="sm"
                      variant={hasPledged ? "outline" : "primary"}
                      onClick={() => setPledgeTarget(need)}
                    >
                      <HandCoins size={15} weight="fill" aria-hidden="true" />
                      <span>
                        {hasPledged
                          ? locale === "bn"
                            ? "অঙ্গীকারকৃত"
                            : "Pledge Again"
                          : locale === "bn"
                          ? "সহায়তার অঙ্গীকার"
                          : "Pledge Support"}
                      </span>
                    </Button>
                  )}
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog
        open={Boolean(pledgeTarget)}
        onClose={() => setPledgeTarget(null)}
        title={locale === "bn" ? "কমিউনিটি প্রয়োজনে অঙ্গীকার" : "Pledge Community Support"}
        description={pledgeTarget?.title}
      >
        <form onSubmit={handleSubmitPledge} className="flex flex-col gap-4">
          {activePrograms.length > 0 && (
            <FormField
              id="pledge-prog"
              label={locale === "bn" ? "সংযুক্ত কর্মসূচি (ঐচ্ছিক)" : "Link Aid Program (Optional)"}
            >
              <Select
                id="pledge-prog"
                value={programId}
                onChange={(e) => setProgramId(e.target.value)}
              >
                <option value="">
                  {locale === "bn" ? "কোনোটি নয়" : "None"}
                </option>
                {activePrograms.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </Select>
            </FormField>
          )}

          <FormField
            id="pledge-note"
            label={locale === "bn" ? "অঙ্গীকারের বিবরণ" : "Pledge Details"}
            required
          >
            <Textarea
              id="pledge-note"
              rows={3}
              value={pledgeNote}
              onChange={(e) => setPledgeNote(e.target.value)}
              required
            />
          </FormField>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setPledgeTarget(null)}>
              {locale === "bn" ? "বাতিল" : "Cancel"}
            </Button>
            <Button type="submit" variant="primary" loading={busy}>
              {locale === "bn" ? "অঙ্গীকার জমা দিন" : "Submit Pledge"}
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
