"use client";

import { useState } from "react";
import { useLang } from "@/lib/i18n/langContext";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { INSTANCE_NAME, INSTANCE_TAGLINE } from "@/config/instance";
import { useAuth } from "@/lib/auth/AuthProvider";
import MountainLogo from "@/components/icons/MountainLogo";

export default function Header() {
  const { lang, setLang } = useLang();
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.replace("/dashboard-demo");
  };

  const t = {
    de: {
      platform: "Plattform",
      infrastructure: "Infrastruktur",
      documentation: "Dokumentation",
      github: "GitHub",
      intelligence: "Agricultural Intelligence",
      login: "Anmelden",
      logout: "Abmelden",
      loggedIn: "Angemeldet als",
    },
    en: {
      platform: "Platform",
      infrastructure: "Infrastructure",
      documentation: "Documentation",
      github: "GitHub",
      intelligence: "Agricultural Intelligence",
      login: "Login",
      logout: "Logout",
      loggedIn: "Logged in as",
    },
  };

  const current = t[lang as "de" | "en"];

  const navItems = [
    { label: current.platform, href: "/dashboard" },
    { label: current.infrastructure, href: "/connect" },
    { label: current.documentation, href: "/docs" },
    { label: current.github, href: "/github" },
  ];

  return (
    <header
      className="
        sticky top-0 z-50 w-full
        border-b border-neutral-800/80
        bg-black/70
        backdrop-blur-2xl
      "
    >
      {/* glow */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(34,197,94,0.08),transparent_60%)] pointer-events-none" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* HEADER ROW */}
        <div className="flex h-16 sm:h-20 items-center justify-between">
          {/* LEFT */}
          <div className="flex items-center gap-4 lg:gap-12">
            {/* BRAND */}
            <Link
              href="/"
              className="group flex items-center gap-3"
            >
              {/* LOGO */}
              <div className="flex items-center justify-center rounded-xl bg-green-500/10 p-2 border border-green-500/20">
                <MountainLogo className="w-5 h-5 sm:w-6 sm:h-6 text-green-400" />
              </div>

              {/* TEXT */}
              <div className="flex flex-col leading-tight">
                <span className="text-sm sm:text-lg font-semibold tracking-tight text-white">
                  {INSTANCE_NAME}
                </span>

                <span className="hidden sm:block text-[10px] uppercase tracking-[0.28em] text-neutral-500 mt-1">
                  {INSTANCE_TAGLINE}
                </span>
              </div>
            </Link>

            {/* DESKTOP NAV */}
            <nav className="hidden lg:flex items-center gap-2">
              {navItems.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className="
                    group relative
                    rounded-xl
                    px-4 py-2
                    text-sm text-neutral-400
                    transition-all duration-300
                    hover:bg-neutral-900
                    hover:text-white
                  "
                >
                  <span className="relative z-10">
                    {item.label}
                  </span>

                  {/* underline */}
                  <div
                    className="
                      absolute bottom-0 left-1/2
                      h-px w-0
                      -translate-x-1/2
                      bg-green-400
                      transition-all duration-300
                      group-hover:w-8
                    "
                  />
                </Link>
              ))}
            </nav>
          </div>

          {/* RIGHT */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* LANGUAGE */}
            <button
              onClick={() => setLang(lang === "en" ? "de" : "en")}
              className="
                hidden sm:flex items-center justify-center
                h-10 sm:h-11
                rounded-2xl
                border border-neutral-800
                bg-neutral-900/70
                px-4
                text-sm text-neutral-300
                transition-all duration-300
                hover:border-green-500/40
                hover:text-white
              "
            >
              {lang.toUpperCase()}
            </button>

            {/* USER */}
            {!user ? (
              <Link
                href="/login"
                className="
                  hidden md:flex items-center justify-center
                  h-10 sm:h-11
                  rounded-2xl
                  bg-green-400
                  px-5
                  text-sm font-semibold text-black
                  transition-all duration-300
                  hover:scale-[1.03]
                  hover:bg-green-300
                  hover:shadow-[0_0_30px_rgba(74,222,128,0.35)]
                "
              >
                {current.login}
              </Link>
            ) : (
              <div className="hidden md:flex items-center gap-3">
                {/* username */}
                <div
                  className="
                    rounded-2xl
                    border border-neutral-800
                    bg-neutral-900/70
                    px-4 py-2
                    text-sm text-neutral-300
                  "
                >
                  {user.username}
                </div>

                {/* logout */}
                <button
                  onClick={logout}
                  className="
                    h-11 rounded-2xl
                    border border-red-500/20
                    bg-red-500/10
                    px-4
                    text-sm text-red-400
                    transition-all duration-300
                    hover:border-red-500/40
                    hover:bg-red-500/20
                  "
                >
                  {current.logout}
                </button>
              </div>
            )}

            {/* MOBILE MENU BUTTON */}
            <button
              onClick={() => setOpen(!open)}
              className="
                lg:hidden
                flex items-center justify-center
                w-10 h-10 sm:w-11 sm:h-11
                rounded-2xl
                border border-neutral-800
                bg-neutral-900/70
              "
            >
              <div className="flex flex-col gap-1.5">
                <span
                  className={`
                    h-[2px] w-5 rounded-full bg-white transition
                    ${open ? "translate-y-[4px] rotate-45" : ""}
                  `}
                />

                <span
                  className={`
                    h-[2px] w-5 rounded-full bg-white transition
                    ${open ? "opacity-0" : ""}
                  `}
                />

                <span
                  className={`
                    h-[2px] w-5 rounded-full bg-white transition
                    ${open ? "-translate-y-[6px] -rotate-45" : ""}
                  `}
                />
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* MOBILE MENU */}
      <div
        className={`
          lg:hidden overflow-hidden
          transition-all duration-500
          ${open
            ? "max-h-[700px] opacity-100 border-t border-neutral-800"
            : "max-h-0 opacity-0"
          }
        `}
      >
        <div className="bg-black/95 px-4 sm:px-6 py-6 backdrop-blur-2xl">
          {/* MOBILE NAV */}
          <div className="flex flex-col gap-3">
            {navItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setOpen(false)}
                className="
                  flex items-center justify-between
                  rounded-2xl
                  border border-neutral-900
                  bg-neutral-950
                  px-5 py-4
                  text-sm text-neutral-300
                  transition-all duration-300
                  hover:border-green-500/30
                  hover:text-white
                "
              >
                <span>{item.label}</span>

                <span className="text-green-400">
                  →
                </span>
              </Link>
            ))}
          </div>

          {/* MOBILE BOTTOM */}
          <div className="mt-6 border-t border-neutral-900 pt-6">
            {/* LANG MOBILE */}
            <button
              onClick={() => setLang(lang === "en" ? "de" : "en")}
              className="
                mb-4 flex w-full items-center justify-center
                h-12 rounded-2xl
                border border-neutral-800
                bg-neutral-900
                text-neutral-300
              "
            >
              {lang === "de" ? "Sprache: DE" : "Language: EN"}
            </button>

            {!user ? (
              <Link
                href="/login"
                onClick={() => setOpen(false)}
                className="
                  flex h-14 items-center justify-center
                  rounded-2xl
                  bg-green-400
                  font-semibold text-black
                  transition hover:bg-green-300
                "
              >
                {current.login}
              </Link>
            ) : (
              <div className="space-y-4">
                <div
                  className="
                    rounded-2xl
                    border border-neutral-800
                    bg-neutral-900/60
                    px-5 py-4
                  "
                >
                  <p className="text-xs uppercase tracking-[0.2em] text-neutral-500">
                    {current.loggedIn}
                  </p>

                  <p className="mt-2 text-white">
                    {user.username}
                  </p>
                </div>

                <button
                  onClick={logout}
                  className="
                    w-full h-14 rounded-2xl
                    border border-red-500/20
                    bg-red-500/10
                    text-red-400 font-medium
                    transition
                    hover:bg-red-500/20
                  "
                >
                  {current.logout}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
