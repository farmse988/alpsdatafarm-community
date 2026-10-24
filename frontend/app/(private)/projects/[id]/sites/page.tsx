"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import Header from "@/components/landing/Header";
import Footer from "@/components/landing/Footer";
import Stepper from "@/components/data_input_workflow/Stepper";
import SiteMap from "@/components/data_input_workflow/Site_Map";
import api from "@/lib/api";

import { useLang } from "@/lib/i18n/langContext";
import { sitesWorkflowText } from "@/lib/i18n/project/sites/sitesWorkflow";

type FormState = {
  name: string;
  lat: number | null;
  lng: number | null;
  farming_system: number | null;
};

type FarmingSystem = {
  id: number;
  name: string;
};

export default function SitesPage() {
  const { id: projectId } = useParams();
  const router = useRouter();

  const { lang } = useLang();
  const t = sitesWorkflowText[lang];

  const [step, setStep] = useState(1);
  const [systems, setSystems] = useState<FarmingSystem[]>([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const [form, setForm] = useState<FormState>({
    name: "",
    lat: null,
    lng: null,
    farming_system: null,
  });

  // LOAD FARMING SYSTEMS
  useEffect(() => {
    api.get("/farming-systems/")
      .then((res) => setSystems(res.data))
      .catch(console.error);
  }, []);

  const handleSelect = (lat: number, lng: number) => {
    setForm((prev) => ({ ...prev, lat, lng }));
  };

  const canGoStep2 =
    form.name.length > 0 && form.farming_system !== null;

  const canGoStep3 =
    form.lat !== null && form.lng !== null;

  const resetForm = () => {
    setForm({
      name: "",
      lat: null,
      lng: null,
      farming_system: null,
    });
    setStep(1);
    setSuccess(false);
  };

  const createSite = async () => {
    setLoading(true);

    try {
      await api.post("/sites/", {
        name: form.name,
        lat: form.lat,
        lng: form.lng,
        project: projectId,
        farming_system_id: form.farming_system,
      });

      setSuccess(true);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col">

      <Header />

      <main className="flex-1 p-6 max-w-5xl mx-auto w-full space-y-8">

        {/* TITLE */}
        <div>
          <h1 className="text-2xl font-bold text-green-400">
            {t.title}
          </h1>
          <p className="text-neutral-500 text-sm">
            {t.subtitle}
          </p>
        </div>

        {/* SUCCESS */}
        {success ? (
          <div className="border border-green-400 rounded-xl p-6 space-y-4">

            <h2 className="text-green-400 text-xl font-bold">
              {t.success.title}
            </h2>

            <p className="text-neutral-400 text-sm">
              {t.success.subtitle}
            </p>

            <div className="flex flex-wrap gap-3">

              <button
                onClick={resetForm}
                className="bg-neutral-800 border border-neutral-700 px-4 py-2 rounded-md hover:border-green-400"
              >
                {t.success.addAnother}
              </button>

              <button
                onClick={() =>
                  router.push(`/projects/${projectId}/sampling`)
                }
                className="bg-green-400 text-black px-4 py-2 rounded-md"
              >
                {t.success.goSampling}
              </button>

              <button
                onClick={() =>
                  router.push(`/projects/${projectId}`)
                }
                className="text-neutral-400 px-4 py-2"
              >
                {t.success.backProject}
              </button>

            </div>
          </div>
        ) : (
          <>
            {/* STEPPER */}
            <Stepper step={step} setStep={setStep} />

            {/* STEP 1 */}
            {step === 1 && (
              <div className="space-y-4">

                <input
                  value={form.name}
                  onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
                  }
                  placeholder={t.form.name}
                  className="w-full p-3 bg-black border border-neutral-800 rounded-md"
                />

                <select
                  value={form.farming_system ?? ""}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      farming_system: e.target.value
                        ? Number(e.target.value)
                        : null,
                    })
                  }
                  className="w-full p-3 bg-black border border-neutral-800 rounded-md"
                >
                  <option value="">
                    {t.form.farmingSystem}
                  </option>

                  {systems.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>

                <button
                  onClick={() => setStep(2)}
                  disabled={!canGoStep2}
                  className="bg-green-400 text-black px-4 py-2 rounded-md disabled:opacity-40"
                >
                  {t.form.continue}
                </button>

              </div>
            )}

            {/* STEP 2 */}
            {step === 2 && (
              <div className="space-y-4">

                <SiteMap onSelect={handleSelect} />

                <div className="text-sm text-neutral-400">
                  {t.map.selected}
                  <span className="text-white ml-2">
                    {canGoStep3
                      ? `${form.lat!.toFixed(5)}, ${form.lng!.toFixed(5)}`
                      : t.map.click}
                  </span>
                </div>

                <div className="flex gap-3">

                  <button
                    onClick={() => setStep(1)}
                    className="text-neutral-400"
                  >
                    {t.form.back}
                  </button>

                  <button
                    onClick={() => setStep(3)}
                    disabled={!canGoStep3}
                    className="bg-green-400 text-black px-4 py-2 rounded-md disabled:opacity-40"
                  >
                    {t.form.review}
                  </button>

                </div>

              </div>
            )}

            {/* STEP 3 */}
            {step === 3 && (
              <div className="space-y-4">

                <div className="border border-neutral-800 p-4 rounded-xl space-y-2">

                  <p>Name: {form.name}</p>
                  <p>Coordinates: {form.lat}, {form.lng}</p>
                  <p>
                    Farming System:{" "}
                    {systems.find(s => s.id === form.farming_system)?.name}
                  </p>

                </div>

                <div className="flex gap-3">

                  <button
                    onClick={() => setStep(2)}
                    className="text-neutral-400"
                  >
                    {t.form.back}
                  </button>

                  <button
                    onClick={createSite}
                    disabled={loading}
                    className="bg-green-400 text-black px-4 py-2 rounded-md disabled:opacity-40"
                  >
                    {loading ? t.form.creating : t.form.create}
                  </button>

                </div>

              </div>
            )}
          </>
        )}

      </main>

      <Footer />
    </div>
  );
}