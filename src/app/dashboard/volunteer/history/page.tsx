import { CalendarBlank, CheckCircle, MapPin } from "@phosphor-icons/react/dist/ssr";
import { getDictionary } from "@/lib/i18n";
import { getVolunteerOffersData } from "@/lib/data/volunteer";
import { DHAKA_OPERATIONAL_ZONES } from "@/lib/constants/zones";
import { AnimatedStat } from "@/components/ui/MotionPrimitives";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";

export default async function VolunteerHistoryPage() {
  const { offers, locale } = await getVolunteerOffersData();
  const dict = getDictionary(locale);
  const completed = offers.filter((o) => o.status === "completed");
  const totalBeneficiaries = completed.reduce(
    (sum, o) => sum + (o.request?.beneficiary_count ?? 0),
    0
  );
  const zoneMap = Object.fromEntries(
    DHAKA_OPERATIONAL_ZONES.map((z) => [z.id, z])
  );

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-ink">
          {locale === "bn" ? "সম্পন্ন সহায়তার ইতিহাস" : "Completed Assistance History"}
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          {locale === "bn"
            ? "আপনার মাধ্যমে সম্পন্ন হওয়া সহায়তা কার্যক্রমের প্রকৃত বিবরণ।"
            : "Verified record of completed assistance coordinated through your offers."}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:max-w-md">
        <AnimatedStat
          value={completed.length}
          label={locale === "bn" ? "সম্পন্ন সহায়তা" : "Completed Tasks"}
        />
        <AnimatedStat
          value={totalBeneficiaries}
          label={locale === "bn" ? "উপকৃত মানুষ" : "People Assisted"}
        />
      </div>

      {completed.length === 0 ? (
        <Card className="border-dashed py-12 text-center text-sm text-ink-muted">
          {locale === "bn"
            ? "এখনো কোনো সহায়তা কার্যক্রম সম্পন্ন হয়নি।"
            : "No completed assistance records yet."}
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {completed.map((item) => {
            const z = item.request ? zoneMap[item.request.zone_id] : null;
            return (
              <Card key={item.id}>
                <CardHeader>
                  <Badge tone="success" icon={<CheckCircle size={13} weight="fill" />}>
                    {locale === "bn" ? "সম্পন্ন" : "Completed"}
                  </Badge>
                  {item.request && (
                    <Badge tone="sage">
                      {dict.categories[item.request.category]}
                    </Badge>
                  )}
                </CardHeader>
                <CardTitle>{item.request?.title ?? "Completed Request"}</CardTitle>
                <CardContent className="mt-2">{item.message}</CardContent>
                <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-sand-soft pt-3 text-xs text-ink-muted">
                  {z && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin size={13} weight="fill" aria-hidden="true" />
                      {locale === "bn" ? z.name_bn : z.name_en}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1">
                    <CalendarBlank size={13} aria-hidden="true" />
                    {new Date(item.created_at).toLocaleDateString(
                      locale === "bn" ? "bn-BD" : "en-US"
                    )}
                  </span>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
