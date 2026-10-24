"use client";

import { useLang } from "@/lib/i18n/langContext";
import { imprintTranslations } from "@/lib/i18n/landing/infos/imprint_translation";

export default function ImprintPage() {
  const { lang } = useLang();

  const t =
    imprintTranslations[lang as keyof typeof imprintTranslations] ??
    imprintTranslations.en;

  return (
    <main className="min-h-screen bg-black text-white px-6 py-24 border-t border-neutral-900">
      <div className="max-w-3xl mx-auto">

        <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
          {t.title}
        </h1>

        <div className="mt-10 space-y-10 text-neutral-300 leading-relaxed">

          {/* INFO */}
          <section>
            <h2 className="text-xl font-semibold text-white mb-2">
              {t.infoTitle}
            </h2>

            <div>
              {t.info.map((line, idx) => (
                <p key={idx}>{line}</p>
              ))}
            </div>
          </section>

          {/* CONTACT */}
          <section>
            <h2 className="text-xl font-semibold text-white mb-2">
              {t.contactTitle}
            </h2>
            <p>{t.contact}</p>
          </section>

          {/* RESPONSIBILITY */}
          <section>
            <h2 className="text-xl font-semibold text-white mb-2">
              {t.responsibilityTitle}
            </h2>
            <p>{t.responsibility}</p>
          </section>

          {/* LIABILITY CONTENT */}
          <section>
            <h2 className="text-xl font-semibold text-white mb-2">
              {t.liabilityContentTitle}
            </h2>
            <p>{t.liabilityContent}</p>
          </section>

          {/* LINKS */}
          <section>
            <h2 className="text-xl font-semibold text-white mb-2">
              {t.linksTitle}
            </h2>
            <p>{t.links}</p>
          </section>

          {/* COPYRIGHT */}
          <section>
            <h2 className="text-xl font-semibold text-white mb-2">
              {t.copyrightTitle}
            </h2>
            <p>{t.copyright}</p>
          </section>

        </div>
      </div>
    </main>
  );
}