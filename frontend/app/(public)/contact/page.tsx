"use client";

import { useLang } from "@/lib/i18n/langContext";
import { contactTranslations } from "@/lib/i18n/landing/infos/contact_translation";

export default function ContactPage() {
  const { lang } = useLang();

  const t =
    contactTranslations[lang as keyof typeof contactTranslations] ??
    contactTranslations.en;

  return (
    <main className="min-h-screen bg-black text-white px-6 py-24 border-t border-neutral-900">
      <div className="max-w-3xl mx-auto">

        <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
          {t.title}
        </h1>

        <p className="mt-6 text-neutral-400 text-lg leading-relaxed">
          {t.subtitle}
        </p>

        {/* CONTACT CARD */}
        <div className="mt-12 p-8 rounded-3xl border border-neutral-800 bg-gradient-to-b from-neutral-950 to-black">

          <div className="space-y-6">

            {/* EMAIL */}
            <div>
              <p className="text-sm uppercase tracking-[0.25em] text-neutral-500">
                {t.emailLabel}
              </p>
              <a
                href={`mailto:${process.env.NEXT_PUBLIC_CONTACT_EMAIL || "contact@your-organization.com"}`}
                className="text-green-400 text-lg mt-2 inline-block hover:text-green-300 transition"
              >
                {process.env.NEXT_PUBLIC_CONTACT_EMAIL || "contact@your-organization.com"}
              </a>
            </div>

            {/* RESPONSE */}
            <div>
              <p className="text-sm uppercase tracking-[0.25em] text-neutral-500">
                {t.responseLabel}
              </p>
              <p className="text-neutral-300 mt-2">
                {t.responseTime}
              </p>
            </div>

            {/* TOPICS */}
            <div>
              <p className="text-sm uppercase tracking-[0.25em] text-neutral-500">
                {t.topicsLabel}
              </p>

              <p className="text-neutral-300 mt-2 leading-relaxed">
                {t.topics.map((topic) => (
                  <span key={topic}>
                    • {topic}
                    <br />
                  </span>
                ))}
              </p>
            </div>

          </div>

        </div>

        {/* FOOTER NOTE */}
        <p className="mt-10 text-xs uppercase tracking-[0.3em] text-neutral-600 text-center">
          {t.footerNote}
        </p>

      </div>
    </main>
  );
}