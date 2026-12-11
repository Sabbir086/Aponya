"use client";

import * as React from "react";
import {
  BowlFood,
  FirstAidKit,
  BookOpen,
  ShieldCheck,
} from "@phosphor-icons/react";
import { getDictionary, type SupportedLocale } from "@/lib/i18n";
import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from "@/components/ui/Card";
import {
  FormField,
  Input,
  Textarea,
  Select,
} from "@/components/ui/FormControls";
import { FilterTabs } from "@/components/ui/FilterTabs";
import { Dialog } from "@/components/ui/Dialog";
import { ToastProvider, useToast } from "@/components/ui/Toast";
import { RequestCardSkeleton } from "@/components/ui/Skeleton";
import { DhakaZoneMap } from "@/components/ui/DhakaZoneMap";
import {
  ScrollReveal,
  AnimatedStat,
  HeroAmbientVisual,
} from "@/components/ui/MotionPrimitives";

function DesignSystemShowcase() {
  const [locale, setLocale] = React.useState<SupportedLocale>("bn");
  const [activeTab, setActiveTab] = React.useState("all");
  const [selectedZone, setSelectedZone] = React.useState<string>("zone_01");
  const [modalOpen, setModalOpen] = React.useState(false);
  const { showToast } = useToast();
  const dict = getDictionary(locale);

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <Navbar
        activePath="/"
        locale={locale}
        onLocaleChange={(next) => setLocale(next)}
      />

      <main className="mx-auto flex max-w-6xl flex-col gap-12 px-4 py-10 sm:px-6">
        <section className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-sand bg-surface p-6 sm:flex-row sm:items-center sm:p-8">
          <div className="max-w-xl">
            <Badge tone="sage" icon={<ShieldCheck size={14} weight="fill" />}>
              Phase 2 — Design Foundation
            </Badge>
            <h1 className="mt-3 text-3xl font-bold text-ink">
              {dict.brand.name} — Design System
            </h1>
            <p className="mt-2 text-sm text-ink-muted">{dict.brand.tagline}</p>
          </div>
          <HeroAmbientVisual />
        </section>

        <section aria-labelledby="buttons-heading" className="flex flex-col gap-4">
          <h2 id="buttons-heading" className="text-xl font-bold">
            1. Buttons & Badges
          </h2>
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="primary">Primary Action</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="destructive">Destructive</Button>
            <Button variant="primary" onClick={() => setModalOpen(true)}>
              Open Modal
            </Button>
            <Button
              variant="secondary"
              onClick={() =>
                showToast("সহায়তা অনুরোধ সফলভাবে সংরক্ষিত হয়েছে", "success")
              }
            >
              Show Toast
            </Button>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Badge tone="moss" icon={<BowlFood size={14} weight="fill" />}>
              {dict.categories.food_support}
            </Badge>
            <Badge tone="sage" icon={<FirstAidKit size={14} weight="fill" />}>
              {dict.categories.medical_assistance}
            </Badge>
            <Badge tone="neutral" icon={<BookOpen size={14} weight="fill" />}>
              {dict.categories.education}
            </Badge>
            <Badge tone="success">Verified</Badge>
            <Badge tone="warning">Pending Review</Badge>
            <Badge tone="critical">{dict.urgency.critical}</Badge>
          </div>
        </section>

        <section aria-labelledby="tabs-cards-heading" className="flex flex-col gap-4">
          <h2 id="tabs-cards-heading" className="text-xl font-bold">
            2. Filter Tabs, Interactive Cards & Skeletons
          </h2>
          <FilterTabs
            ariaLabel="Concept filter"
            activeId={activeTab}
            onChange={setActiveTab}
            items={[
              { id: "all", label: "সবগুলো", count: 12 },
              { id: "requests", label: dict.concepts.individual_request, count: 6 },
              { id: "needs", label: dict.concepts.community_need, count: 3 },
              { id: "programs", label: dict.concepts.aid_program, count: 3 },
            ]}
          />
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            <ScrollReveal delayMs={0}>
              <Card interactive>
                <CardHeader>
                  <Badge tone="moss" icon={<BowlFood size={14} weight="fill" />}>
                    {dict.categories.food_support}
                  </Badge>
                  <Badge tone="warning">{dict.urgency.high}</Badge>
                </CardHeader>
                <CardTitle>উত্তরায় ৪ সদস্যের পরিবারের জরুরি খাদ্য সহায়তা</CardTitle>
                <CardContent className="mt-2">
                  জোন ১ • নাগরিক: রাহিম আ. (যোগাযোগ সুরক্ষিত)
                </CardContent>
                <CardFooter>
                  <span className="text-xs font-medium text-ink-muted">
                    ৪ জন উপকৃত
                  </span>
                  <Button size="sm" variant="primary">
                    বিস্তারিত দেখুন
                  </Button>
                </CardFooter>
              </Card>
            </ScrollReveal>
            <ScrollReveal delayMs={60}>
              <RequestCardSkeleton />
            </ScrollReveal>
            <ScrollReveal delayMs={120}>
              <div className="grid gap-3">
                <AnimatedStat value={8} label="সক্রিয় ঢাকা কর্মাঞ্চল" />
                <AnimatedStat value={124} suffix="+" label="সমন্বিত সহায়তা" />
              </div>
            </ScrollReveal>
          </div>
        </section>

        <section aria-labelledby="zones-heading" className="flex flex-col gap-4">
          <h2 id="zones-heading" className="text-xl font-bold">
            3. Interactive Dhaka 8 Operational Zones
          </h2>
          <DhakaZoneMap
            locale={locale}
            selectedZoneId={selectedZone}
            onSelectZone={setSelectedZone}
          />
        </section>

        <section aria-labelledby="forms-heading" className="flex flex-col gap-4">
          <h2 id="forms-heading" className="text-xl font-bold">
            4. Accessible Form Controls
          </h2>
          <Card className="grid gap-4 sm:grid-cols-2">
            <FormField
              id="demo-title"
              label="অনুরোধের শিরোনাম"
              hint="সংক্ষেপে আপনার প্রয়োজন লিখুন"
              required
            >
              <Input id="demo-title" placeholder="যেমন: জরুরি খাদ্য ও ওষুধ সহায়তা" />
            </FormField>
            <FormField
              id="demo-zone"
              label="অপারেশনাল জোন"
              error="অনুগ্রহ করে একটি অঞ্চল নির্বাচন করুন"
              required
            >
              <Select id="demo-zone" hasError defaultValue="">
                <option value="" disabled>
                  অঞ্চল বেছে নিন
                </option>
                <option value="zone_01">১. উত্তরা ও বিমানবন্দর</option>
              </Select>
            </FormField>
            <div className="sm:col-span-2">
              <FormField id="demo-desc" label="বিস্তারিত বিবরণ">
                <Textarea
                  id="demo-desc"
                  placeholder="দয়া করে এখানে ফোন নম্বর বা বাসার ঠিকানা লিখবেন না।"
                />
              </FormField>
            </div>
          </Card>
        </section>
      </main>

      <Dialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="নিরাপদ যোগাযোগ নীতি"
        description="নাগরিক সহায়তা প্রস্তাব গ্রহণ না করা পর্যন্ত ব্যক্তিগত ফোন ও ঠিকানা গোপন থাকে।"
      >
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" onClick={() => setModalOpen(false)}>
            বন্ধ করুন
          </Button>
          <Button variant="primary" onClick={() => setModalOpen(false)}>
            বুঝেছি
          </Button>
        </div>
      </Dialog>
    </div>
  );
}

export default function DesignSystemPage() {
  return (
    <ToastProvider>
      <DesignSystemShowcase />
    </ToastProvider>
  );
}
