"use client";

import { selectSampleText } from "@/lib/i18n/project/lab/selectSample";
import { useLang } from "@/lib/i18n/langContext";

export default function StepSelectSample({
  samples,
  selected,
  setSelected,
  onNext,
}: any) {
  const { lang } = useLang();
  const t = selectSampleText[lang];

  return (
    <div className="space-y-3">

      {/* TITLE */}
      <p className="text-neutral-400 text-sm">
        {t.title}
      </p>

      {/* LIST */}
      {samples.map((s: any) => (
        <button
          key={s.id}
          onClick={() => setSelected(s)}
          className={`w-full text-left p-4 border rounded-md transition-all
            ${
              selected?.id === s.id
                ? "border-green-400 bg-neutral-900"
                : "border-neutral-800 hover:border-neutral-600"
            }`}
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="font-semibold text-white">{s.site_name}</p>
              <p className="text-sm text-green-400 mt-0.5">
                {s.farming_system}
              </p>
            </div>

            <span className="text-xs text-neutral-500 mt-1">
              {s.sampling_date}
            </span>
          </div>

          <div className="flex gap-3 mt-2 text-xs text-neutral-400">
            <span>🧪 {s.soil_sample_type_name}</span>
            <span>📏 {s.depth_label}</span>

            {s.lab_id && (
              <span>
                🔬 {t.meta.lab} #{s.lab_id}
              </span>
            )}
          </div>

          {s.comment && (
            <p className="mt-2 text-xs text-neutral-500 italic">
              {s.comment}
            </p>
          )}
        </button>
      ))}

      {/* ACTION */}
      <button
        disabled={!selected}
        onClick={onNext}
        className="bg-green-400 text-black px-4 py-2 rounded-md disabled:opacity-40"
      >
        {t.actions.next}
      </button>

    </div>
  );
}