"use client";

import { useLang } from "@/lib/i18n/langContext";
import { privacyTranslations } from "@/lib/i18n/landing/infos/privacy_translation";

export default function PrivacyPage() {
  const { lang } = useLang();

  const t =
    privacyTranslations[lang as keyof typeof privacyTranslations] ??
    privacyTranslations.en;

  return (
    <main className="relative min-h-screen overflow-hidden bg-black text-white">

      {/* BACKGROUND */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(34,197,94,0.08),transparent_40%)]" />
      <div className="absolute inset-0 opacity-[0.03] bg-[linear-gradient(to_right,#fff_1px,transparent_1px),linear-gradient(to_bottom,#fff_1px,transparent_1px)] bg-[size:72px_72px]" />

      <div className="relative px-6 py-32 max-w-3xl mx-auto">

        {/* HEADER */}
        <div className="mb-24">
          <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full border border-green-500/20 bg-green-500/10 text-green-400 text-xs uppercase tracking-[0.3em]">
            {t.label}
          </div>

          <h1 className="text-5xl md:text-7xl font-bold mt-10">
            {t.title}
          </h1>

          <p className="text-neutral-400 mt-8 text-lg">
            {t.subtitle}
          </p>
        </div>

        {/* SECTION 1 */}
        <section className="mb-20">
          <h2 className="text-3xl font-semibold mb-6">
            {t.sections.dataCollection}
          </h2>

          <div className="space-y-4 text-neutral-300 leading-relaxed">
            {t.sections.dataCollectionText.map((line, i) => (
              <p key={i}>{line}</p>
            ))}
          </div>
        </section>

        {/* SECTION 2 */}
        <section className="mb-20">
          <h2 className="text-3xl font-semibold mb-6">
            {t.sections.infrastructure}
          </h2>

          <div className="space-y-4 text-neutral-300 leading-relaxed">
            {t.sections.infrastructureText.map((line, i) => (
              <p key={i}>{line}</p>
            ))}
          </div>
        </section>

        {/* SECTION 3 */}
        <section className="mb-20">
          <h2 className="text-3xl font-semibold mb-6">
            {t.sections.api}
          </h2>

          <div className="space-y-4 text-neutral-300 leading-relaxed">
            {t.sections.apiText.map((line, i) => (
              <p key={i}>{line}</p>
            ))}
          </div>
        </section>

        {/* CONTACT */}
        <section>
          <h2 className="text-3xl font-semibold mb-6">
            {t.sections.contact}
          </h2>

          <p className="text-neutral-300 mb-6">
            {t.sections.contactText}
          </p>

          <div className="rounded-3xl border border-neutral-800 bg-neutral-950 p-8">
            <p className="text-green-400">
            {process.env.NEXT_PUBLIC_CONTACT_EMAIL || "contact@your-organization.com"}
          </p>
          </div>
        </section>

        {/* FOOTER */}
        <div className="mt-32 pt-10 border-t border-neutral-900 flex flex-col md:flex-row justify-between gap-6 text-sm text-neutral-600">
          <span>{t.footer.updated}</span>

          <div className="flex gap-4 uppercase tracking-[0.25em] text-neutral-700">
            {t.footer.tags.map((tag, i) => (
              <span key={i}>
                {tag}
                {i < t.footer.tags.length - 1 && " •"}
              </span>
            ))}
          </div>
        </div>

      </div>
    </main>
  );
}