import { useEffect, useState } from "react";
import { fetchModels } from "../api/client";
import type { ModelInfo } from "../api/client";

interface ModelSelectProps {
  selectedModels: string[];
  onSelectionChange: (models: string[]) => void;
}

export function ModelSelect({ selectedModels, onSelectionChange }: ModelSelectProps) {
  const [models, setModels] = useState<ModelInfo[]>([]);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");

  useEffect(() => {
    let cancelled = false;

    async function loadModels() {
      setStatus("loading");
      try {
        const data = await fetchModels();
        if (cancelled) return;
        setModels(data);
        // Initialize selection with all models if parent hasn't set any
        if (selectedModels.length === 0) {
          onSelectionChange(data.map((m) => m.name));
        }
        setStatus("idle");
      } catch (err) {
        if (cancelled) return;
        console.error(err);
        setStatus("error");
      }
    }

    loadModels();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isModelSelected = (name: string) => selectedModels.includes(name);

  const toggleModel = (name: string) => {
    onSelectionChange(
      selectedModels.includes(name)
        ? selectedModels.filter((m) => m !== name)
        : [...selectedModels, name]
    );
  };

  const handleSelectAll = () => {
    onSelectionChange(models.map((m) => m.name));
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label className="text-sm font-medium text-slate-200">
          Select models ({selectedModels.length})
        </label>
        <button
          type="button"
          className="text-[11px] text-emerald-300 hover:text-emerald-200"
          onClick={handleSelectAll}
        >
          Select all
        </button>
      </div>
      <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
        {status === "loading" && models.length === 0 ? (
          <div className="text-sm text-slate-400">Loading models...</div>
        ) : models.length === 0 ? (
          <div className="text-sm text-slate-400">No models defined.</div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-2">
            {models.map((m) => {
              const active = isModelSelected(m.name);
              return (
                <button
                  key={m.name}
                  type="button"
                  onClick={() => toggleModel(m.name)}
                  className={[
                    "flex items-start justify-between rounded-lg border px-3 py-2 text-left text-xs transition",
                    active
                      ? "border-emerald-500/60 bg-emerald-500/10 text-emerald-100"
                      : "border-slate-700 bg-slate-900/60 text-slate-200 hover:border-slate-500",
                  ].join(" ")}
                >
                  <div>
                    <div className="font-medium">{m.name}</div>
                    <div className="text-[11px] text-slate-400">
                      dim: {m.dimension}
                    </div>
                    {m.description && (
                      <div className="text-[11px] text-slate-500 mt-1">
                        {m.description}
                      </div>
                    )}
                  </div>
                  <div className="mt-1 text-[11px]">
                    {active ? "✅" : "⬜️"}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

