"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

import api from "@/lib/api";
import Header from "@/components/landing/Header";
import Footer from "@/components/landing/Footer";

import { useLang } from "@/lib/i18n/langContext";
import { projectShareText } from "@/lib/i18n/project/share";

export default function ProjectSharePage() {
  const { id } = useParams();
  const { lang, setLang } = useLang();

  const t = projectShareText[lang] ?? projectShareText.en;

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(false);

  const [userExists, setUserExists] = useState<boolean | null>(null);
  const [members, setMembers] = useState<any[]>([]);

  async function checkUser(email: string) {
    setChecking(true);

    try {
      const res = await api.get(`/users/exists/?email=${email}`);
      setUserExists(res.data.exists);
    } catch {
      setUserExists(false);
    }

    setChecking(false);
  }

  async function loadMembers() {
    const res = await api.get(`/projects/${id}/members/`);
    setMembers(res.data);
  }

  useEffect(() => {
    loadMembers();
  }, [id]);

  async function inviteUser() {
    setLoading(true);

    try {
      await api.post(`/projects/${id}/share/`, {
        email,
      });

      setEmail("");
      setUserExists(null);
      await loadMembers();
    } catch (err) {
      console.error(err);
    }

    setLoading(false);
  }

async function removeUser(memberId: number) {
  await api.delete(`/projects/${id}/members/${memberId}/`);
  await loadMembers();
}

  return (
    <div className="min-h-screen bg-black text-white flex flex-col">

      <Header />

      {/* LANG */}
      <div className="flex justify-end px-6 pt-4">
        <button
          onClick={() => setLang(lang === "en" ? "de" : "en")}
          className="border border-neutral-800 rounded-xl px-4 py-2 hover:border-green-400"
        >
          {lang.toUpperCase()}
        </button>
      </div>

      <main className="flex-1 max-w-6xl mx-auto w-full p-6 space-y-8">

        <div>
          <h1 className="text-3xl font-bold text-green-400">
            {t.title}
          </h1>
          <p className="text-neutral-500 mt-2">
            {t.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">

          {/* INVITE */}
          <section className="lg:col-span-1 border border-neutral-800 rounded-2xl p-6">

            <h2 className="text-xl font-semibold">{t.addTitle}</h2>

            <input
              value={email}
              onChange={(e) => {
                const val = e.target.value;
                setEmail(val);

                if (val.includes("@")) {
                  checkUser(val);
                } else {
                  setUserExists(null);
                }
              }}
              placeholder={t.inputPlaceholder}
              className="w-full mt-4 bg-black border border-neutral-800 rounded-xl px-4 py-3"
            />

            {checking && (
              <p className="text-neutral-500 text-xs mt-2">Checking...</p>
            )}

            {userExists === false && (
              <p className="text-red-400 text-xs mt-2">
                User not found
              </p>
            )}

            {userExists === true && (
              <p className="text-green-400 text-xs mt-2">
                User found
              </p>
            )}

            <button
              disabled={!userExists || loading}
              onClick={inviteUser}
              className={`
                mt-4 w-full py-3 rounded-xl font-semibold
                ${userExists
                  ? "bg-green-500 text-black hover:bg-green-400"
                  : "bg-neutral-800 text-neutral-500 cursor-not-allowed"
                }
              `}
            >
              {loading ? "..." : t.invite}
            </button>

          </section>

          {/* MEMBERS */}
          <section className="lg:col-span-3 border border-neutral-800 rounded-2xl p-6">

            <h2 className="text-xl font-semibold">
              {t.membersTitle}
            </h2>

            <div className="mt-6 space-y-3">

              {members.map((m) => (
                <div
                  key={m.id}
                  className="flex justify-between border border-neutral-800 rounded-xl p-3"
                >
                  <div>
                    <p>{m.user.email}</p>
                    <p className="text-xs text-neutral-500">{m.role}</p>
                  </div>

                  <button
                    onClick={() => removeUser(m.id)}
                    className="text-red-400 text-sm"
                  >
                    {t.remove}
                  </button>
                </div>
              ))}

            </div>

          </section>

        </div>
      </main>

      <Footer />
    </div>
  );
}