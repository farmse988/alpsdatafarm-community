"use client";

import { useEffect, useState } from "react";
import Header from "@/components/landing/Header";
import Footer from "@/components/landing/Footer";
import LabStepper from "@/components/data_input_workflow/LabStepper";
import api from "@/lib/api";

import { useLang } from "@/lib/i18n/langContext";
import { stepSelectLabText } from "@/lib/i18n/project/lab/stepSelectLab";

import StepSelectSample from "./steps/StepSelectSample";
import StepSelectAnalysis from "./steps/StepSelectAnalysis";
import StepInputResults from "./steps/StepInputResults";
import StepReview from "./steps/StepReview";

export default function LabPage() {
  const { lang } = useLang();
  const t = stepSelectLabText[lang];

  const [step, setStep] = useState(1);

  const [samples, setSamples] = useState<any[]>([]);
  const [types, setTypes] = useState<any[]>([]);
  const [labDevices, setLabDevices] = useState<any[]>([]);


  const [selectedSample, setSelectedSample] = useState<any>(null);
  const [selectedType, setSelectedType] = useState<any>(null);

  const [form, setForm] = useState({
    raw_data: "",
    final_data: "",
    lab_id: "",
    date: "",
    comment: "",
  });

  useEffect(() => {
    api.get("sampling/samples/").then((r) => setSamples(r.data));
    api.get("/lab/types/").then((r) => setTypes(r.data));
    api.get("/lab/devices/").then((r) => setLabDevices(r.data));
  }, []);

  const createLabDevice = async (data: any) => {
    const res = await api.post("/lab/devices/", data);
    setLabDevices((prev) => [...prev, res.data]);
    return res.data;
  };

  const createAnalysisType = async (data: any) => {
    const res = await api.post("/lab/types/", data);
    setTypes((prev) => [...prev, res.data]);
    setSelectedType(res.data);
  };

  const submit = async () => {
    if (!selectedSample || !selectedType) return;

    await api.post("/lab/analyses/", {
      field_soil_sample: selectedSample.id,
      analysis_type: selectedType.id,
      raw_data: form.raw_data ? Number(form.raw_data) : null,
      final_data: Number(form.final_data),
      lab_id: form.lab_id ? Number(form.lab_id) : null,
      date: form.date,
      comment: form.comment,
    });

    setStep(1);
    setSelectedSample(null);
    setSelectedType(null);
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col">
      <Header />

      <main className="flex-1 p-6 max-w-4xl mx-auto w-full space-y-6">

        {/* TITLE */}
        <h1 className="text-2xl font-bold text-green-400">
          {t.title}
        </h1>

        
       
        <LabStepper step={step} setStep={setStep} />

        {step === 1 && (
          <StepSelectSample
            samples={samples}
            selected={selectedSample}
            setSelected={setSelectedSample}
            onNext={() => setStep(2)}
          />
        )}

        {step === 2 && (
          <StepSelectAnalysis
            types={types}
            labDevices={labDevices}
            selected={selectedType}
            setSelected={setSelectedType}
            onBack={() => setStep(1)}
            onNext={() => setStep(3)}
            onCreate={createAnalysisType}
            onCreateDevice={createLabDevice}
          />
        )}

        {step === 3 && (
          <StepInputResults
            form={form}
            setForm={setForm}
            onBack={() => setStep(2)}
            onNext={() => setStep(4)}
          />
        )}

        {step === 4 && (
          <StepReview
            sample={selectedSample}
            type={selectedType}
            form={form}
            onBack={() => setStep(3)}
            onSubmit={submit}
          />
        )}

      </main>

      <Footer />
    </div>
  );
}