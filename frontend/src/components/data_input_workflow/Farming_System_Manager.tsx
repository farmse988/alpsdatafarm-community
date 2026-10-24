"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";

export default function FarmingSystemManager({
  value,
  onChange,
}: {
  value: number | null;
  onChange: (id: number | null) => void;
}) {
  const [systems, setSystems] = useState<any[]>([]);
  const [newName, setNewName] = useState("");

  // LOAD
  useEffect(() => {
    api.get("/farming-systems/")
      .then((res) => setSystems(res.data))
      .catch(console.error);
  }, []);

  // CREATE
  const createSystem = async () => {
    if (!newName.trim()) return;

    const res = await api.post("/farming-systems/", {
      name: newName,
    });

    setSystems((prev) => [...prev, res.data]);
    setNewName("");
    onChange(res.data.id);
  };

  // DELETE
  const deleteSystem = async (id: number) => {
    await api.delete(`/farming-systems/${id}/`);
    setSystems((prev) => prev.filter((s) => s.id !== id));

    if (value === id) onChange(null);
  };

  return (
    <div className="space-y-3">

      {/* SELECT */}
      <select
        value={value ?? ""}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full p-3 bg-black border border-neutral-800 rounded-md"
      >
        <option value="">Select Farming System</option>

        {systems.map((s) => (
          <option key={s.id} value={s.id}>
            {s.name}
          </option>
        ))}
      </select>

      {/* CREATE NEW */}
      <div className="flex gap-2">

        <input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="New farming system..."
          className="flex-1 p-3 bg-black border border-neutral-800 rounded-md"
        />

        <button
          onClick={createSystem}
          className="bg-green-400 text-black px-4 rounded-md"
        >
          +
        </button>

      </div>

      {/* LIST + DELETE */}
      <div className="space-y-2">

        {systems.map((s) => (
          <div
            key={s.id}
            className="flex justify-between items-center border border-neutral-800 p-2 rounded-md"
          >
            <span className="text-sm text-neutral-300">
              {s.name}
            </span>

            <button
              onClick={() => deleteSystem(s.id)}
              className="text-red-400 text-xs hover:text-red-300"
            >
              delete
            </button>
          </div>
        ))}

      </div>

    </div>
  );
}