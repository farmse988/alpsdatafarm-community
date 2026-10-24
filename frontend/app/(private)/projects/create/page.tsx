"use client";

import { useState, useEffect } from "react";
import api from "@/lib/api";

import Header from "@/components/landing/Header";
import Footer from "@/components/landing/Footer";

import ProgressBar from "@/components/projects/ProgressBar";
import Step1 from "@/components/projects/ProjectStep1";
import Step2 from "@/components/projects/ProjectStep2";
import Step3 from "@/components/projects/ProjectStep3";


import { useRouter } from "next/navigation";

import { ProjectForm } from "@/types/project";




export default function CreateProjectPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);

 const [form, setForm] = useState<ProjectForm>({
  name: "",
  category: null,
  visibility: "private",
  linking_mode: "isolated",
});

  useEffect(() => {
    api.get("/project-categories/")
      .then(res => setCategories(res.data));
  }, []);

 const handleSubmit = async () => {
  setLoading(true);

  try {
    await api.post("/projects/", {
      ...form,
      config: {},
    });

    router.push("/dashboard");

  } catch (err: any) {
    console.log("ERROR:", err.response?.data);
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="min-h-screen bg-black text-white flex flex-col">

      <Header />

      <main className="flex-1 flex items-center justify-center px-6 py-12">

        <div className="w-full max-w-2xl bg-neutral-900 border border-neutral-800 rounded-xl p-6 md:p-10">

          <h1 className="text-2xl font-bold text-green-400 mb-6">
            Create Project
          </h1>

          <ProgressBar step={step} />

          {step === 1 && (
            <Step1
              form={form}
              setForm={setForm}
              setStep={setStep}
            />
          )}

          {step === 2 && (
            <Step2
              form={form}
              setForm={setForm}
              setStep={setStep}
            />
          )}

          {step === 3 && (
            <Step3
              loading={loading}
              setStep={setStep}
              handleSubmit={handleSubmit}
            />
          )}

        </div>

      </main>

      <Footer />

    </div>
  );
}