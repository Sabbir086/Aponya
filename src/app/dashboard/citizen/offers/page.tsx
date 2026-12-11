import { getCitizenOffers } from "@/lib/data/citizen";
import { OfferCard } from "@/components/citizen/OfferCard";
import { Card } from "@/components/ui/Card";

export default async function CitizenOffersPage() {
  const { offers, locale } = await getCitizenOffers();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-ink">
          {locale === "bn" ? "স্বেচ্ছাসেবক ও সংস্থার প্রস্তাব" : "Volunteer & Organization Offers"}
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          {locale === "bn"
            ? "আপনার অনুরোধগুলোতে আসা সহায়তা প্রস্তাবগুলো পর্যালোচনা, গ্রহণ বা প্রত্যাখ্যান করুন।"
            : "Review, accept, or decline incoming support offers on your help requests."}
        </p>
      </div>

      {offers.length === 0 ? (
        <Card className="border-dashed py-12 text-center text-sm text-ink-muted">
          {locale === "bn"
            ? "এখনো কোনো সহায়তা প্রস্তাব পাওয়া যায়নি।"
            : "No volunteer or organization offers received yet."}
        </Card>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {offers.map((offer) => (
            <OfferCard
              key={offer.id}
              offer={offer}
              locale={locale}
              showRequestLink
            />
          ))}
        </div>
      )}
    </div>
  );
}
