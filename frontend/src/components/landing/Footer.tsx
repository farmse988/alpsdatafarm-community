"use client";

import Link from "next/link";
import { useLang } from "@/lib/i18n/langContext";
import MountainLogo from "@/components/icons/MountainLogo";
import { footerTranslations } from "@/lib/i18n/landing/footer_translation";
import { INSTANCE_NAME, INSTANCE_TAGLINE } from "@/config/instance";

export default function Footer() {
  const { lang } = useLang();

  const t =
    footerTranslations[lang as keyof typeof footerTranslations] ??
    footerTranslations.en;

  return (
    <footer className="relative overflow-hidden px-6 py-24 bg-black text-white border-t border-neutral-900">

      <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom,rgba(34,197,94,0.08),transparent_45%)]" />
      <div className="absolute inset-0 opacity-[0.03] bg-[linear-gradient(to_right,#fff_1px,transparent_1px),linear-gradient(to_bottom,#fff_1px,transparent_1px)] bg-[size:72px_72px]" />

      <div className="relative max-w-7xl mx-auto">

        <div className="grid grid-cols-1 lg:grid-cols-[1.3fr_0.7fr_0.7fr] gap-16">

          <div>
            <div className="flex items-center gap-4">
              <MountainLogo />
              <div>
                <h3 className="text-2xl font-bold tracking-tight">{INSTANCE_NAME}</h3>
                <p className="text-sm text-neutral-500 mt-1">{INSTANCE_TAGLINE}</p>
              </div>
            </div>

            <p className="text-neutral-400 mt-8 max-w-md leading-relaxed text-lg">
              {t.description}
            </p>

            <div className="flex flex-wrap gap-3 mt-8">
              {t.statusItems.map((item) => (
                <div
                  key={item}
                  className="px-4 py-2 rounded-full border border-neutral-800 bg-neutral-900/60 text-xs uppercase tracking-[0.2em] text-neutral-400"
                >
                  {item}
                </div>
              ))}
            </div>
          </div>

          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-neutral-600">
              {t.navigationTitle}
            </p>

            <div className="flex flex-col gap-4 mt-8 text-neutral-400">
              {t.navigation.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  target={item.href.startsWith("https") ? "_blank" : undefined}
                  rel={item.href.startsWith("https") ? "noopener noreferrer" : undefined}
                  className="group flex items-center justify-between border-b border-neutral-900 pb-3 hover:text-green-400 transition"
                >
                  <span>{item.label}</span>
                  <span className="opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition">→</span>
                </Link>
              ))}
            </div>
          </div>

          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-neutral-600">
              {t.legalTitle}
            </p>

            <div className="flex flex-col gap-4 mt-8 text-neutral-400">
              {t.legal.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group flex items-center justify-between border-b border-neutral-900 pb-3 hover:text-green-400 transition"
                >
                  <span>{item.label}</span>
                  <span className="opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition">→</span>
                </Link>
              ))}
            </div>
          </div>

        </div>

        <div className="mt-20 h-px w-full bg-gradient-to-r from-transparent via-neutral-800 to-transparent" />

        <div className="flex flex-col md:flex-row items-center justify-between gap-6 mt-10">

          <div className="flex flex-col gap-1 text-sm text-neutral-500">
            <div className="flex items-center gap-4">
              <span>(c) {new Date().getFullYear()} {INSTANCE_NAME}</span>
              <span className="hidden md:block text-neutral-800">•</span>
              <span>{t.builtIn}</span>
            </div>
            <PoweredByLink />
          </div>

          

        </div>

      </div>
    </footer>
  );
}

function PoweredByLink() {
  return (
    <Link
      href="https://github.com/farmse988/alpsdatafarm-community"
      target="_blank"
      rel="noopener noreferrer"
      className="text-xs text-neutral-600 hover:text-green-400 transition"
    >
      Powered by AlpsDataFarm — Open Source
    </Link>
  );
}
