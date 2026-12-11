import Link from "next/link";
import { getCitizenRequestDetail } from "@/lib/data/citizen";
import { RequestDetailClient } from "@/components/citizen/RequestDetailClient";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export default async function CitizenRequestDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { request, offers, locale } = await getCitizenRequestDetail(id);

  if (!request) {
    return (
      <Card className="mx-auto max-w-lg p-8 text-center">
        <h1 className="font-heading text-xl font-bold text-ink">
          {locale === "bn" ? "অনুরোধটি পাওয়া যায়নি" : "Request Not Found"}
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          {locale === "bn"
            ? "এই অনুরোধটি বিদ্যমান নেই অথবা আপনার দেখার অনুমতি নেই।"
            : "This request does not exist or belongs to another account."}
        </p>
        <Link href="/dashboard/citizen/requests" className="mt-5 inline-block">
          <Button variant="primary" size="sm">
            {locale === "bn" ? "আমার অনুরোধসমূহ" : "My Requests"}
          </Button>
        </Link>
      </Card>
    );
  }

  return (
    <RequestDetailClient request={request} offers={offers} locale={locale} />
  );
}
