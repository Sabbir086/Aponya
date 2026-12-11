import Link from "next/link";
import { PlusCircle } from "@phosphor-icons/react/dist/ssr";
import { getDictionary } from "@/lib/i18n";
import { getOrgProgramsData } from "@/lib/data/organization";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";

export default async function OrganizationProgramsPage() {
  const { programs, locale } = await getOrgProgramsData();
  const dict = getDictionary(locale);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-heading text-2xl font-bold text-ink">
            {locale === "bn" ? "সহায়তা কর্মসূচিসমূহ" : "Manage Aid Programs"}
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            {locale === "bn"
              ? "আপনার সংস্থার পরিচালিত সহায়তা কর্মসূচি এবং সুবিধাভোগী সক্ষমতা।"
              : "Structured aid initiatives owned by your organization with atomic capacity tracking."}
          </p>
        </div>
        <Link href="/dashboard/organization/programs/new">
          <Button variant="primary">
            <PlusCircle size={18} weight="fill" aria-hidden="true" />
            <span>{locale === "bn" ? "নতুন কর্মসূচি" : "Create Program"}</span>
          </Button>
        </Link>
      </div>

      {programs.length === 0 ? (
        <Card className="border-dashed py-12 text-center text-sm text-ink-muted">
          {locale === "bn"
            ? "এখনো কোনো সহায়তা কর্মসূচি তৈরি করা হয়নি।"
            : "No Aid Programs created yet."}
        </Card>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {programs.map((prog) => {
            const pct = Math.min(
              100,
              Math.round((prog.capacity_used / prog.capacity_total) * 100)
            );
            return (
              <Card key={prog.id} interactive className="flex flex-col justify-between">
                <div>
                  <CardHeader>
                    <Badge tone="moss">{dict.categories[prog.category]}</Badge>
                    <Badge
                      tone={
                        prog.status === "active"
                          ? "success"
                          : prog.status === "suspended"
                          ? "critical"
                          : "neutral"
                      }
                    >
                      {prog.status}
                    </Badge>
                  </CardHeader>
                  <CardTitle>{prog.title}</CardTitle>
                  <CardContent className="mt-2 line-clamp-2">
                    {prog.description}
                  </CardContent>

                  <div className="mt-4">
                    <div className="flex justify-between text-xs font-semibold text-ink">
                      <span>
                        {locale === "bn" ? "সক্ষমতা ব্যবহৃত" : "Capacity Used"}
                      </span>
                      <span className="tabular-nums">
                        {prog.capacity_used} / {prog.capacity_total} ({pct}%)
                      </span>
                    </div>
                    <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-sand-soft">
                      <div
                        className="h-full rounded-full bg-sage transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>

                <CardFooter className="mt-5">
                  <span className="text-xs text-ink-muted">
                    {prog.schedule_text}
                  </span>
                  <Link href={`/dashboard/organization/programs/${prog.id}`}>
                    <Button size="sm" variant="primary">
                      {locale === "bn" ? "বিস্তারিত" : "Manage"}
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
