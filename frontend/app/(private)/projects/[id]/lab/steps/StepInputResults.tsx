"use client";

import { useState } from "react";
import { DayPicker } from "react-day-picker";
import "react-day-picker/dist/style.css";

import { useLang } from "@/lib/i18n/langContext";
import { inputResultsText } from "@/lib/i18n/project/lab/inputResults";

export default function StepInputResults({
  form,
  setForm,
  onBack,
  onNext,
}: any) {
  const { lang } = useLang();
  const t = inputResultsText[lang];

  const [showPicker, setShowPicker] = useState(false);

  const selectedDate = form.date ? new Date(form.date) : undefined;

  const handleDaySelect = (day: Date | undefined) => {
    if (!day) return;

    setForm({
      ...form,
      date: day.toISOString().split("T")[0],
    });

    setShowPicker(false);
  };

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

      {/* RAW + FINAL */}
      <div className="grid grid-cols-2 gap-4">

        <div className="space-y-1">
          <label className="text-xs text-neutral-400 uppercase tracking-wide">
            {t.fields.raw}
          </label>

          <input
            type="number"
            placeholder={t.placeholders.raw}
            value={form.raw_data}
            onChange={(e) =>
              setForm({ ...form, raw_data: e.target.value })
            }
            className="w-full p-3 bg-neutral-900 border border-neutral-700 rounded-lg text-white"
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs text-neutral-400 uppercase tracking-wide">
            {t.fields.final} <span className="text-green-400">*</span>
          </label>

          <input
            type="number"
            placeholder={t.placeholders.final}
            value={form.final_data}
            onChange={(e) =>
              setForm({ ...form, final_data: e.target.value })
            }
            className="w-full p-3 bg-neutral-900 border border-neutral-700 rounded-lg text-white"
          />
        </div>
      </div>

      {/* DATE */}
      <div className="space-y-1">
        <label className="text-xs text-neutral-400 uppercase tracking-wide">
          {t.fields.date} <span className="text-green-400">*</span>
        </label>

        <button
          onClick={() => setShowPicker(!showPicker)}
          className="w-full p-3 bg-neutral-900 border border-neutral-700 rounded-lg text-left text-white"
        >
          {form.date ? (
            <span>
              {new Date(form.date).toLocaleDateString(
                t.dateFormat.locale,
                {
                  day: "2-digit",
                  month: "long",
                  year: "numeric",
                }
              )}
            </span>
          ) : (
            <span className="text-neutral-600">
              📅 {t.placeholders.date}
            </span>
          )}
        </button>

        {showPicker && (
          <div className="border border-neutral-700 rounded-xl overflow-hidden bg-neutral-900 p-3">
            <style>{`
              .rdp { --rdp-accent-color: #4ade80; color: white; }
              .rdp-day_selected { background-color: #4ade80 !important; color: black !important; }
              .rdp-button:hover:not([disabled]) { background-color: #262626; }
              .rdp-head_cell { color: #737373; }
              .rdp-nav_button { color: white; }
            `}</style>

            <DayPicker
              mode="single"
              selected={selectedDate}
              onSelect={handleDaySelect}
            />
          </div>
        )}
      </div>

      {/* COMMENT */}
      <div className="space-y-1">
        <label className="text-xs text-neutral-400 uppercase tracking-wide">
          {t.fields.comment}
        </label>

        <textarea
          placeholder={t.placeholders.comment}
          value={form.comment}
          onChange={(e) =>
            setForm({ ...form, comment: e.target.value })
          }
          className="w-full p-3 bg-neutral-900 border border-neutral-700 rounded-lg text-white h-24"
        />
      </div>

      {/* NAV */}
      <div className="flex gap-3 pt-2">
        <button
          onClick={onBack}
          className="text-neutral-400 hover:text-white"
        >
          {t.actions.back}
        </button>

        <button
          onClick={onNext}
          disabled={!form.final_data || !form.date}
          className="bg-green-400 text-black px-5 py-2 rounded-lg font-medium disabled:opacity-40"
        >
          {t.actions.next}
        </button>
      </div>
    </div>
  );
}