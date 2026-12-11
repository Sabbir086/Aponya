import { getDictionary } from "@/lib/i18n";
import { getOrgPledgesData } from "@/lib/data/organization";
import { DHAKA_OPERATIONAL_ZONES } from "@/lib/constants/zones";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";

export default async function OrganizationPledgesPage() {
  const { pledges, locale } = await getOrgPledgesData();
  const dict = getDictionary(locale);
  const zoneMap = Object.fromEntries(
    DHAKA_OPERATIONAL_ZONES.map((z) => [z.id, z])
  );

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-ink">
          {locale === "bn" ? "অঙ্গীকার ও অবদানসমূহ" : "Pledges & Contributions"}
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          {locale === "bn"
            ? "কমিউনিটি প্রয়োজনের বিপরীতে আপনার সংস্থার নথিভুক্ত অঙ্গীকারসমূহ।"
            : "Community Need pledges recorded by your organization."}
        </p>
      </div>

      {pledges.length === 0 ? (
        <Card className="border-dashed py-12 text-center text-sm text-ink-muted">
          {locale === "bn"
            ? "এখনো কোনো অঙ্গীকার নথিভুক্ত হয়নি।"
            : "No pledges recorded yet."}
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {pledges.map((p) => {
            const z = p.need ? zoneMap[p.need.zone_id] : null;
            return (
              <Card key={p.id}>
                <CardHeader>
                  <CardTitle>{p.need?.title ?? "Community Need"}</CardTitle>
                  <Badge tone="sage">{p.status}</Badge>
                </CardHeader>
                <CardContent>{p.pledge_note}</CardContent>
                <div className="mt-3 flex flex-wrap gap-2 border-t border-sand-soft pt-3 text-xs text-ink-muted">
                  {p.need && <span>{dict.categories[p.need.category]}</span>}
                  {z && <span>• {locale === "bn" ? z.name_bn : z.name_en}</span>}
                  {p.program && <span>• Program: {p.program.title}</span>}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
