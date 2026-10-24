"use client";

import { useLang } from "@/lib/i18n/langContext";
import { stepReviewText } from "@/lib/i18n/project/sampling/stepReview";

export default function StepReview({
  selectedSite,
  form,
  depths,
  types,
  onBack,
  onSubmit,
}: any) {
  const { lang } = useLang();
  const t = stepReviewText[lang];

  const depth = depths.find((d: any) => d.id === form.depth);
  const type = types.find((t2: any) => t2.id === form.soil_sample_type);

  const isValid =
    selectedSite &&
    form.depth &&
    form.soil_sample_type &&
    form.sampling_date;

  return (
    <div className="space-y-6">

      {/* SUMMARY */}
      <div className="border border-neutral-800 p-4 rounded-xl space-y-2">

        <p>
          <span className="text-neutral-400">{t.summary.site}:</span>{" "}
          {selectedSite?.name || t.fallback}
        </p>

        <p>
          <span className="text-neutral-400">{t.summary.depth}:</span>{" "}
          {depth
            ? t.depthFormat(
                depth.label,
                depth.upper_boundary,
                depth.lower_boundary
              )
            : t.fallback}
        </p>

        <p>
          <span className="text-neutral-400">{t.summary.type}:</span>{" "}
          {type?.name || t.fallback}
        </p>

        <p>
          <span className="text-neutral-400">{t.summary.date}:</span>{" "}
          {form.sampling_date || t.fallback}
        </p>

        <p>
          <span className="text-neutral-400">{t.summary.labId}:</span>{" "}
          {form.lab_id || t.fallback}
        </p>

        <p>
          <span className="text-neutral-400">{t.summary.comment}:</span>{" "}
          {form.comment || t.fallback}
        </p>

      </div>

      {/* ACTIONS */}
      <div className="flex gap-3">

        <button
          onClick={onBack}
          className="text-neutral-400 hover:text-white transition"
        >
          {t.actions.back}
        </button>

        <button
          onClick={() =>
            onSubmit({
              site: selectedSite?.id,
              depth: form.depth,
              soil_sample_type: form.soil_sample_type,
              sampling_date: form.sampling_date,
              lab_id: form.lab_id ? Number(form.lab_id) : null,
              comment: form.comment || "",
            })
          }
          disabled={!isValid}
          className="bg-green-400 text-black px-4 py-2 rounded-md disabled:opacity-40"
        >
          {t.actions.submit}
        </button>

      </div>

    </div>
  );
}