import { useState, useRef } from "react";
import { playgroundSimilarity, playgroundMiniRetrieval, ApiError } from "../../api/client";
import type { PlaygroundMiniRetrievalResponse } from "../../types/api.types";
import type { PlaygroundSimilarityResponse } from "../../types/api.types";
import { getValueTextColor, getValueBgColor, getLabelButtonClass, getScoreTextColor, type Label } from "../../utils/utils";
import { ModelSelect } from "../../components/ModelSelect";

type Status = "idle" | "loading" | "error" | "success";


type Mode = "similarity" | "mini-retrieval";

interface CandidateDoc {
    text: string;
    label: Label;
}

export function PlaygroundPage() {
    const [mode, setMode] = useState<Mode>("similarity");
    const [textA, setTextA] = useState("");
    const [textB, setTextB] = useState("");
    const [query, setQuery] = useState("Where can I manage my login info?");
    const [candidateDocs, setCandidateDocs] = useState<CandidateDoc[]>([
        { text: "Refunds can be requested within 30 days.", label: "wrong" },
        { text: "To reset your password, go to settings.", label: "correct" },
        { text: "Vitamin D deficiency causes fatigue.", label: "wrong" },
    ]);

    const [selectedModels, setSelectedModels] = useState<string[]>([]);
    const [status, setStatus] = useState<Status>("idle");
    const [error, setError] = useState<string | null>(null);
    const [similarityResult, setSimilarityResult] = useState<PlaygroundSimilarityResponse | null>(null);
    const [miniRetrievalResult, setMiniRetrievalResult] = useState<PlaygroundMiniRetrievalResponse | null>(null);
    
    const similarityResultRef = useRef<HTMLDivElement>(null);
    const miniRetrievalResultRef = useRef<HTMLDivElement>(null);

    const canRun =
        ((mode === "similarity" && textA.trim().length > 0 && textB.trim().length > 0) ||
            (mode === "mini-retrieval" && query.trim().length > 0 && candidateDocs.length > 0 && candidateDocs.some((doc) => doc.text.trim().length > 0))) &&
        selectedModels.length > 0 &&
        status !== "loading";

    const handleRun = async () => {
        if (!canRun) return;

        setStatus("loading");
        setError(null);
        setSimilarityResult(null);
        setMiniRetrievalResult(null);

        try {
            if (mode === "similarity") {
                const res = await playgroundSimilarity({
                    textA: textA.trim(),
                    textB: textB.trim(),
                    modelNames: selectedModels,
                });
                setSimilarityResult(res);
                setStatus("success");
                // Scroll to results after DOM update
                setTimeout(() => {
                    similarityResultRef.current?.scrollIntoView({
                        behavior: "smooth",
                        block: "start",
                    });
                }, 100);
            } else if (mode === "mini-retrieval") {
                const res = await playgroundMiniRetrieval({
                    query: query.trim(),
                    documents: candidateDocs.map((doc, index) => ({
                        id: `doc${index}`,
                        text: doc.text.trim(),
                        label: doc.label,
                    })),
                    modelNames: selectedModels,
                });
                setMiniRetrievalResult(res);
                setStatus("success");
                // Scroll to results after DOM update
                setTimeout(() => {
                    miniRetrievalResultRef.current?.scrollIntoView({
                        behavior: "smooth",
                        block: "start",
                    });
                }, 100);
            }
        } catch (err) {
            console.error(err);
            const msg =
                err instanceof ApiError
                    ? err.message
                    : "Error fetching embedding results";
            setError(msg);
            setStatus("error");
        }
    };

    const handleLabelChange = (index: number, label: Label) => {
        setCandidateDocs((prev) =>
            prev.map((d, i) => (i === index ? { ...d, label } : d))
        );
    };


    const handleDocTextChange = (index: number, text: string) => {
        setCandidateDocs((prev) =>
            prev.map((d, i) => (i === index ? { ...d, text } : d))
        );
    };

    const handleRemoveDoc = (index: number) => {
        setCandidateDocs((prev) => prev.filter((_, i) => i !== index));
    };


    return (
        <div className="space-y-6">
            <div className="flex items-center gap-2">
                <button
                    onClick={() => setMode("similarity")}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition ${mode === "similarity"
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                        : "bg-slate-800/50 text-slate-400 hover:bg-slate-800 hover:text-slate-300 border border-slate-700"
                        }`}
                >
                    Similarity mode
                </button>
                <button
                    onClick={() => setMode("mini-retrieval")}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition ${mode === "mini-retrieval"
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                        : "bg-slate-800/50 text-slate-400 hover:bg-slate-800 hover:text-slate-300 border border-slate-700"
                        }`}
                >
                    Mini-Retrieval mode
                </button>
            </div>

            {error && (
                <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                    {error}
                </div>
            )}

            {mode === "similarity" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-200">
                            Text A
                        </label>
                        <textarea
                            className="w-full h-40 rounded-xl bg-slate-950/70 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                            placeholder="Enter a text to embed..."
                            value={textA}
                            onChange={(e) => setTextA(e.target.value)}
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-200">
                            Text B
                        </label>
                        <textarea
                            className="w-full h-40 rounded-xl bg-slate-950/70 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                            placeholder="Enter a text to embed..."
                            value={textB}
                            onChange={(e) => setTextB(e.target.value)}
                        />
                    </div>

                </div>
            )}
            {mode === "mini-retrieval" && (
                <>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-200">
                            Query
                        </label>
                        <textarea
                            className="w-full h-40 rounded-xl bg-slate-950/70 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 resize-none"
                            placeholder="Enter a query..."
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-200">
                            Candidate docs
                        </label>
                        <div className="border border-slate-700 rounded-xl p-3">
                            {candidateDocs.map((doc, index) => (
                                <div key={index}>
                                    <div className="flex items-center justify-between">
                                        <label className="text-sm font-medium text-slate-200">
                                            Text
                                        </label>
                                        <div className="flex items-center gap-3">
                                            <div className="flex items-center">
                                                {(["correct", "partial", "wrong"] as Label[]).map((label) => (
                                                    <button
                                                        key={label}
                                                        type="button"
                                                        onClick={() => handleLabelChange(index, label)}
                                                        className={getLabelButtonClass(label, doc.label === label)}
                                                    >
                                                        {label.charAt(0).toUpperCase() + label.slice(1)}
                                                    </button>
                                                ))}
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveDoc(index)}
                                                className="text-[11px] text-slate-400 hover:text-red-400 transition-colors"
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    </div>
                                    <textarea
                                        className="mt-3 w-full h-40 rounded-xl bg-slate-950/70 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 resize-none"
                                        placeholder="Enter a query..."
                                        value={doc.text}
                                        onChange={(e) => handleDocTextChange(index, e.target.value)}
                                    />

                                </div>
                            ))}
                            <button
                                type="button"
                                className="text-xs text-emerald-300 hover:text-emerald-200"
                                onClick={() => setCandidateDocs([...candidateDocs, { text: "", label: "wrong" }])}
                            >
                                + Add doc
                            </button>
                        </div>
                    </div></>
            )}
            <ModelSelect
                selectedModels={selectedModels}
                onSelectionChange={setSelectedModels}
            />
            <button
                type="button"
                onClick={handleRun}
                disabled={!canRun}
                className={[
                    "inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-medium transition shadow-md",
                    canRun
                        ? "bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 text-slate-950"
                        : "bg-slate-800 text-slate-500 cursor-not-allowed shadow-none",
                ].join(" ")}
            >
                {status === "loading" ? "Running..." : "Run test"}
            </button>



            {similarityResult && mode === "similarity" && (
                <div ref={similarityResultRef} className="rounded-xl border border-indigo-500/10 bg-indigo-500/5 p-3">

                    <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-slate-200">
                            Similarity results
                        </p>
                        <div className="flex align-center gap-2 text-sm pe-3">
                            <span className="text-sm text-slate-400/50">
                                Sort:
                                                            </span>
                            <button
                                type="button"
                                className=" text-slate-400 hover:text-slate-300"
                                onClick={() => setSimilarityResult({ ...similarityResult, results: similarityResult.results.sort((a, b) => b.similarity - a.similarity) })}
                            >
                                Similar
                            </button>
                            <button
                                type="button"
                                className=" text-slate-400 hover:text-slate-300"
                                onClick={() => setSimilarityResult({ ...similarityResult, results: similarityResult.results.sort((a, b) => a.durationMs - b.durationMs) })}
                            >
                                Fast
                            </button>
                            <button
                                type="button"
                                className=" text-slate-400 hover:text-slate-300"
                                onClick={() => setSimilarityResult({ ...similarityResult, results: similarityResult.results.sort((a, b) => b.dimension - a.dimension) })}
                            >
                                Size
                            </button>
                        </div>
                    </div>


                    <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-2 mt-4">
                        {similarityResult.results.map((r) => (
                            <div key={r.model} className={`rounded-xl border border-indigo-500/20 ${getValueBgColor(r.similarity)} p-3`}>
                                <div className="flex items-start justify-between">
                                    <div>
                                        <div className="text-sm font-medium">{r.model}</div>
                                        <div className="text-[11px] text-slate-400">
                                            dim: {r.dimension}
                                        </div>


                                    </div>
                                    <div>
                                        <div className={`text-lg font-bold font-medium ${getValueTextColor(r.similarity)}`}>
                                            {r.similarity.toFixed(4)}
                                        </div>
                                        <div className="text-[11px] text-slate-400">
                                            {r.durationMs.toFixed(1)} ms
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {miniRetrievalResult && mode === "mini-retrieval" && (
                <div ref={miniRetrievalResultRef} className="rounded-xl border border-indigo-500/10 bg-indigo-500/5 p-3">
                    <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-slate-200">
                            Mini-Retrieval results
                        </p>
                        <div className="flex align-center gap-2 text-sm pe-3">
                            <span className="text-sm text-slate-400/50">
                                Sort:
                                                            </span>
                            <button
                                type="button"
                                className=" text-slate-400 hover:text-slate-300"
                                onClick={() => setMiniRetrievalResult({ ...miniRetrievalResult, results: miniRetrievalResult.results.sort((a, b) => a.durationMs - b.durationMs) })}
                            >
                                Fast
                            </button>
                            <button
                                type="button"
                                className=" text-slate-400 hover:text-slate-300"
                                onClick={() => setMiniRetrievalResult({ ...miniRetrievalResult, results: miniRetrievalResult.results.sort((a, b) => b.dimension - a.dimension) })}
                            >
                                Size
                            </button>
                        </div>
                    </div>
                    <div className=" gap-2 mt-4">
                        {miniRetrievalResult.results.map((r) => (
                            <div key={r.model} className="rounded-xl border border-indigo-500/20 p-3">
                                <div className="flex items-center justify-between">
                                    <div className="text-sm font-medium">{r.model}</div>
                                    <div className="text-[11px] text-slate-400">
                                        {r.durationMs.toFixed(1)} ms
                                    </div>
                                </div>
                                <div className="text-[11px] text-slate-400">
                                    dim: {r.dimension}
                                </div>
                                <table className="w-full mt-2 border border-indigo-500/20 text-sm">
                                    <thead>
                                        <tr className="text-slate-400 border-b border-indigo-500/20">
                                            <th className="text-left">Rank</th>
                                            <th className="text-left">Score</th>
                                            <th className="text-left">Doc Label</th>
                                            <th className="text-left">Snippet</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {r.rankings.map((r, index) => (
                                            <tr key={r.id} className="border-b border-indigo-500/10">
                                                <td className="py-2">{index + 1}</td>
                                                <td className={`py-2 font-medium ${getScoreTextColor(r.score)}`}>{r.score.toFixed(4)}</td>
                                                <td className="py-2">
                                                    {r.label && (
                                                        <span className={getLabelButtonClass(r.label as Label, true)}>
                                                            {r.label.charAt(0).toUpperCase() + r.label.slice(1)}
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="py-2 text-slate-300">{r.snippet}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ))}
                    </div>
                </div>
            )}

       
        </div>
    );
}
