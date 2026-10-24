export default function ProjectList({ data }: any) {
  return (
    <div className="border border-neutral-800 rounded-xl p-4 md:p-6">
      <p className="text-white font-semibold mb-4">
        Project Activity
      </p>

      <div className="space-y-3">
        {data.projects?.map((p: any) => (
          <div
            key={p.name}
            className="flex justify-between border-b border-neutral-900 pb-2"
          >
            <div>
              <p className="text-white">{p.name}</p>
              <p className="text-xs text-neutral-500">
                {p.samples} samples
              </p>
            </div>

            <span className="text-green-400 text-sm">
              Active
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}