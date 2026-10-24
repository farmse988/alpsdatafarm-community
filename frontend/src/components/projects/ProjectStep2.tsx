import { ProjectForm } from "@/types/project";

export default function Step2({
  form,
  setForm,
  setStep,
}: {
  form: ProjectForm;
  setForm: (f: ProjectForm) => void;
  setStep: (s: number) => void;
}) {
  return (
    <div className="flex flex-col gap-6">

      {/* VISIBILITY */}
      <div>
        <h2 className="text-sm text-neutral-400 mb-2">
          Visibility
        </h2>

        <div className="grid gap-2">
          
          <button
            onClick={() => setForm({ ...form, visibility: "private" })}
            className={`p-3 rounded-md border text-left ${
              form.visibility === "private"
                ? "border-green-500 bg-green-500/10"
                : "border-neutral-700"
            }`}
          >
            🔒 Private <span className="text-xs text-neutral-400">(recommended)</span>
          </button>

          <button
            onClick={() => setForm({ ...form, visibility: "internal" })}
            className={`p-3 rounded-md border text-left ${
              form.visibility === "internal"
                ? "border-green-500 bg-green-500/10"
                : "border-neutral-700"
            }`}
          >
            🧑‍🤝‍🧑 Internal
          </button>

          <button
            onClick={() => setForm({ ...form, visibility: "public" })}
            className={`p-3 rounded-md border text-left ${
              form.visibility === "public"
                ? "border-green-500 bg-green-500/10"
                : "border-neutral-700"
            }`}
          >
            🌍 Public
          </button>

        </div>
      </div>

      {/* LINKING MODE */}
      <div>
        <h2 className="text-sm text-neutral-400 mb-2">
          Data Linking
        </h2>

        <div className="grid gap-2">

          <button
            onClick={() => setForm({ ...form, linking_mode: "isolated" })}
            className={`p-3 rounded-md border text-left ${
              form.linking_mode === "isolated"
                ? "border-green-500 bg-green-500/10"
                : "border-neutral-700"
            }`}
          >
            🔐 Isolated <span className="text-xs text-neutral-400">(safe default)</span>
          </button>

          <button
            onClick={() => setForm({ ...form, linking_mode: "can_link" })}
            className={`p-3 rounded-md border text-left ${
              form.linking_mode === "can_link"
                ? "border-green-500 bg-green-500/10"
                : "border-neutral-700"
            }`}
          >
            🔗 Can Link
          </button>

          <button
            onClick={() => setForm({ ...form, linking_mode: "auto_link" })}
            className={`p-3 rounded-md border text-left ${
              form.linking_mode === "auto_link"
                ? "border-green-500 bg-green-500/10"
                : "border-neutral-700"
            }`}
          >
            ⚡ Auto Link (advanced)
          </button>

        </div>
      </div>

      {/* NAVIGATION */}
      <div className="flex justify-between pt-4">

        <button
          onClick={() => setStep(1)}
          className="border border-neutral-700 py-2 px-4 rounded-md"
        >
          Back
        </button>

        <button
          onClick={() => setStep(3)}
          className="bg-green-500 text-black py-2 px-4 rounded-md"
        >
          Next
        </button>

      </div>

    </div>
  );
}