export default function Step3({
  loading,
  setStep,
  handleSubmit,
}: {
  loading: boolean;
  setStep: (s: number) => void;
  handleSubmit: () => void;
}) {
  return (
    <div className="flex flex-col gap-4">

      <p className="text-neutral-400 text-sm">
        Ready to create your project?
      </p>

      <div className="flex gap-3">

        <button
          onClick={() => setStep(2)}
          className="border border-neutral-700 py-3 px-4 rounded-md"
        >
          Back
        </button>

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="bg-green-500 text-black py-3 px-4 rounded-md"
        >
          {loading ? "Creating..." : "Create Project"}
        </button>

      </div>

    </div>
  );
}