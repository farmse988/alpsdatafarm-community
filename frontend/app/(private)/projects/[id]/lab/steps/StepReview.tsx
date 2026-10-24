"use client";

import { useLang } from "@/lib/i18n/langContext";
import { stepReviewText } from "@/lib/i18n/project/lab/stepReview";

export default function StepReview({ sample, type, form, onBack, onSubmit }: any) {
  const { lang } = useLang();
  const t = stepReviewText[lang];

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div>
        <h2 className="text-xl font-semibold text-white">
          {t.title}
        </h2>

        <p className="text-neutral-500 text-sm">
          {t.subtitle}
        </p>
      </div>

      {/* SAMPLE */}
      <div className="border border-neutral-800 rounded-xl p-4 space-y-3">

        <p className="text-xs text-neutral-500 uppercase tracking-wide">
          {t.sample.title}
        </p>

        <div className="flex justify-between">
          <span className="text-neutral-400 text-sm">{t.sample.site}</span>
          <span className="text-white text-sm font-medium">
            {sample?.site_name}
          </span>
        </div>

        <div className="flex justify-between">
          <span className="text-neutral-400 text-sm">{t.sample.farmingSystem}</span>
          <span className="text-white text-sm">
            {sample?.farming_system}
          </span>
        </div>

        <div className="flex justify-between">
          <span className="text-neutral-400 text-sm">{t.sample.sampleType}</span>
          <span className="text-white text-sm">
            {sample?.soil_sample_type_name}
          </span>
        </div>

        <div className="flex justify-between">
          <span className="text-neutral-400 text-sm">{t.sample.depth}</span>
          <span className="text-white text-sm">
            {sample?.depth_label}
          </span>
        </div>

        <div className="flex justify-between">
          <span className="text-neutral-400 text-sm">{t.sample.samplingDate}</span>
          <span className="text-white text-sm">
            {sample?.sampling_date}
          </span>
        </div>
      </div>

      {/* ANALYSIS */}
      <div className="border border-neutral-800 rounded-xl p-4 space-y-3">

        <p className="text-xs text-neutral-500 uppercase tracking-wide">
          {t.analysis.title}
        </p>

        <div className="flex justify-between">
          <span className="text-neutral-400 text-sm">{t.analysis.type}</span>
          <span className="text-white text-sm font-medium">
            {type?.name}
          </span>
        </div>

        <div className="flex justify-between">
          <span className="text-neutral-400 text-sm">{t.analysis.method}</span>
          <span className="text-white text-sm">
            {type?.method}
          </span>
        </div>

        <div className="flex justify-between">
          <span className="text-neutral-400 text-sm">{t.analysis.unit}</span>
          <span className="text-green-400 text-sm font-medium">
            {type?.unit}
          </span>
        </div>

        {type?.lab_device && (
          <div className="flex justify-between">
            <span className="text-neutral-400 text-sm">{t.analysis.labDevice}</span>
            <span className="text-blue-400 text-sm">
              {type.lab_device.name} • {type.lab_device.location}
            </span>
          </div>
        )}
      </div>

      {/* RESULTS */}
      <div className="border border-neutral-800 rounded-xl p-4 space-y-3">

        <p className="text-xs text-neutral-500 uppercase tracking-wide">
          {t.results.title}
        </p>

        {form.raw_data && (
          <div className="flex justify-between">
            <span className="text-neutral-400 text-sm">{t.results.rawData}</span>
            <span className="text-white text-sm">
              {form.raw_data} {type?.unit}
            </span>
          </div>
        )}

        <div className="flex justify-between">
          <span className="text-neutral-400 text-sm">{t.results.finalData}</span>
          <span className="text-green-400 text-sm font-semibold">
            {form.final_data} {type?.unit}
          </span>
        </div>

        <div className="flex justify-between">
          <span className="text-neutral-400 text-sm">{t.results.measurementDate}</span>
          <span className="text-white text-sm">
            {new Date(form.date).toLocaleDateString("de-AT", {
              day: "2-digit",
              month: "long",
              year: "numeric",
            })}
          </span>
        </div>

        {form.comment && (
          <div className="pt-2 border-t border-neutral-800">
            <p className="text-xs text-neutral-500 mb-1">
              {t.results.comment}
            </p>
            <p className="text-white text-sm">{form.comment}</p>
          </div>
        )}
      </div>

      {/* ACTIONS */}
      <div className="flex gap-3 pt-2">

        <button
          onClick={onBack}
          className="text-neutral-400 hover:text-white transition"
        >
          {t.actions.back}
        </button>

        <button
          onClick={onSubmit}
          className="bg-green-400 text-black px-5 py-2 rounded-lg font-medium"
        >
          {t.actions.save}
        </button>

      </div>
    </div>
  );
}