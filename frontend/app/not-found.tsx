"use client";

import Link from "next/link";
import { useLang } from "@/lib/i18n/langContext";
import { notFoundTranslations } from "@/lib/i18n/not-found-translation";

export default function NotFound() {
  const { lang } = useLang();
  const t =
    notFoundTranslations[lang as keyof typeof notFoundTranslations] ??
    notFoundTranslations.en;

  return (
    <div className="relative min-h-screen bg-black flex items-center justify-center px-6 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(34,197,94,0.07),transparent_55%)]" />
      <div className="absolute inset-0 opacity-[0.025] bg-[linear-gradient(to_right,#fff_1px,transparent_1px),linear-gradient(to_bottom,#fff_1px,transparent_1px)] bg-[size:64px_64px]" />

      <div className="relative w-full max-w-md text-center">
        <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl border border-green-500/20 bg-green-500/10">
          <span className="text-lg font-semibold tracking-wider text-green-400">
            {t.code}
          </span>
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-white">
          {t.title}
        </h1>

        <p className="mt-3 text-sm text-neutral-500">
          {t.description}
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/"
            className="rounded-xl bg-green-400 px-5 py-3 text-sm font-semibold text-black transition hover:bg-green-300"
          >
            {t.home}
          </Link>
          <Link
            href="/dashboard"
            className="rounded-xl border border-neutral-800 bg-neutral-900/70 px-5 py-3 text-sm text-neutral-300 transition hover:border-green-500/30 hover:text-white"
          >
            {t.dashboard}
          </Link>
        </div>

        <p className="mt-10 text-xs text-neutral-600 tracking-wide">
          {t.footer}
        </p>
      </div>
    </div>
  );
}