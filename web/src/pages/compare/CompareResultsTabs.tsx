import React, { useMemo, useState } from "react";
import type { CompareRunResponse } from "../../api/client";

// ---------- Helpers ----------

function formatSliceInfo(sliceInfo: Record<string, any>): string {
  const entries = Object.entries(sliceInfo);
  if (!entries.length) return "-";
  return entries.map(([k, v]) => `${k}: ${String(v)}`).join(" • ");
}

function rankColor(rank: number | null): string {
  if (rank === null) return "text-red-400";
  if (rank === 1) return "text-emerald-400";
  if (rank <= 3) return "text-amber-300";
  return "text-slate-400";
}

function labelBadge(label?: string | null): string {
  switch (label) {
    case "correct":
      return "bg-emerald-500/10 text-emerald-300 border border-emerald-500/30";
    case "partial":
      return "bg-sky-500/10 text-sky-300 border border-sky-500/30";
    case "wrong":
      return "bg-slate-900 text-slate-300 border border-slate-700";
    default:
      return "bg-slate-900 text-slate-400 border border-slate-800";
  }
}

// ---------- Main Component ----------

interface CompareResultsTabsProps {
  data: CompareRunResponse;
}

export const CompareResultsTabs: React.FC<CompareResultsTabsProps> = ({ data }) => {
  const [activeTab, setActiveTab] = useState<"perQuery" | "worst" | "modelVsModel" | "config">(
    "perQuery"
  );

  const modelNames = useMemo(
    () => data.summary.map((s) => s.model),
    [data.summary]
  );

  const [selectedWorstModel, setSelectedWorstModel] = useState<string>(
    modelNames[0] ?? ""
  );
  const [modelA, setModelA] = useState<string>(modelNames[0] ?? "");
  const [modelB, setModelB] = useState<string>(modelNames[1] ?? modelNames[0] ?? "");

  // ---------- Derived data for tabs ----------

  // Worst cases: rank null or > 3 for selectedWorstModel
  const worstCases = useMemo(() => {
    if (!selectedWorstModel) return [];
    return data.perQuery
      .map((q) => {
        const m = q.models.find((mm) => mm.model === selectedWorstModel);
        return { query: q, result: m || null };
      })
      .filter(
        (x) =>
          x.result &&
          (x.result.rank === null || (x.result.rank ?? Infinity) > 3)
      );
  }, [data.perQuery, selectedWorstModel]);

  // Model vs Model lists
  const modelVsModelData = useMemo(() => {
    if (!modelA || !modelB) return { aBetter: [], bBetter: [], bothBad: [] as any[] };

    const aBetter: any[] = [];
    const bBetter: any[] = [];
    const bothBad: any[] = [];

    for (const q of data.perQuery) {
      const resA = q.models.find((m) => m.model === modelA);
      const resB = q.models.find((m) => m.model === modelB);
      if (!resA || !resB) continue;

      const rA = resA.rank;
      const rB = resB.rank;

      const row = { query: q, a: resA, b: resB };

      // هر دو بد
      if (
        (rA === null || rA > 3) &&
        (rB === null || rB > 3)
      ) {
        bothBad.push(row);
        continue;
      }

      if (rA !== null && rB !== null) {
        if (rA < rB) aBetter.push(row);
        else if (rB < rA) bBetter.push(row);
      } else if (rA !== null && rB === null) {
        aBetter.push(row);
      } else if (rA === null && rB !== null) {
        bBetter.push(row);
      }
    }

    return { aBetter, bBetter, bothBad };
  }, [data.perQuery, modelA, modelB]);

  // ---------- Render helpers ----------

  const TabButton: React.FC<{
    id: typeof activeTab;
    label: string;
  }> = ({ id, label }) => (
    <button
      type="button"
      onClick={() => setActiveTab(id)}
      className={`px-3 md:px-4 py-2 text-xs md:text-sm border-b-2 transition-colors ${
        activeTab === id
          ? "border-emerald-500 text-emerald-400"
          : "border-transparent text-slate-400 hover:text-slate-200"
      }`}
    >
      {label}
    </button>
  );

  // ---------- Tab content components ----------

  const PerQueryTab = () => (
    <div className="mt-4 space-y-4">
      <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/70">
        <table className="min-w-full text-sm text-slate-200">
          <thead className="bg-slate-900/60">
            <tr>
              <th className="px-4 py-2 text-left font-semibold text-slate-300 w-10">
                #
              </th>
              <th className="px-4 py-2 text-left font-semibold text-slate-300">
                Query
              </th>
              <th className="px-4 py-2 text-left font-semibold text-slate-300">
                Slice
              </th>
              {modelNames.map((m) => (
                <th
                  key={m}
                  className="px-4 py-2 text-left font-semibold text-slate-300"
                >
                  {m} rank
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.perQuery.map((q, idx) => (
              <tr
                key={q.queryId}
                className={idx % 2 === 0 ? "bg-slate-900/40" : "bg-slate-900/20"}
              >
                <td className="px-4 py-2 text-xs text-slate-500 align-top">
                  {idx + 1}
                </td>
                <td className="px-4 py-2 align-top max-w-md">
                  <div className="text-slate-100 line-clamp-2">{q.text}</div>
                  <div className="mt-1 text-[11px] uppercase tracking-wide text-slate-500">
                    {q.queryId}
                  </div>
                </td>
                <td className="px-4 py-2 align-top text-xs text-slate-400">
                  {formatSliceInfo(q.sliceInfo)}
                </td>
                {modelNames.map((m) => {
                  const res = q.models.find((mm) => mm.model === m);
                  return (
                    <td
                      key={m}
                      className="px-4 py-2 align-top text-xs"
                    >
                      {res ? (
                        <span className={rankColor(res.rank)}>
                          {res.rank ?? "–"}
                        </span>
                      ) : (
                        <span className="text-slate-600">–</span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      
    </div>
  );

  const WorstCasesTab = () => (
    <div className="mt-4 space-y-4">
      <div className="flex items-center gap-2">
        <span className="text-sm text-slate-300">Model:</span>
        <select
          className="rounded-lg border border-slate-700 px-2 py-1 text-sm bg-slate-950/70 text-slate-100"
          value={selectedWorstModel}
          onChange={(e) => setSelectedWorstModel(e.target.value)}
        >
          {modelNames.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/70">
        <table className="min-w-full text-sm text-slate-200">
          <thead className="bg-slate-900/60">
            <tr>
              <th className="px-4 py-2 text-left font-semibold text-slate-300">
                Query
              </th>
              <th className="px-4 py-2 text-left font-semibold text-slate-300">
                Slice
              </th>
              <th className="px-4 py-2 text-left font-semibold text-slate-300">
                Rank
              </th>
              <th className="px-4 py-2 text-left font-semibold text-slate-300">
                Correct doc
              </th>
              <th className="px-4 py-2 text-left font-semibold text-slate-300">
                Top-1 doc
              </th>
              <th className="px-4 py-2 text-left font-semibold text-zinc-700">
                Top-1 score
              </th>
            </tr>
          </thead>
          <tbody>
            {worstCases.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-6 text-center text-sm text-slate-500"
                >
                  No obvious worst cases for this model (with current threshold).
                </td>
              </tr>
            )}
            {worstCases.map(({ query, result }) => {
              if (!result) return null;
              const top1 = result.retrieved[0];
              const correct = result.retrieved.find((r) => r.label === "correct");
              return (
                <tr key={query.queryId} className="border-t border-slate-800">
                  <td className="px-4 py-2 align-top max-w-md">
                    <div className="text-slate-100 line-clamp-2">{query.text}</div>
                    <div className="mt-1 text-[11px] uppercase tracking-wide text-slate-500">
                      {query.queryId}
                    </div>
                  </td>
                  <td className="px-4 py-2 align-top text-xs text-slate-400">
                    {formatSliceInfo(query.sliceInfo)}
                  </td>
                  <td className="px-4 py-2 align-top text-xs">
                    <span className={rankColor(result.rank)}>
                      {result.rank ?? "–"}
                    </span>
                  </td>
                  <td className="px-4 py-2 align-top text-xs text-slate-200">
                    {correct ? correct.docId : "–"}
                  </td>
                  <td className="px-4 py-2 align-top text-xs text-slate-200">
                    {top1 ? (
                      <span className="inline-flex items-center gap-1">
                        <span>{top1.docId}</span>
                        <span
                          className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-medium ${labelBadge(
                            top1.label
                          )}`}
                        >
                          {top1.label}
                        </span>
                      </span>
                    ) : (
                      "–"
                    )}
                  </td>
                  <td className="px-4 py-2 align-top text-xs text-slate-200">
                    {top1 ? top1.score.toFixed(3) : "–"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );

  const ModelVsModelTab = () => {
    const { aBetter, bBetter, bothBad } = modelVsModelData;
    return (
      <div className="mt-4 space-y-6">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-sm text-slate-300">Model A:</span>
            <select
              className="rounded-lg border border-slate-700 px-2 py-1 text-sm bg-slate-950/70 text-slate-100"
              value={modelA}
              onChange={(e) => setModelA(e.target.value)}
            >
              {modelNames.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-slate-300">Model B:</span>
            <select
              className="rounded-lg border border-slate-700 px-2 py-1 text-sm bg-slate-950/70 text-slate-100"
              value={modelB}
              onChange={(e) => setModelB(e.target.value)}
            >
              {modelNames.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* A better */}
        <section className="space-y-2">
          <h3 className="text-sm font-semibold text-emerald-400">
            {modelA} better than {modelB}
          </h3>
          <div className="overflow-x-auto rounded-xl border border-emerald-500/30 bg-slate-950/70">
            <table className="min-w-full text-sm text-slate-200">
              <thead className="bg-emerald-500/10">
                <tr>
                  <th className="px-4 py-2 text-left font-semibold text-emerald-200">
                    Query
                  </th>
                  <th className="px-4 py-2 text-left font-semibold text-emerald-200">
                    rank(A)
                  </th>
                  <th className="px-4 py-2 text-left font-semibold text-emerald-200">
                    rank(B)
                  </th>
                </tr>
              </thead>
              <tbody>
                {aBetter.length === 0 && (
                  <tr>
                    <td
                      colSpan={3}
                      className="px-4 py-4 text-center text-xs text-emerald-300/80"
                    >
                      No queries where A clearly outperforms B (by rank).
                    </td>
                  </tr>
                )}
                {aBetter.map(({ query, a, b }) => (
                  <tr key={query.queryId} className="border-t border-emerald-500/30">
                    <td className="px-4 py-2 align-top max-w-md">
                      <div className="text-slate-100 line-clamp-2">{query.text}</div>
                      <div className="mt-1 text-[11px] uppercase tracking-wide text-slate-500">
                        {query.queryId}
                      </div>
                    </td>
                    <td className="px-4 py-2 align-top text-xs">
                      <span className={rankColor(a.rank)}>{a.rank ?? "–"}</span>
                    </td>
                    <td className="px-4 py-2 align-top text-xs">
                      <span className={rankColor(b.rank)}>{b.rank ?? "–"}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* B better */}
        <section className="space-y-2">
          <h3 className="text-sm font-semibold text-sky-400">
            {modelB} better than {modelA}
          </h3>
          <div className="overflow-x-auto rounded-xl border border-sky-500/30 bg-slate-950/70">
            <table className="min-w-full text-sm text-slate-200">
              <thead className="bg-sky-500/10">
                <tr>
                  <th className="px-4 py-2 text-left font-semibold text-sky-200">
                    Query
                  </th>
                  <th className="px-4 py-2 text-left font-semibold text-sky-200">
                    rank(A)
                  </th>
                  <th className="px-4 py-2 text-left font-semibold text-sky-200">
                    rank(B)
                  </th>
                </tr>
              </thead>
              <tbody>
                {bBetter.length === 0 && (
                  <tr>
                    <td
                      colSpan={3}
                      className="px-4 py-4 text-center text-xs text-sky-300/80"
                    >
                      No queries where B clearly outperforms A (by rank).
                    </td>
                  </tr>
                )}
                {bBetter.map(({ query, a, b }) => (
                  <tr key={query.queryId} className="border-t border-sky-500/30">
                    <td className="px-4 py-2 align-top max-w-md">
                      <div className="text-slate-100 line-clamp-2">{query.text}</div>
                      <div className="mt-1 text-[11px] uppercase tracking-wide text-slate-500">
                        {query.queryId}
                      </div>
                    </td>
                    <td className="px-4 py-2 align-top text-xs">
                      <span className={rankColor(a.rank)}>{a.rank ?? "–"}</span>
                    </td>
                    <td className="px-4 py-2 align-top text-xs">
                      <span className={rankColor(b.rank)}>{b.rank ?? "–"}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* both bad */}
        <section className="space-y-2">
          <h3 className="text-sm font-semibold text-slate-300">
            Both models weak (high rank / no correct)
          </h3>
          <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/70">
            <table className="min-w-full text-sm text-slate-200">
              <thead className="bg-slate-900/60">
                <tr>
                  <th className="px-4 py-2 text-left font-semibold text-slate-300">
                    Query
                  </th>
                  <th className="px-4 py-2 text-left font-semibold text-slate-300">
                    rank(A)
                  </th>
                  <th className="px-4 py-2 text-left font-semibold text-slate-300">
                    rank(B)
                  </th>
                </tr>
              </thead>
              <tbody>
                {bothBad.length === 0 && (
                  <tr>
                    <td
                      colSpan={3}
                      className="px-4 py-4 text-center text-xs text-slate-500"
                    >
                      No queries where both models obviously fail with current
                      thresholds.
                    </td>
                  </tr>
                )}
                {bothBad.map(({ query, a, b }) => (
                  <tr key={query.queryId} className="border-t border-slate-800">
                    <td className="px-4 py-2 align-top max-w-md">
                      <div className="text-slate-100 line-clamp-2">{query.text}</div>
                      <div className="mt-1 text-[11px] uppercase tracking-wide text-slate-500">
                        {query.queryId}
                      </div>
                    </td>
                    <td className="px-4 py-2 align-top text-xs">
                      <span className={rankColor(a.rank)}>{a.rank ?? "–"}</span>
                    </td>
                    <td className="px-4 py-2 align-top text-xs">
                      <span className={rankColor(b.rank)}>{b.rank ?? "–"}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    );
  };

  const ConfigTab = () => (
    <div className="mt-4 grid gap-4 md:grid-cols-2">
      <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
        <h3 className="text-sm font-semibold text-slate-200 mb-2">
          Run configuration
        </h3>
        <dl className="space-y-1 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-slate-400">Run ID</dt>
            <dd className="text-slate-100 font-mono text-xs">{data.runId}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-slate-400">Dataset</dt>
            <dd className="text-slate-100">{data.datasetId}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-slate-400">Models</dt>
            <dd className="text-slate-100 text-right">
              {modelNames.join(", ")}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-slate-400">topK</dt>
            <dd className="text-slate-100">{data.topK}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-slate-400">Metrics</dt>
            <dd className="text-slate-100">{data.metrics.join(", ")}</dd>
          </div>
        </dl>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
        <h3 className="text-sm font-semibold text-slate-200 mb-2">
          Model summaries
        </h3>
        <div className="space-y-3">
          {data.summary.map((s) => (
            <div
              key={s.model}
              className="rounded-lg border border-slate-800 bg-slate-900/60 p-3"
            >
              <div className="flex justify-between items-center mb-1">
                <span className="text-sm font-semibold text-slate-100">
                  {s.model}
                </span>
                <span className="text-xs text-slate-400">
                  avg latency: {s.avgLatencyMs.toFixed(1)} ms
                </span>
              </div>
              <div className="flex gap-4 text-xs text-slate-300">
                <span>
                  Hit@K:{" "}
                  <span className="font-semibold">
                    {s.hitAtK.toFixed(2)}
                  </span>
                </span>
                <span>
                  MRR:{" "}
                  <span className="font-semibold">
                    {s.mrr.toFixed(2)}
                  </span>
                </span>
                <span>
                  nDCG:{" "}
                  <span className="font-semibold">
                    {s.ndcg.toFixed(2)}
                  </span>
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // ---------- Main render ----------

  return (
    <div className="w-full">
      {/* Tabs header */}
      <div className="border-b border-slate-800 flex gap-2">
        <TabButton id="perQuery" label="Per-query results" />
        <TabButton id="worst" label="Worst cases" />
        <TabButton id="modelVsModel" label="Model vs model" />
        <TabButton id="config" label="Config" />
      </div>

      {/* Tabs content */}
      {activeTab === "perQuery" && <PerQueryTab />}
      {activeTab === "worst" && <WorstCasesTab />}
      {activeTab === "modelVsModel" && <ModelVsModelTab />}
      {activeTab === "config" && <ConfigTab />}
    </div>
  );
};
