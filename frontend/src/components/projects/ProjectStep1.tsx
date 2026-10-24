import useCategories from "@/hooks/useCategories";

import { ProjectForm } from "@/types/project";

export default function Step1({
  form,
  setForm,
  setStep,
}: {
  form: ProjectForm;
  setForm: (f: ProjectForm) => void;
  setStep: (s: number) => void;
}) {
  const categories = useCategories();

  return (
    <div className="flex flex-col gap-4">

      <input
        placeholder="Project Name"
        value={form.name}
        onChange={(e) =>
          setForm({ ...form, name: e.target.value })
        }
        className="bg-black border border-neutral-700 p-3 rounded-md"
      />

      <select
        value={form.category || ""}
        onChange={(e) =>
          setForm({ ...form, category: Number(e.target.value) })
        }
        className="bg-black border border-neutral-700 p-3 rounded-md"
      >
        <option value="">Select Category</option>

        {categories.map((c) => (
          <option key={c.id} value={c.id}>
            {c.label}
          </option>
        ))}

      </select>

      <button
        onClick={() => setStep(2)}
        className="bg-green-500 text-black py-3 rounded-md"
      >
        Next
      </button>

    </div>
  );
}