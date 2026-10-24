"use client";

import { useState } from "react";
import { useLang } from "@/lib/i18n/langContext";
import { selectAnalysisText } from "@/lib/i18n/project/lab/selectAnalysis";

export default function StepSelectAnalysis({
  types,
  labDevices = [],
  selected,
  setSelected,
  onBack,
  onNext,
  onCreate,
  onCreateDevice,
}: any) {
  const { lang } = useLang();
  const t = selectAnalysisText[lang];

  const [showForm, setShowForm] = useState(false);
  const [showDeviceForm, setShowDeviceForm] = useState(false);

  const [form, setForm] = useState({
    name: "",
    method: "",
    unit: "",
    lab_device: "",
    is_public: false,
  });

  const [deviceForm, setDeviceForm] = useState({
    name: "",
    location: "",
    is_public: false,
  });

  const handleCreateDevice = async () => {
    if (!deviceForm.name || !deviceForm.location) return;

    const created = await onCreateDevice(deviceForm);

    setForm((prev: any) => ({
      ...prev,
      lab_device: String(created.id),
    }));

    setDeviceForm({ name: "", location: "", is_public: false });
    setShowDeviceForm(false);
  };

  const handleCreate = () => {
    if (!form.name || !form.lab_device) return;

    onCreate({
      name: form.name,
      method: form.method,
      unit: form.unit,
      lab_device_id: Number(form.lab_device),
      is_public: form.is_public,
    });

    setShowForm(false);
    setForm({
      name: "",
      method: "",
      unit: "",
      lab_device: "",
      is_public: false,
    });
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

      {/* LIST */}
      <div className="space-y-3">
        {types.map((tItem: any) => (
          <button
            key={tItem.id}
            onClick={() => setSelected(tItem)}
            className={`w-full text-left p-4 rounded-xl border transition-all
              ${
                selected?.id === tItem.id
                  ? "border-green-400 bg-neutral-900"
                  : "border-neutral-800 hover:border-neutral-600"
              }`}
          >
            <div className="flex justify-between items-start">
              <div className="space-y-1">
                <p className="font-semibold text-white">{tItem.name}</p>
                <p className="text-xs text-neutral-400">{tItem.method}</p>

                {tItem.lab_device && (
                  <p className="text-xs text-blue-400">
                    🏢 {tItem.lab_device.name} • {tItem.lab_device.location}
                  </p>
                )}
              </div>

              <span className="text-sm text-green-400 font-medium">
                {tItem.unit}
              </span>
            </div>
          </button>
        ))}
      </div>

      {/* ADD BUTTON */}
      {!showForm && (
        <button
          onClick={() => setShowForm(true)}
          className="w-full border border-dashed border-neutral-700 p-3 rounded-md text-sm text-neutral-400 hover:border-neutral-500"
        >
          ➕ {t.actions.add}
        </button>
      )}

      {/* FORM */}
      {showForm && (
        <div className="border border-neutral-800 p-5 rounded-xl space-y-4 bg-neutral-900">

          <p className="text-sm text-neutral-400">
            {t.form.title}
          </p>

          <input
            placeholder={t.form.name}
            value={form.name}
            onChange={(e) =>
              setForm({ ...form, name: e.target.value })
            }
            className="w-full bg-black border border-neutral-700 p-2 rounded text-sm"
          />

          <input
            placeholder={t.form.method}
            value={form.method}
            onChange={(e) =>
              setForm({ ...form, method: e.target.value })
            }
            className="w-full bg-black border border-neutral-700 p-2 rounded text-sm"
          />

         <div className="grid grid-cols-2 gap-3">

  {/* UNIT */}
  <input
    placeholder={t.form.unit}
    value={form.unit}
    onChange={(e) =>
      setForm({ ...form, unit: e.target.value })
    }
    className="bg-black border border-neutral-700 p-2 rounded text-sm"
  />

  {/* LAB DEVICE SELECT */}
  <div className="space-y-2">

    <select
      value={form.lab_device}
      onChange={(e) =>
        setForm({ ...form, lab_device: e.target.value })
      }
      className="w-full bg-black border border-neutral-700 p-2 rounded text-sm"
    >
      <option value="">{t.fallback.selectLab}</option>

      {labDevices.map((d: any) => (
        <option key={d.id} value={d.id}>
          {d.name} ({d.location})
        </option>
      ))}
    </select>

    {/* ➕ ADD DEVICE BUTTON (Richtige Stelle) */}
    {!showDeviceForm && (
      <button
        onClick={() => setShowDeviceForm(true)}
        className="text-xs text-blue-400 hover:text-blue-300"
      >
        ➕ {t.actions.addDevice}
      </button>
    )}

    {/* DEVICE INLINE FORM */}
    {showDeviceForm && (
      <div className="border border-neutral-700 p-3 rounded-lg space-y-2 bg-black">

        <p className="text-xs text-neutral-400">
          {t.device.title}
        </p>

        <input
          placeholder={t.device.name}
          value={deviceForm.name}
          onChange={(e) =>
            setDeviceForm({ ...deviceForm, name: e.target.value })
          }
          className="w-full bg-neutral-900 border border-neutral-700 p-2 rounded text-sm"
        />

        <input
          placeholder={t.device.location}
          value={deviceForm.location}
          onChange={(e) =>
            setDeviceForm({ ...deviceForm, location: e.target.value })
          }
          className="w-full bg-neutral-900 border border-neutral-700 p-2 rounded text-sm"
        />

        <label className="flex items-center gap-2 text-sm text-neutral-400">
          <input
            type="checkbox"
            checked={deviceForm.is_public}
            onChange={(e) =>
              setDeviceForm({
                ...deviceForm,
                is_public: e.target.checked,
              })
            }
          />
          {t.device.public}
        </label>

        <div className="flex gap-2">
          <button
            onClick={handleCreateDevice}
            className="bg-blue-500 text-white px-3 py-1 rounded text-xs"
          >
            {t.actions.saveDevice}
          </button>

          <button
            onClick={() => setShowDeviceForm(false)}
            className="text-neutral-400 text-xs"
          >
            {t.actions.cancel}
          </button>
        </div>

      </div>
    )}

  </div>
</div>
          {/* PUBLIC ANALYSIS */}
          <label className="flex items-center gap-2 text-sm text-neutral-400">
            <input
              type="checkbox"
              checked={form.is_public}
              onChange={(e) =>
                setForm({
                  ...form,
                  is_public: e.target.checked,
                })
              }
            />
            {t.form.public}
          </label>

          {/* ACTIONS */}
          <div className="flex gap-3">
            <button
              onClick={handleCreate}
              className="bg-green-400 text-black px-4 py-2 rounded-md text-sm"
            >
              {t.actions.save}
            </button>

            <button
              onClick={() => setShowForm(false)}
              className="text-neutral-400 text-sm"
            >
              {t.actions.cancel}
            </button>
          </div>


          
        </div>
      )}

      {/* NAV */}
      <div className="flex gap-3 pt-3">
        <button onClick={onBack} className="text-neutral-400">
          {t.actions.back}
        </button>

        <button
          disabled={!selected}
          onClick={onNext}
          className="bg-green-400 text-black px-4 py-2 rounded-md disabled:opacity-40"
        >
          {t.actions.next}
        </button>
      </div>
    </div>
  );
}