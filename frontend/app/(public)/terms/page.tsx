"use client";

import { useLang } from "@/lib/i18n/langContext";
import { termsTranslations } from "@/lib/i18n/landing/infos/terms_translation";

export default function TermsPage() {
  const { lang } = useLang();

  const t =
    termsTranslations[lang as keyof typeof termsTranslations] ??
    termsTranslations.en;

  return (
    <main className="min-h-screen bg-black text-white px-6 py-32">

      <div className="max-w-4xl mx-auto">

        {/* HEADER */}
        <div className="mb-20">

          <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full border border-green-500/20 bg-green-500/10 text-green-400 text-xs uppercase tracking-[0.3em]">
            {t.label}
          </div>

          <h1 className="text-5xl md:text-7xl font-bold tracking-tight mt-8">
            {t.title}
          </h1>

          <p className="text-neutral-400 text-lg mt-8 max-w-2xl">
            {t.subtitle}
          </p>

        </div>

        {/* CONTENT */}
        <div className="space-y-16">

          {/* Scope */}
          <section>
            <h2 className="text-2xl font-semibold">{t.sections.scope}</h2>
            <p className="text-neutral-400 mt-6">{t.sections.scopeText}</p>
          </section>

          {/* Licensing */}
          <section>
            <h2 className="text-2xl font-semibold">{t.sections.licensing}</h2>
            <p className="text-neutral-400 mt-6">{t.sections.licensingText}</p>

            <div className="mt-8 rounded-3xl border border-neutral-800 bg-neutral-950 p-8">
              <p className="text-sm uppercase tracking-[0.25em] text-green-400">
                Apache License 2.0
              </p>

              <p className="text-neutral-400 mt-6">
                https://www.apache.org/licenses/LICENSE-2.0
              </p>

              <p className="text-neutral-500 text-sm mt-6">
                {t.sections.licenseNote}
              </p>
            </div>
          </section>

          {/* API */}
          <section>
            <h2 className="text-2xl font-semibold">{t.sections.api}</h2>
            <p className="text-neutral-400 mt-6">{t.sections.apiText}</p>
          </section>

          {/* Data */}
          <section>
            <h2 className="text-2xl font-semibold">{t.sections.data}</h2>
            <p className="text-neutral-400 mt-6">{t.sections.dataText}</p>
          </section>

          {/* Liability */}
          <section>
            <h2 className="text-2xl font-semibold">{t.sections.liability}</h2>
            <p className="text-neutral-400 mt-6">{t.sections.liabilityText}</p>
          </section>

          {/* Research */}
          <section>
            <h2 className="text-2xl font-semibold">{t.sections.research}</h2>
            <p className="text-neutral-400 mt-6">{t.sections.researchText}</p>

            <div className="mt-8 rounded-3xl border border-neutral-800 bg-neutral-950 p-8">
              <p className="text-sm uppercase tracking-[0.25em] text-green-400">
                {t.sections.attribution}
              </p>

              <p className="text-neutral-300 mt-6">
                {t.sections.attributionText}
              </p>
            </div>
          </section>

          {/* Contact */}
          <section>
            <h2 className="text-2xl font-semibold">{t.sections.contact}</h2>
            <p className="text-neutral-400 mt-6">{t.sections.contactText}</p>

            <a
              href="mailto:contact@alpsdatafarm.com"
              className="inline-block mt-6 text-green-400 hover:text-green-300"
            >
              contact@alpsdatafarm.com →
            </a>
          </section>

        </div>
      </div>
    </main>
  );
}