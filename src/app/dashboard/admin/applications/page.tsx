import { getAdminApplicationsData } from "@/lib/data/admin";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";

export default async function AdminApplicationsPage() {
  const { applications, locale } = await getAdminApplicationsData();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-ink">
          {locale === "bn" ? "আবেদন পর্যবেক্ষণ" : "Application Monitoring"}
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          {locale === "bn"
            ? "সংস্থার সহায়তা কর্মসূচিতে নাগরিকদের আবেদনের সামগ্রিক চিত্র।"
            : "Read-only monitoring of Aid Program applications across the platform."}
        </p>
      </div>

      {applications.length === 0 ? (
        <Card className="border-dashed py-12 text-center text-sm text-ink-muted">
          {locale === "bn" ? "কোনো আবেদন নেই।" : "No program applications yet."}
        </Card>
      ) : (
        <div className="grid gap-3">
          {applications.map((app) => (
            <Card key={app.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
              <div>
                <p className="font-heading text-sm font-bold text-ink">
                  {app.applicant_name} ({app.requested_beneficiaries}{" "}
                  {locale === "bn" ? "জন" : "beneficiaries"})
                </p>
                <p className="text-xs text-ink-muted">{app.program_title}</p>
              </div>
              <Badge
                tone={
                  app.status === "approved"
                    ? "success"
                    : app.status === "pending"
                    ? "warning"
                    : "neutral"
                }
              >
                {app.status}
              </Badge>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
