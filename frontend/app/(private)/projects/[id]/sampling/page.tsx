"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import Header from "@/components/landing/Header";
import Footer from "@/components/landing/Footer";
import api from "@/lib/api";

import { useLang } from "@/lib/i18n/langContext";
import { samplingText } from "@/lib/i18n/project/sampling/sampling";
import { stepSelectSiteText } from "@/lib/i18n/project/sampling/stepSelectSite";

import SamplingStepper from "@/components/data_input_workflow/SamplingStepper";
import StepSelectSite from "./steps/StepSelectSite";
import StepSample from "./steps/StepSample";
import StepReview from "./steps/StepReview";

export default function SamplingPage() {
  const router = useRouter();
  const { id: projectId } = useParams();

  const { lang } = useLang();
  const t = samplingText[lang];
  const stepSelectSiteT = stepSelectSiteText[lang];

  const [step, setStep] = useState(1);

  const [sites, setSites] = useState<any[]>([]);
  const [depths, setDepths] = useState<any[]>([]);
  const [types, setTypes] = useState<any[]>([]);

  const [selectedSite, setSelectedSite] = useState<any>(null);

  const [success, setSuccess] = useState(false);

  const [form, setForm] = useState({
    depth: null as number | null,
    soil_sample_type: null as number | null,
    sampling_date: "",
    lab_id: "",
    comment: "",
  });

  useEffect(() => {
    api.get("/sites/").then(res => setSites(res.data));
    api.get("/sampling/depths/").then(res => setDepths(res.data));
    api.get("/sampling/sample-types/").then(res => setTypes(res.data));
  }, []);

  const resetFlow = () => {
    setStep(1);
    setSelectedSite(null);
    setForm({
      depth: null,
      soil_sample_type: null,
      sampling_date: "",
      lab_id: "",
      comment: "",
    });
    setSuccess(false);
  };

  const handleSubmit = async () => {
    try {
      await api.post("sampling/samples/", {
        site: selectedSite.id,
        depth: form.depth,
        soil_sample_type: form.soil_sample_type,
        sampling_date: form.sampling_date,
        lab_id: form.lab_id ? Number(form.lab_id) : null,
        comment: form.comment || "",
      });

      setSuccess(true);
    } catch (err) {
      console.log(err);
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

        <SamplingStepper step={step} setStep={setStep} />

        {/* SUCCESS */}
        {success && (
          <div className="border border-green-400/30 bg-green-400/5 p-6 rounded-xl space-y-4">

            <p className="text-green-400 font-semibold text-lg">
              {t.success.title}
            </p>

            <p className="text-neutral-400 text-sm">
              {t.success.subtitle}
            </p>

            <div className="flex gap-3">

              <button
                onClick={resetFlow}
                className="bg-green-400 text-black px-4 py-2 rounded-md"
              >
                {t.success.addAnother}
              </button>

              <button
                onClick={() => router.push(`/projects/${projectId}`)}
                className="border border-neutral-700 px-4 py-2 rounded-md text-neutral-300"
              >
                {t.success.backToProject}
              </button>

            </div>

          </div>
        )}

        {/* STEPS */}
        {!success && step === 1 && (
          <StepSelectSite
            sites={sites}
            selectedSite={selectedSite}
            setSelectedSite={setSelectedSite}
            onNext={() => setStep(2)}
            t={stepSelectSiteT}
          />
        )}

        {!success && step === 2 && (
          <StepSample
            form={form}
            setForm={setForm}
            depths={depths}
            setDepths={setDepths}
            types={types}
            setTypes={setTypes}
            onBack={() => setStep(1)}
            onNext={() => setStep(3)}
            t={t.step2}
          />
        )}

        {!success && step === 3 && (
          <StepReview
            selectedSite={selectedSite}
            form={form}
            depths={depths}
            types={types}
            onBack={() => setStep(2)}
            onSubmit={handleSubmit}
            t={t.step3}
          />
        )}

      </main>

      <Footer />
    </div>
  );
}