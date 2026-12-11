import Link from "next/link";
import { getOrgProgramDetail } from "@/lib/data/organization";
import { ProgramDetailClient } from "@/components/organization/ProgramDetailClient";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export default async function OrganizationProgramDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { program, applications, locale } = await getOrgProgramDetail(id);

  if (!program) {
    return (
      <Card className="mx-auto max-w-lg p-8 text-center">
        <h1 className="font-heading text-xl font-bold text-ink">
          {locale === "bn" ? "কর্মসূচিটি পাওয়া যায়নি" : "Program Not Found"}
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          {locale === "bn"
            ? "এই কর্মসূচিটি বিদ্যমান নেই অথবা আপনার সংস্থার অধীনে নয়।"
            : "This Aid Program does not exist or belongs to another organization."}
        </p>
        <Link href="/dashboard/organization/programs" className="mt-5 inline-block">
          <Button variant="primary" size="sm">
            {locale === "bn" ? "কর্মসূচি তালিকা" : "Manage Programs"}
          </Button>
        </Link>
      </Card>
    );
  }

  return (
    <ProgramDetailClient
      program={program}
      applications={applications}
      locale={locale}
    />
  );
}
