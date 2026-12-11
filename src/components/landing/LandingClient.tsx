"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  BowlFood,
  Buildings,
  CheckCircle,
  FirstAidKit,
  HandHeart,
  Heartbeat,
  LockKey,
  MapPin,
  Package,
  ShieldCheck,
  TShirt,
  UsersThree,
  WarningCircle,
} from "@phosphor-icons/react";
import { getDictionary, type SupportedLocale } from "@/lib/i18n";
import type { LandingDataResult } from "@/lib/data/landing";
import type { HelpCategory } from "@/types/database";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import {
  DHAKA_OPERATIONAL_ZONES,
  DhakaZoneMap,
} from "@/components/ui/DhakaZoneMap";
import {
  AnimatedStat,
  ScrollReveal,
} from "@/components/ui/MotionPrimitives";

const CATEGORY_META: Array<{
  id: HelpCategory;
  icon: React.ReactNode;
}> = [
    { id: "food_support", icon: <BowlFood size={22} weight="duotone" /> },
    { id: "education", icon: <BookOpen size={22} weight="duotone" /> },
    { id: "clothing", icon: <TShirt size={22} weight="duotone" /> },
    { id: "medical_assistance", icon: <FirstAidKit size={22} weight="duotone" /> },
    { id: "emergency_essentials", icon: <Package size={22} weight="duotone" /> },
    { id: "other", icon: <Heartbeat size={22} weight="duotone" /> },
  ];

export function LandingClient({
  data,
  hasHeroImage,
}: {
  data: LandingDataResult;
  hasHeroImage: boolean;
}) {
  const [locale, setLocale] = React.useState<SupportedLocale>("bn");
  const [selectedCategory, setSelectedCategory] = React.useState<
    HelpCategory | "all"
  >("all");
  const [selectedZone, setSelectedZone] = React.useState<string | null>(null);
  const dict = getDictionary(locale);

  const filteredRequests = React.useMemo(() => {
    return data.requests.filter((req) => {
      if (selectedCategory !== "all" && req.category !== selectedCategory) {
        return false;
      }
      if (selectedZone && req.zone_id !== selectedZone) {
        return false;
      }
      return true;
    });
  }, [data.requests, selectedCategory, selectedZone]);

  const zoneMap = React.useMemo(
    () =>
      Object.fromEntries(
        DHAKA_OPERATIONAL_ZONES.map((z) => [z.id, z])
      ),
    []
  );

  const steps =
    locale === "bn"
      ? [
        {
          num: "০১",
          title: "অনুরোধ বা প্রতিবেদন জমা",
          desc: "নাগরিকরা ব্যক্তিগত সহায়তা অনুরোধ বা এলাকার কমিউনিটি প্রয়োজন প্রতিবেদন জমা দেন। ব্যক্তিগত যোগাযোগ গোপন থাকে।",
        },
        {
          num: "০২",
          title: "অ্যাডমিন যাচাই ও অনুমোদন",
          desc: "প্রকাশের আগে প্রতিটি অনুরোধ অ্যাডমিন দ্বারা যাচাই ও অনুমোদিত হয়, যাতে প্রকৃত প্রয়োজনগুলো অগ্রাধিকার পায়।",
        },
        {
          num: "০৩",
          title: "যাচাইকৃত স্বেচ্ছাসেবক ও সংস্থা",
          desc: "কেবল অ্যাডমিন-যাচাইকৃত স্বেচ্ছাসেবক ও সংস্থাই সহায়তার প্রস্তাব দিতে বা কর্মসূচি প্রকাশ করতে পারেন।",
        },
        {
          num: "০৪",
          title: "সম্মতি ও নিরাপদ যোগাযোগ",
          desc: "নাগরিক প্রস্তাব গ্রহণ করলে কেবল তখনই দুজনের যোগাযোগের তথ্য উন্মুক্ত হয় এবং সহায়তা সম্পন্ন হয়।",
        },
      ]
      : [
        {
          num: "01",
          title: "Submit Request or Report",
          desc: "Citizens submit Individual Help Requests or Community Need Reports while keeping personal contacts private.",
        },
        {
          num: "02",
          title: "Admin Moderation",
          desc: "Every request is reviewed and approved by an Admin before public publication to ensure authenticity.",
        },
        {
          num: "03",
          title: "Verified Responders Match",
          desc: "Only manually verified Volunteers and Organizations can submit support offers or publish Aid Programs.",
        },
        {
          num: "04",
          title: "Accept & Coordinate Safely",
          desc: "Contact details unlock only after the Citizen accepts a support offer, and revoke once fulfilled.",
        },
      ];

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <Navbar activePath="/" locale={locale} onLocaleChange={setLocale} />

      <main>
        {/* 2. Cinematic Editorial Hero */}
        <section className="relative overflow-hidden bg-gradient-to-b from-[#F7EBD3]/45 via-canvas to-canvas">
          <div className="mx-auto flex max-w-7xl flex-col justify-center px-4 py-8 sm:px-6 md:py-12 lg:min-h-[calc(100svh-4.5rem)] lg:py-10">
            <div className="grid items-center gap-8 md:gap-10 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12 xl:gap-14">
              <div className="flex flex-col items-start">
                <Badge tone="sage" icon={<ShieldCheck size={14} weight="fill" />}>
                  {locale === "bn"
                    ? "ঢাকার মানুষের জন্য একটি কমিউনিটি সহায়তা প্ল্যাটফর্ম"
                    : "A Community Support Platform for Dhaka"}
                </Badge>

                <h1 className="mt-5 font-heading text-3xl font-bold leading-[1.18] tracking-tight text-ink sm:text-5xl sm:leading-[1.16] lg:text-[3.25rem]">
                  {locale === "bn"
                    ? "মানুষের প্রয়োজনে, সমাজের সম্মিলিত হাত"
                    : "Connecting Dhaka communities for dignified, coordinated aid"}
                </h1>

                <p className="mt-4 max-w-xl text-base leading-relaxed text-ink-muted sm:text-lg">
                  {locale === "bn"
                    ? "আপন্যা নাগরিক, স্বেচ্ছাসেবক, এনজিও, সরকারি ও কমিউনিটি সংস্থাকে এক প্ল্যাটফর্মে যুক্ত করে—যাতে সহায়তা পৌঁছায় সঠিক সময়ে, পূর্ণ গোপনীয়তা ও মর্যাদার সাথে।"
                    : "APONYA connects citizens, verified volunteers, NGOs, government bodies, and community groups to coordinate local aid transparently while protecting personal privacy."}
                </p>

                <div className="mt-7 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
                  <Link href="/register?role=citizen" prefetch={false}>
                    <Button variant="primary" size="lg" className="w-full sm:w-auto">
                      <span>
                        {locale === "bn" ? "সহায়তা চান" : "Request Support"}
                      </span>
                      <ArrowRight size={18} aria-hidden="true" />
                    </Button>
                  </Link>
                  <Link href="/register?role=volunteer" prefetch={false}>
                    <Button variant="outline" size="lg" className="w-full sm:w-auto">
                      {locale === "bn"
                        ? "স্বেচ্ছাসেবক হিসেবে যুক্ত হন"
                        : "Join as Volunteer"}
                    </Button>
                  </Link>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-ink-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle size={15} weight="fill" className="text-moss" aria-hidden="true" />
                    {locale === "bn" ? "১০০% বিনামূল্যে" : "100% Free Civic Platform"}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <LockKey size={15} weight="fill" className="text-moss" aria-hidden="true" />
                    {locale === "bn"
                      ? "প্রস্তাব গ্রহণের আগে নম্বর গোপন"
                      : "Contact Hidden Until Accepted"}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin size={15} weight="fill" className="text-moss" aria-hidden="true" />
                    {locale === "bn" ? "ঢাকার ৮ অঞ্চল জুড়ে" : "Across 8 Dhaka Zones"}
                  </span>
                </div>
              </div>

              <div className="aponya-hero-float relative overflow-hidden rounded-3xl border border-sand bg-surface p-3 shadow-(--shadow-card)">
                {hasHeroImage ? (
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-sand-soft">
                    <Image
                      src="/images/hero-community.webp"
                      alt={
                        locale === "bn"
                          ? "ঢাকার কমিউনিটি সদস্য ও স্বেচ্ছাসেবকদের পারস্পরিক সহায়তা"
                          : "Dhaka community members and volunteers coordinating support"
                      }
                      width={1152}
                      height={864}
                      priority
                      sizes="(max-width: 1024px) 100vw, 45vw"
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex aspect-[4/3] items-center justify-center rounded-2xl bg-sand-soft p-8 text-center">
                    <HandHeart size={64} weight="duotone" className="text-moss" aria-hidden="true" />
                  </div>
                )}
                <div className="mt-3 flex items-center justify-between px-2 pb-1 text-xs text-ink-muted">
                  <span>
                    {locale === "bn"
                      ? "স্বচ্ছ ম্যাচিং • অ্যাডমিন অনুমোদিত অনুরোধ"
                      : "Transparent Matching • Admin-Approved Requests"}
                  </span>
                  <Link
                    href="/explore"
                    prefetch={false}
                    className="font-semibold text-moss hover:underline"
                  >
                    {dict.nav.explore} →
                  </Link>
                </div>
              </div>
            </div>

            {/* Grounded Editorial Pillar Strip (subtle border-t, not a loud white box) */}
            <div className="mt-8 grid gap-4 border-t border-sand pt-6 sm:grid-cols-3 lg:mt-10">
                <div className="flex items-center gap-3.5 sm:pr-4">
                  <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-sand bg-sage-soft/45 text-moss">
                    <HandHeart size={22} weight="duotone" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-heading text-sm font-bold text-ink">
                      {locale === "bn" ? "ব্যক্তিগত সহায়তা অনুরোধ" : "Individual Help Requests"}
                    </p>
                    <p className="text-xs text-ink-muted">
                      {locale === "bn"
                        ? "অ্যাডমিন যাচাইয়ের পর প্রকাশিত হয়"
                        : "Published after Admin review"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3.5 sm:px-4">
                  <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-sand bg-sage-soft/45 text-moss">
                    <MapPin size={22} weight="duotone" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-heading text-sm font-bold text-ink">
                      {locale === "bn" ? "কমিউনিটি প্রয়োজন প্রতিবেদন" : "Community Need Reports"}
                    </p>
                    <p className="text-xs text-ink-muted">
                      {locale === "bn"
                        ? "এলাকার যৌথ প্রয়োজন সহজে জানান"
                        : "Report local collective needs"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3.5 sm:pl-4">
                  <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-sand bg-sage-soft/45 text-moss">
                    <Buildings size={22} weight="duotone" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-heading text-sm font-bold text-ink">
                      {locale === "bn" ? "সংস্থার সহায়তা কর্মসূচি" : "Organization Aid Programs"}
                    </p>
                    <p className="text-xs text-ink-muted">
                      {locale === "bn"
                        ? "এনজিও, সরকারি ও স্থানীয় উদ্যোগ"
                        : "Verified NGOs, govt & community"}
                    </p>
                  </div>
                </div>
            </div>
          </div>
        </section>

        {/* 3. How Aponya Works + Three Concepts */}
        <section className="border-y border-sand bg-surface py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="max-w-2xl">
              <h2 className="font-heading text-2xl font-bold text-ink sm:text-3xl">
                {locale === "bn" ? "আপন্যা কীভাবে কাজ করে" : "How APONYA Works"}
              </h2>
              <p className="mt-2 text-sm text-ink-muted sm:text-base">
                {locale === "bn"
                  ? "ব্যক্তিগত সহায়তা অনুরোধ, কমিউনিটি প্রয়োজন প্রতিবেদন এবং সংস্থার সহায়তা কর্মসূচি—তিনটি পৃথক ধারায় স্বচ্ছ সমন্বয়।"
                  : "Structured coordination across Individual Help Requests, Community Need Reports, and Organization Aid Programs."}
              </p>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map((step, i) => (
                <ScrollReveal key={step.num} delayMs={i * 60}>
                  <Card className="h-full bg-canvas">
                    <span className="font-heading text-2xl font-bold text-moss">
                      {step.num}
                    </span>
                    <CardTitle className="mt-2">{step.title}</CardTitle>
                    <CardContent className="mt-2">{step.desc}</CardContent>
                  </Card>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        {/* 4. Six Help Categories */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-heading text-2xl font-bold text-ink sm:text-3xl">
                {locale === "bn" ? "সহায়তার ৬টি বিভাগ" : "Six Help Categories"}
              </h2>
              <p className="mt-2 text-sm text-ink-muted">
                {locale === "bn"
                  ? "যেকোনো বিভাগ নির্বাচন করে নিচের অনুমোদিত অনুরোধগুলো ফিল্টার করুন।"
                  : "Select a category to filter approved public requests below."}
              </p>
            </div>
            {selectedCategory !== "all" && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedCategory("all")}
              >
                {locale === "bn" ? "সব বিভাগ দেখুন" : "Show All Categories"}
              </Button>
            )}
          </div>

          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {CATEGORY_META.map((cat) => {
              const isSelected = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() =>
                    setSelectedCategory(isSelected ? "all" : cat.id)
                  }
                  aria-pressed={isSelected}
                  className={`group aponya-card-interactive flex min-h-[112px] cursor-pointer flex-col items-start justify-between rounded-2xl border p-4 text-left ${isSelected
                    ? "border-moss bg-moss text-canvas"
                    : "border-sand bg-surface text-ink"
                    }`}
                >
                  <span
                    className={`aponya-icon-box inline-flex h-10 w-10 items-center justify-center rounded-xl ${isSelected
                      ? "bg-canvas/15 text-canvas"
                      : "bg-sand-soft text-moss"
                      }`}
                    aria-hidden="true"
                  >
                    {cat.icon}
                  </span>
                  <span className="mt-3 font-heading text-sm font-semibold leading-snug">
                    {dict.categories[cat.id]}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* 5. Approved Community Help Requests (Live Supabase) */}
        <section
          id="approved-requests"
          className="border-y border-sand bg-surface py-16"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <h2 className="font-heading text-2xl font-bold text-ink sm:text-3xl">
                  {locale === "bn"
                    ? "অনুমোদিত সহায়তা অনুরোধসমূহ"
                    : "Approved Help Requests"}
                </h2>
                <p className="mt-2 text-sm text-ink-muted">
                  {locale === "bn"
                    ? "অ্যাডমিন কর্তৃক যাচাইকৃত ও প্রকাশিত সাম্প্রতিক অনুরোধসমূহ (ব্যক্তিগত যোগাযোগ সুরক্ষিত)।"
                    : "Admin-moderated public requests with masked personal contact details."}
                </p>
              </div>
              <Link href="/explore" prefetch={false}>
                <Button variant="outline" size="sm">
                  {locale === "bn" ? "সব অনুরোধ দেখুন" : "View Full Directory"}
                </Button>
              </Link>
            </div>

            {data.hasError ? (
              <div className="mt-8 flex items-center gap-3 rounded-2xl border border-sand bg-canvas p-6 text-sm text-ink-muted">
                <WarningCircle size={22} className="shrink-0 text-moss" aria-hidden="true" />
                <p>
                  {locale === "bn"
                    ? "এই মুহূর্তে অনুরোধগুলো লোড করা যাচ্ছে না। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।"
                    : "Unable to load public requests right now. Please try again shortly."}
                </p>
              </div>
            ) : filteredRequests.length === 0 ? (
              <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-dashed border-sand bg-canvas px-6 py-12 text-center">
                <HandHeart size={40} weight="duotone" className="text-moss" aria-hidden="true" />
                <h3 className="mt-3 font-heading text-lg font-bold text-ink">
                  {locale === "bn"
                    ? "এই ফিল্টারে কোনো অনুমোদিত অনুরোধ নেই"
                    : "No approved requests match this filter"}
                </h3>
                <p className="mt-1.5 max-w-md text-sm text-ink-muted">
                  {locale === "bn"
                    ? "নতুন অনুরোধ জমা হলে অ্যাডমিন অনুমোদনের পর এখানে প্রকাশিত হবে। আপনি চাইলে ফিল্টার রিসেট করতে পারেন অথবা নতুন অনুরোধ জমা দিতে পারেন।"
                    : "New requests appear here after Admin approval. You can reset filters or submit a new request."}
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-3">
                  {(selectedCategory !== "all" || selectedZone) && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSelectedCategory("all");
                        setSelectedZone(null);
                      }}
                    >
                      {locale === "bn" ? "ফিল্টার রিসেট করুন" : "Reset Filters"}
                    </Button>
                  )}
                  <Link href="/register?role=citizen" prefetch={false}>
                    <Button variant="primary" size="sm">
                      {locale === "bn" ? "সহায়তা অনুরোধ করুন" : "Submit Request"}
                    </Button>
                  </Link>
                </div>
              </div>
            ) : (
              <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {filteredRequests.map((req, i) => {
                  const zone = zoneMap[req.zone_id];
                  const urgencyTone =
                    req.urgency === "critical"
                      ? "critical"
                      : req.urgency === "high"
                        ? "warning"
                        : "sage";
                  return (
                    <ScrollReveal key={req.id} delayMs={i * 60}>
                      <Card interactive className="flex h-full flex-col justify-between">
                        <div>
                          <CardHeader>
                            <Badge tone="moss">
                              {dict.categories[req.category]}
                            </Badge>
                            <Badge tone={urgencyTone}>
                              {dict.urgency[req.urgency]}
                            </Badge>
                          </CardHeader>
                          <CardTitle>{req.title}</CardTitle>
                          <CardContent className="mt-2 line-clamp-3">
                            {req.description}
                          </CardContent>
                        </div>
                        <CardFooter className="mt-5">
                          <div className="flex flex-col text-xs text-ink-muted">
                            <span className="inline-flex items-center gap-1 font-semibold text-ink">
                              <MapPin size={13} weight="fill" aria-hidden="true" />
                              {zone
                                ? locale === "bn"
                                  ? zone.name_bn
                                  : zone.name_en
                                : req.zone_id}
                            </span>
                            <span>
                              {req.requester_masked_name} • {req.beneficiary_count}{" "}
                              {locale === "bn" ? "জন উপকৃত" : "beneficiaries"}
                            </span>
                          </div>
                          <Link href={`/explore?request=${req.id}`}>
                            <Button size="sm" variant="primary">
                              {locale === "bn" ? "বিস্তারিত" : "Details"}
                            </Button>
                          </Link>
                        </CardFooter>
                      </Card>
                    </ScrollReveal>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* 6. Interactive Eight-Zone Dhaka Explorer */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <Badge tone="sage" icon={<MapPin size={14} weight="fill" />}>
                {locale === "bn" ? "ঢাকার ৮ অঞ্চল" : "8 Operational Zones"}
              </Badge>
              <h2 className="mt-3 font-heading text-2xl font-bold text-ink sm:text-3xl">
                {locale === "bn"
                  ? "আপনার অঞ্চল, আপনার মানুষ"
                  : "Your Zone, Your Community"}
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-ink-muted">
                {locale === "bn"
                  ? "ঢাকা শহরের ৮টি অভ্যন্তরীণ আপন্যা কর্মাঞ্চলে স্থানীয় প্রয়োজন ও সহায়তা কার্যক্রম খুঁজুন (এগুলো DNCC/DSCC-এর সরকারি সীমানা নয়)।"
                  : "Explore local needs and initiatives across Dhaka's 8 internal Aponya operational zones (not official DNCC/DSCC boundaries)."}
              </p>
            </div>
            <Link href="/zones" prefetch={false}>
              <Button variant="primary" size="sm">
                <span>
                  {locale === "bn" ? "অঞ্চলগুলো দেখুন" : "Explore Zones"}
                </span>
                <ArrowRight size={16} aria-hidden="true" />
              </Button>
            </Link>
          </div>

          <DhakaZoneMap
            locale={locale}
            selectedZoneId={selectedZone}
            onSelectZone={(z) =>
              setSelectedZone((prev) => (prev === z ? null : z))
            }
          />
        </section>

        {/* 7. Volunteer & Organization Recruitment */}
        <section className="border-y border-sand bg-surface py-16">
          <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 lg:grid-cols-2">
            <Card className="flex flex-col justify-between bg-canvas p-6 sm:p-8">
              <div>
                <Badge tone="sage" icon={<UsersThree size={14} weight="fill" />}>
                  {dict.roles.volunteer}
                </Badge>
                <h2 className="mt-4 font-heading text-2xl font-bold text-ink">
                  {locale === "bn"
                    ? "স্বেচ্ছাসেবক হিসেবে মানুষের পাশে দাঁড়ান"
                    : "Stand with neighbors as a verified Volunteer"}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  {locale === "bn"
                    ? "আপনার পছন্দের ঢাকা অঞ্চল ও দক্ষতা অনুযায়ী অ্যাডমিন-যাচাইকৃত অনুরোধে সহায়তা প্রস্তাব পাঠান।"
                    : "Get matched deterministically with approved requests in your preferred Dhaka zones and categories."}
                </p>
              </div>
              <div className="mt-6">
                <Link href="/register?role=volunteer" prefetch={false}>
                  <Button variant="primary">
                    {locale === "bn"
                      ? "স্বেচ্ছাসেবক নিবন্ধন"
                      : "Register as Volunteer"}
                  </Button>
                </Link>
              </div>
            </Card>

            <Card className="flex flex-col justify-between bg-canvas p-6 sm:p-8">
              <div>
                <Badge tone="moss" icon={<Buildings size={14} weight="fill" />}>
                  {dict.roles.organization}
                </Badge>
                <h2 className="mt-4 font-heading text-2xl font-bold text-ink">
                  {locale === "bn"
                    ? "সরকারি, এনজিও ও কমিউনিটি সংস্থার সহায়তা কর্মসূচি"
                    : "Coordinate Aid Programs for Gov, NGO & Community Groups"}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  {locale === "bn"
                    ? "যাচাইকৃত সংস্থাগুলো নির্ধারিত সক্ষমতা ও সময়সূচিসহ সহায়তা কর্মসূচি প্রকাশ করতে এবং কমিউনিটি প্রয়োজন গ্রহণ করতে পারেন।"
                    : "Verified organizations can publish structured Aid Programs with capacity tracking and adopt Community Need Reports."}
                </p>
              </div>
              <div className="mt-6">
                <Link href="/register?role=organization" prefetch={false}>
                  <Button variant="secondary">
                    {locale === "bn"
                      ? "সংস্থা নিবন্ধন করুন"
                      : "Register Organization"}
                  </Button>
                </Link>
              </div>
            </Card>
          </div>
        </section>

        {/* 8. Community Impact Statistics (Live DB Counts Only) */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <h2 className="text-center font-heading text-2xl font-bold text-ink sm:text-3xl">
            {locale === "bn" ? "সরাসরি প্ল্যাটফর্ম পরিসংখ্যান" : "Live Platform Overview"}
          </h2>
          <p className="mt-2 text-center text-sm text-ink-muted">
            {locale === "bn"
              ? "ডেটাবেস থেকে প্রাপ্ত প্রকৃত ও যাচাইকৃত তথ্য"
              : "Real-time counts directly from verified database records"}
          </p>
          <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
            <AnimatedStat
              value={data.stats.activeZonesCount}
              label={locale === "bn" ? "সক্রিয় ঢাকা কর্মাঞ্চল" : "Active Dhaka Zones"}
            />
            <AnimatedStat
              value={data.stats.approvedRequestsCount}
              label={locale === "bn" ? "চলমান অনুমোদিত অনুরোধ" : "Active Approved Requests"}
            />
            <AnimatedStat
              value={data.stats.fulfilledRequestsCount}
              label={locale === "bn" ? "সম্পন্ন সহায়তা" : "Fulfilled Requests"}
            />
            <AnimatedStat
              value={data.stats.activeProgramsCount}
              label={locale === "bn" ? "সক্রিয় সংস্থার কর্মসূচি" : "Active Aid Programs"}
            />
          </div>
        </section>

        {/* 9. Trust & Safety Section */}
        <section className="border-y border-sand bg-surface py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <h2 className="font-heading text-2xl font-bold text-ink sm:text-3xl">
              {locale === "bn" ? "নিরাপত্তা ও আস্থার অঙ্গীকার" : "Trust, Moderation & Privacy"}
            </h2>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <Card className="bg-canvas">
                <ShieldCheck size={28} weight="duotone" className="text-moss" aria-hidden="true" />
                <CardTitle className="mt-3">
                  {locale === "bn" ? "অ্যাডমিন অনুমোদন বাধ্যতামূলক" : "Admin Moderation Gate"}
                </CardTitle>
                <CardContent className="mt-2">
                  {locale === "bn"
                    ? "প্রতিটি ব্যক্তিগত অনুরোধ ও কমিউনিটি প্রতিবেদন অ্যাডমিন যাচাইয়ের পরই প্রকাশিত হয়।"
                    : "No Help Request or Community Need Report becomes public without Admin review and approval."}
                </CardContent>
              </Card>
              <Card className="bg-canvas">
                <UsersThree size={28} weight="duotone" className="text-moss" aria-hidden="true" />
                <CardTitle className="mt-3">
                  {locale === "bn" ? "যাচাইকৃত স্বেচ্ছাসেবক ও সংস্থা" : "Verified Responders"}
                </CardTitle>
                <CardContent className="mt-2">
                  {locale === "bn"
                    ? "অ্যাডমিন ম্যানুয়ালি যাচাই করার পরেই স্বেচ্ছাসেবক ও সংস্থা সহায়তায় অংশ নিতে পারেন।"
                    : "Volunteers and Organizations undergo manual Admin verification before assisting."}
                </CardContent>
              </Card>
              <Card className="bg-canvas">
                <LockKey size={28} weight="duotone" className="text-moss" aria-hidden="true" />
                <CardTitle className="mt-3">
                  {locale === "bn" ? "যোগাযোগের তথ্যের গোপনীয়তা" : "Privacy-First Contact Reveal"}
                </CardTitle>
                <CardContent className="mt-2">
                  {locale === "bn"
                    ? "সহায়তাপ্রার্থী প্রস্তাব গ্রহণ না করা পর্যন্ত ফোন নম্বর গোপন থাকে এবং কাজ শেষে আবার সুরক্ষিত হয়।"
                    : "Phone numbers stay hidden at the database RLS layer until an offer is accepted, and revoke on completion."}
                </CardContent>
              </Card>
              <Card className="bg-canvas">
                <CheckCircle size={28} weight="duotone" className="text-moss" aria-hidden="true" />
                <CardTitle className="mt-3">
                  {locale === "bn" ? "স্বচ্ছ ও নির্ধারিত ম্যাচিং" : "Transparent Workflows"}
                </CardTitle>
                <CardContent className="mt-2">
                  {locale === "bn"
                    ? "কোনো পেইড এআই ছাড়াই বিভাগ, অঞ্চল, জরুরি অবস্থা ও সক্ষমতা অনুযায়ী স্বচ্ছ ম্যাচিং।"
                    : "Explainable rule-based matching by category, zone proximity, urgency, and capacity—zero black-box AI."}
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* 10. Final CTA */}
        <section className="mx-auto max-w-5xl px-4 py-16 text-center sm:px-6">
          <div className="rounded-3xl border border-sand bg-sand-soft/70 px-6 py-12 sm:px-12">
            <h2 className="font-heading text-2xl font-bold text-ink sm:text-3xl">
              {locale === "bn"
                ? "আপনার এলাকার সহায়তা নেটওয়ার্কে আজই যুক্ত হোন"
                : "Join your local Dhaka support network today"}
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-ink-muted sm:text-base">
              {locale === "bn"
                ? "সহায়তা চাইতে বা স্বেচ্ছাসেবক ও সংস্থা হিসেবে অবদান রাখতে বিনামূল্যে নিবন্ধন করুন।"
                : "Register free as a Citizen, Volunteer, or Organization to coordinate meaningful local support."}
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link href="/register" prefetch={false}>
                <Button variant="primary" size="lg">
                  {dict.nav.register}
                </Button>
              </Link>
              <Link href="/explore" prefetch={false}>
                <Button variant="outline" size="lg">
                  {dict.nav.explore}
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* 11. Footer */}
      <Footer locale={locale} />
    </div>
  );
}
