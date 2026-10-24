export default function ProgressBar({ step }: { step: number }) {
  return (
    <div className="mb-6">
      <div className="h-2 bg-neutral-800 rounded overflow-hidden">
        <div
          className="h-2 bg-green-500 transition-all"
          style={{ width: `${(step / 3) * 100}%` }}
        />
      </div>

      <p className="text-xs text-neutral-400 mt-2">
        Step {step} / 3
      </p>
    </div>
  );
}