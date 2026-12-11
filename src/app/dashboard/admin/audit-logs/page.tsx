import { getAdminAuditLogsData } from "@/lib/data/admin";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";

export default async function AdminAuditLogsPage() {
  const { logs, locale } = await getAdminAuditLogsData();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-ink">
          {locale === "bn" ? "অডিট লগ (Read-Only)" : "Platform Audit Logs"}
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          {locale === "bn"
            ? "মডারেশন, যাচাইকরণ এবং অঞ্চল পরিবর্তনের অপরিবর্তনীয় রেকর্ড।"
            : "Immutable read-only trail of Admin moderation and verification actions."}
        </p>
      </div>

      {logs.length === 0 ? (
        <Card className="border-dashed py-12 text-center text-sm text-ink-muted">
          {locale === "bn" ? "এখনো কোনো অডিট লগ নেই।" : "No audit logs recorded yet."}
        </Card>
      ) : (
        <div className="flex flex-col gap-3">
          {logs.map((log) => (
            <Card key={log.id} className="py-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Badge tone="moss">{log.action}</Badge>
                  <span className="text-xs font-semibold text-ink">
                    {log.actor_name}
                  </span>
                </div>
                <span className="text-xs text-ink-muted">
                  {new Date(log.created_at).toLocaleString(
                    locale === "bn" ? "bn-BD" : "en-US"
                  )}
                </span>
              </div>
              <p className="mt-2 text-xs text-ink-muted">
                Target: <strong>{log.target_type}</strong> ({log.target_id})
              </p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
