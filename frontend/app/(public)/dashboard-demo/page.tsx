"use client";

import { useRouter } from "next/navigation";
import { useLang } from "@/lib/i18n/langContext";
import { demoDashboardTranslations } from "@/lib/i18n/dashboard/demo_dashboard_translation";

export default function DashboardDemoPage() {
  const router = useRouter();
  const { lang } = useLang();

  const t =
    demoDashboardTranslations[
      lang as keyof typeof demoDashboardTranslations
    ] ?? demoDashboardTranslations.en;

  return (
    <div className="relative overflow-hidden px-6 py-24 text-white">

      {/* BG */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(34,197,94,0.08),transparent_40%)]" />

      <div className="relative max-w-7xl mx-auto">

        {/* HERO */}
        <div className="text-center max-w-4xl mx-auto">

          <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full border border-green-500/20 bg-green-500/10 text-green-400 text-xs uppercase tracking-[0.3em]">
            {t.badge}
          </div>

          <h1 className="text-5xl md:text-7xl font-bold tracking-tight mt-10">
            {t.title}
          </h1>

          <p className="text-neutral-400 text-lg leading-relaxed mt-8 max-w-3xl mx-auto">
            {t.subtitle}
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">

            <button
              onClick={() => router.push("/login")}
              className="px-6 py-3 rounded-2xl bg-green-500/10 border border-green-500/30 text-green-400 hover:bg-green-500/20 transition"
            >
              {t.signIn}
            </button>

            <button
              onClick={() => router.push("/register")}
              className="px-6 py-3 rounded-2xl border border-neutral-800 bg-neutral-950 hover:border-green-500/30 transition"
            >
              {t.createAccount}
            </button>

          </div>

        </div>

        {/* INFO */}
        <div className="mt-20 max-w-5xl mx-auto rounded-3xl border border-neutral-800 bg-neutral-950/50 p-8">

          <h2 className="text-2xl font-semibold text-white">
            {t.infoTitle}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8">

            {t.infoItems.map((item) => (
              <div
                key={item}
                className="flex items-center gap-3 text-neutral-300"
              >
                <div className="w-2 h-2 rounded-full bg-green-400" />

                <span>{item}</span>
              </div>
            ))}

          </div>

        </div>

        {/* FEATURES */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mt-24">

          {t.cards.map((card) => (
            <div
              key={card.title}
              className="group rounded-3xl border border-neutral-800 bg-gradient-to-b from-neutral-950 to-black p-8 hover:border-green-500/30 transition-all duration-300 hover:-translate-y-1"
            >

              <div className="text-4xl">
                {card.icon}
              </div>

              <h2 className="text-2xl font-semibold mt-6">
                {card.title}
              </h2>

              <p className="text-neutral-400 leading-relaxed mt-4">
                {card.description}
              </p>

              <div className="mt-6 flex flex-wrap gap-2 text-xs">

                {card.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1 rounded-full border border-neutral-800 bg-neutral-900 text-neutral-400"
                  >
                    {tag}
                  </span>
                ))}

              </div>

            </div>
          ))}

          {/* CTA */}
          <div className="rounded-3xl border border-green-500/20 bg-green-500/5 p-8 flex flex-col justify-between">

            <div>

              <div className="text-4xl">
                {t.cta.icon}
              </div>

              <h2 className="text-2xl font-semibold mt-6">
                {t.cta.title}
              </h2>

              <p className="text-neutral-400 leading-relaxed mt-4">
                {t.cta.description}
              </p>

            </div>

            <button
              onClick={() => router.push("/register")}
              className="mt-8 px-5 py-3 rounded-2xl bg-green-500 text-black font-medium hover:bg-green-400 transition"
            >
              {t.cta.button}
            </button>

          </div>

        </div>

      </div>

    </div>
  );
}