"use client";

import Header from "@/components/landing/Header";
import Footer from "@/components/landing/Footer";
import Link from "next/link";
import { useLang } from "@/lib/i18n/langContext";
import { homeTranslations } from "@/lib/i18n/landing/home_translation";
import { useAuth } from "@/lib/auth/AuthProvider";

const instanceName = process.env.NEXT_PUBLIC_INSTANCE_NAME || "";
const instanceTagline = process.env.NEXT_PUBLIC_INSTANCE_TAGLINE || "";
const repoUrl =
  process.env.NEXT_PUBLIC_REPO_URL ||
  "https://github.com/farmse988/alpsdatafarm-community";

export default function Page() {
  const { lang } = useLang();
  const { user, loading } = useAuth();

  const t =
    homeTranslations[lang as keyof typeof homeTranslations] ??
    homeTranslations.en;

  const name = instanceName || t.titleFallback;
  const tagline = instanceTagline || t.taglineFallback;

  return (
    <main className="min-h-screen bg-black text-white">
      <Header />

      {/* HERO */}
      <section className="relative mx-auto flex max-w-3xl flex-col items-center px-6 py-24 text-center">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(34,197,94,0.08),transparent_55%)] pointer-events-none" />

        <p className="relative text-xs uppercase tracking-[0.25em] text-green-400/80">
          {t.badge}
        </p>

        <h1 className="relative mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
          {name}
        </h1>

        <p className="relative mt-4 max-w-xl text-neutral-400">{tagline}</p>

        <p className="relative mt-3 max-w-lg text-sm text-neutral-500">
          {t.description}
        </p>

        <div className="relative mt-10 flex flex-wrap items-center justify-center gap-3">
          {loading ? null : user ? (
            <>
              <Link
                href="/dashboard"
                className="rounded-xl bg-green-400 px-6 py-3 text-sm font-semibold text-black transition hover:bg-green-300"
              >
                {t.openPlatform}
              </Link>
              <Link
                href="/docs"
                className="rounded-xl border border-neutral-800 bg-neutral-900/70 px-6 py-3 text-sm text-neutral-300 transition hover:border-green-500/30 hover:text-white"
              >
                {t.documentation}
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-xl bg-green-400 px-6 py-3 text-sm font-semibold text-black transition hover:bg-green-300"
              >
                {t.signIn}
              </Link>
              <Link
                href="/docs"
                className="rounded-xl border border-neutral-800 bg-neutral-900/70 px-6 py-3 text-sm text-neutral-300 transition hover:border-green-500/30 hover:text-white"
              >
                {t.documentation}
              </Link>
            </>
          )}
        </div>
      </section>

      {/* TRUST / KEY FACTS */}
      <section className="border-y border-neutral-900 bg-neutral-950/60">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-center gap-x-10 gap-y-3 px-6 py-6 text-sm text-neutral-500">
          {t.trustFacts.map((item) => (
            <span key={item} className="text-neutral-400">
              {item}
            </span>
          ))}
        </div>
      </section>

      {/* PLATFORM CAPABILITIES */}
      <section className="mx-auto max-w-5xl px-6 py-24">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            {t.capabilitiesTitle}
          </h2>
          <p className="mt-3 text-sm text-neutral-500">
            {t.capabilitiesSubtitle}
          </p>
        </div>

        <div className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-neutral-900 bg-neutral-900 sm:grid-cols-2">
          {t.capabilities.map((card) => (
            <div key={card.title} className="bg-black p-8">
              <h3 className="text-base font-medium text-white">
                {card.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-neutral-500">
                {card.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* FIELD TO DATA FLOW */}
      <section className="border-t border-neutral-900 bg-neutral-950/60">
        <div className="mx-auto max-w-4xl px-6 py-24">
          <h2 className="text-center text-2xl font-semibold tracking-tight sm:text-3xl">
            {t.flowTitle}
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-center text-sm text-neutral-500">
            {t.flowSubtitle}
          </p>

          <div className="mt-14 flex flex-wrap items-center justify-center gap-3 text-sm">
            {t.flowSteps.map((step, i) => (
              <div key={step} className="flex items-center gap-3">
                <span className="rounded-lg border border-neutral-800 bg-black px-4 py-2 text-neutral-300">
                  {step}
                </span>
                {i < t.flowSteps.length - 1 && (
                  <span className="text-neutral-700">/</span>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ARCHITECTURE */}
      <section className="mx-auto max-w-4xl px-6 py-24">
        <h2 className="text-center text-2xl font-semibold tracking-tight sm:text-3xl">
          {t.architectureTitle}
        </h2>

        <div className="mt-12 flex flex-col items-center gap-3 text-sm text-neutral-400">
          {t.architectureStack.map((item, i) => (
            <div key={item} className="flex flex-col items-center gap-3">
              <span className="rounded-lg border border-neutral-800 px-4 py-2">
                {item}
              </span>
              {i < t.architectureStack.length - 1 && (
                <span className="text-neutral-700">/</span>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* BUILT FOR */}
      <section className="border-t border-neutral-900 bg-neutral-950/60">
        <div className="mx-auto max-w-5xl px-6 py-24">
          <h2 className="text-center text-2xl font-semibold tracking-tight sm:text-3xl">
            {t.audienceTitle}
          </h2>

          <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {t.audiences.map((card) => (
              <div key={card.title}>
                <h3 className="text-sm font-medium text-white">
                  {card.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-neutral-500">
                  {card.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AI / ML READY */}
      <section className="mx-auto max-w-3xl px-6 py-24 text-center">
        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          {t.aiTitle}
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-neutral-500">
          {t.aiDescription}
        </p>
        <div className="mx-auto mt-8 flex max-w-lg flex-wrap items-center justify-center gap-3 text-sm text-neutral-400">
          {t.aiTags.map((item) => (
            <span
              key={item}
              className="rounded-lg border border-neutral-800 px-3 py-1.5"
            >
              {item}
            </span>
          ))}
        </div>
      </section>

      {/* SELF-HOSTED */}
      <section className="border-t border-neutral-900 bg-neutral-950/60">
        <div className="mx-auto max-w-3xl px-6 py-24">
          <h2 className="text-center text-2xl font-semibold tracking-tight sm:text-3xl">
            {t.selfHostedTitle}
          </h2>

          <ul className="mx-auto mt-10 max-w-md space-y-3 text-sm text-neutral-400">
            {t.selfHostedPoints.map((item) => (
              <li key={item} className="flex items-start gap-3">
                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-green-400" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-2xl px-6 py-24 text-center">
        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          {t.ctaTitle}
        </h2>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/docs"
            className="rounded-xl bg-green-400 px-6 py-3 text-sm font-semibold text-black transition hover:bg-green-300"
          >
            {t.documentation}
          </Link>
          <a
            href={repoUrl}
            target="_blank"
            rel="noreferrer"
            className="rounded-xl border border-neutral-800 bg-neutral-900/70 px-6 py-3 text-sm text-neutral-300 transition hover:border-green-500/30 hover:text-white"
          >
            {t.github}
          </a>
        </div>
      </section>

      <Footer />
    </main>
  );
}