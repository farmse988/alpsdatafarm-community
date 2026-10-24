"use client";

export default function LabStepper({
  step,
  setStep,
}: {
  step: number;
  setStep: (n: number) => void;
}) {
  const steps = ["Sample", "Analysis", "Input", "Review"];

  return (
    <div className="flex gap-3 mb-6">

      {steps.map((label, index) => {
        const i = index + 1;

        return (
          <button
            key={i}
            onClick={() => setStep(i)}
            className={`px-3 py-1 rounded-full text-sm border transition
              ${
                step === i
                  ? "border-green-400 text-green-400"
                  : step > i
                  ? "border-green-900 text-neutral-400"
                  : "border-neutral-700 text-neutral-500 hover:border-neutral-500"
              }`}
          >
            {i}. {label}
          </button>
        );
      })}

    </div>
  );
}