import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { createDataset, fetchDataset, updateDataset } from "../../api/client";
import type { Dataset } from "../../types/dataset.types";
import type { DatasetInfo } from "../../types/dataset.types";
import Select from 'react-select'

export function DatasetEditorPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [dataset, setDataset] = useState<Dataset | null>(null);
    const [loading, setLoading] = useState(false);
    const tabs = ["Overview", "Documents", "Queries"];
    const [activeTab, setActiveTab] = useState("Overview");
    const [addLoading, setAddLoading] = useState(false);
    useEffect(() => {
        if (id) {
            setLoading(true);
            fetchDataset(id).then((dataset) => {
                setDataset(dataset);
            }).catch((error) => {
                console.error(error);
            }).finally(() => {
                setLoading(false);
            });
        } else {
            setDataset({
                id: "",
                name: "",
                description: "",
                languages: [],
                documents: [],
                queries: [],
            });
            handleAddDocument();
            handleAddQuery();
        }
    }, [id]);
    const handleAddDocument = () => {
        setDataset((prev) =>
            prev
                ? {
                    ...prev,
                    documents: [
                        ...(prev.documents ?? []),
                        { id: `doc_${(prev.documents?.length ?? 0) + 1}`, text: "", metadata: { topic: "", language: "" } },
                    ],
                }
                : prev
        );
    };
    const handleRemoveDocument = (index: number) => {
        setDataset((prev) =>
            prev
                ? { ...prev, documents: prev.documents.filter((_, i) => i !== index) }
                : prev
        );
    };
    const handleAddQuery = () => {
        setDataset((prev) =>
            prev
                ? { ...prev, queries: [...(prev.queries ?? []), { id: `query_${(prev.queries?.length ?? 0) + 1}`, text: "", goldDocumentIds: [], sliceInfo: { language: "", topic: "", difficulty: "" } }] }
                : prev
        );
    };
    const handleRemoveQuery = (index: number) => {
        setDataset((prev) =>
            prev
                ? { ...prev, queries: prev.queries.filter((_, i) => i !== index) }
                : prev
        );
    };
    const customStyles = {
        control: (base: any) => ({
          ...base,
          backgroundColor: "transparent",
          boxShadow: "transparent",
          borderColor: "transparent",
          "&:hover": {
            borderColor: "transparent",
          },
        }),
        menu: (base: any) => ({
          ...base,
          backgroundColor: "#04091b",
        }),
        option: (base: any, state: any) => ({
          ...base,
          backgroundColor: "#04091b",
          border: "1px solid #334155",
          color: "#fff",
        }),
        singleValue: (base: any) => ({
          ...base,
          color: "#fff",
        }),
        input: (base: any) => ({
          ...base,
          color: "#fff",
        }),
      };
    const handleSave = () => {
        console.log(dataset);
        setAddLoading(true);
        if (id) {
            updateDataset(id, dataset!).then((dataset: DatasetInfo | null) => {
            if (dataset) {
                navigate(`/datasets`);
                }
            }).catch((error: any) => {
                console.error(error);
            }).finally(() => {
                setAddLoading(false);
            });
        } else {
            createDataset(dataset!).then((dataset: DatasetInfo | null) => {
                if (dataset) {
                    navigate(`/datasets`);
                }
            }).catch((error: any) => {
                console.error(error);
            }).finally(() => {
                setAddLoading(false);
            });
        }
    };
    const canSave = () => {
        return dataset?.name && dataset?.description && dataset?.languages && dataset?.documents.length > 0 && dataset?.queries.length > 0;
    };
    return (
        <div>
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">{id ? `Edit Dataset ${id}` : "Create Dataset"}</h2>
                <button className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:bg-emerald-500/50 disabled:cursor-not-allowed" onClick={handleSave} disabled={loading || !canSave}>Save</button>
            </div>
            {loading ? (
                <div className="flex justify-center items-center h-full">
                    <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-slate-800"></div>
                </div>
            ) : (
                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                    <div className="flex justify-start items-center gap-2 mb-4">
                        {tabs.map((tab) => (
                            <button key={tab} className={`px-3 py-1 rounded-xl bg-slate-800 text-slate-200 text-sm ${activeTab === tab ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40" : "bg-slate-800/50 text-slate-400 hover:bg-slate-800 hover:text-slate-300 border border-slate-700"}`} onClick={() => setActiveTab(tab)}>
                                {tab}
                            </button>
                        ))}
                    </div>
                    {activeTab === "Overview" && <div className="mb-4 space-y-2 w-full md:w-2/3 rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                        <label className="block text-sm font-medium text-slate-200">Dataset ID</label>
                        <input type="text" className="w-full rounded-xl bg-slate-950/70 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                            value={dataset?.id ?? ""} onChange={(e) => setDataset((prev) => prev ? { ...prev, id: e.target.value } : null)} />
                        <label className="block text-sm font-medium text-slate-200">Name</label>
                        <input type="text" className="w-full rounded-xl bg-slate-950/70 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                            value={dataset?.name ?? ""} onChange={(e) => setDataset((prev) => prev ? { ...prev, name: e.target.value } : null)} />
                        <label className="block text-sm font-medium text-slate-200">Description</label>
                        <textarea className="w-full rounded-xl bg-slate-950/70 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                            value={dataset?.description ?? ""} onChange={(e) => setDataset((prev) => prev ? { ...prev, description: e.target.value } : null)} />
                        <label className="block text-sm font-medium text-slate-200">Languages</label>
                        <input type="text" className="w-full rounded-xl bg-slate-950/70 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                            value={dataset?.languages?.join(", ") ?? ""} onChange={(e) => setDataset((prev) => prev ? { ...prev, languages: e.target.value.split(", ") } : null)} />
                        <p className="text-xs text-slate-300/50">Tip: Separate languages with commas. Example: en, fr, de</p>
                    </div>
                    }
                    {activeTab === "Documents" && <div className="mb-4 space-y-4 w-full md:w-2/3">
                        <div className="flex justify-start items-center gap-2 ms-2 mt-6 mb-5 cursor-pointer" onClick={handleAddDocument}>
                            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 hover:bg-emerald-400 text-white text-sm font-medium">+</div>
                            <p className="text-sm font-medium text-emerald-500 hover:text-emerald-400">Add Document</p>
                        </div>
                        {dataset && dataset.documents.length > 0 && (
                            <>
                                {dataset.documents.map((document, index) => (
                                    <div
                                        key={index}
                                        className="mb-3 rounded-xl border border-slate-800 bg-slate-900/70 p-3 space-y-2 relative"
                                    >
                                        <button className="absolute top-2 right-2 text-xs font-medium text-red-400 hover:text-red-300" onClick={() => handleRemoveDocument(index)}>
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                                            </svg>
                                        </button>
                                        <label className="block text-xs font-medium text-slate-400">
                                            Text
                                        </label>
                                        <textarea
                                            className="w-full rounded-xl bg-slate-950/70 border border-slate-700 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                                            rows={3}
                                            value={document.text}
                                            onChange={(e) =>
                                                setDataset((prev) =>
                                                    prev
                                                        ? {
                                                            ...prev,
                                                            documents: prev.documents.map((d, i) =>
                                                                i === index ? { ...d, text: e.target.value } : d
                                                            ),
                                                        }
                                                        : prev
                                                )
                                            }
                                        />
                                        <div className="grid grid-cols-2 gap-2">
                                            <div className="space-y-2">
                                                <label className="block text-xs font-medium text-slate-400">Language</label>
                                                <input
                                                    type="text"
                                                    className="w-full rounded-xl bg-slate-950/70 border border-slate-700 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                                                    value={document.metadata?.language ?? ""}
                                                    onChange={(e) =>
                                                        setDataset((prev) =>
                                                            prev
                                                                ? {
                                                                    ...prev,
                                                                    documents: prev.documents.map((d, i) =>
                                                                        i === index ? { ...d, metadata: { ...d.metadata, ...(d.metadata ? { language: e.target.value } : { language: e.target.value }) } } : d
                                                                    ),
                                                                }
                                                                : prev
                                                        )
                                                    }
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="block text-xs font-medium text-slate-400">Topic</label>
                                                <input
                                                    type="text"
                                                    className="w-full rounded-xl bg-slate-950/70 border border-slate-700 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                                                    value={document.metadata?.topic ?? ""}
                                                    onChange={(e) =>
                                                        setDataset((prev) =>
                                                            prev
                                                                ? {
                                                                    ...prev,
                                                                    documents: prev.documents.map((d, i) =>
                                                                        i === index ? { ...d, metadata: { ...d.metadata, ...(d.metadata ? { topic: e.target.value } : { topic: e.target.value }) } } : d
                                                                    ),
                                                                }
                                                                : prev
                                                        )
                                                    }
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </>
                        )}
                    </div>
                    }
                    {activeTab === "Queries" && <div className="mb-4 space-y-4 w-full md:w-2/3">
                        <div className="flex justify-start items-center gap-2 ms-2 mt-6 mb-5 cursor-pointer" onClick={handleAddQuery}>
                            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 hover:bg-emerald-400 text-white text-sm font-medium">+</div>
                            <p className="text-sm font-medium text-emerald-500 hover:text-emerald-400">Add Query</p>
                        </div>
                        {dataset && dataset.queries.length > 0 && (
                            <>
                                {dataset.queries.map((query, index) => (
                                    <div key={index} className="mb-3 rounded-xl border border-slate-800 bg-slate-900/70 p-3 space-y-2 relative">
                                        <button className="absolute top-2 right-2 text-xs font-medium text-red-400 hover:text-red-300" onClick={() => handleRemoveQuery(index)}>
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                                            </svg>
                                        </button>
                                        <label className="block text-xs font-medium text-slate-400">Query</label>
                                        <textarea
                                            className="w-full rounded-xl bg-slate-950/70 border border-slate-700 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                                            rows={3}
                                            value={query.text}
                                            onChange={(e) =>
                                                setDataset((prev) =>
                                                    prev
                                                        ? {
                                                            ...prev,
                                                            queries: prev.queries.map((q, i) =>
                                                                i === index ? { ...q, text: e.target.value } : q
                                                            ),
                                                        }
                                                        : prev
                                                )
                                            }
                                        />
                                        <label className="block text-xs font-medium text-slate-400">Gold Document IDs</label>
                                        <Select
                                            isMulti
                                            className="w-full rounded-xl bg-slate-950/70 border border-slate-700 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                                            styles={customStyles}
                                            options={dataset?.documents?.map((doc) => ({ value: doc.id, label: doc.id })) ?? []}
                                            value={query.goldDocumentIds?.map((id) => ({ value: id, label: id })) ?? []}
                                            onChange={(selectedOptions) => {
                                                setDataset((prev) =>
                                                    prev
                                                        ? { ...prev, queries: prev.queries.map((q, i) => i === index ? { ...q, goldDocumentIds: selectedOptions.map((option) => option.value) } : q) }
                                                        : prev
                                                );
                                            }}
                                        />
                                        <p className="text-xs text-slate-300/50">
                                            {query.goldDocumentIds?.length
                                                ? `${query.goldDocumentIds.length} document(s) selected.`
                                                : 'No documents selected.'}
                                        </p>
                                        <div className="grid grid-cols-3 gap-2 mt-8">
                                            <div className="space-y-2">
                                                <label className="block text-xs font-medium text-slate-400">Language</label>
                                                <input
                                                    type="text"
                                                    className="w-full rounded-xl bg-slate-950/70 border border-slate-700 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                                                    value={query.sliceInfo?.language ?? ""}
                                                    onChange={(e) =>
                                                        setDataset((prev) =>
                                                            prev
                                                                ? {
                                                                    ...prev,
                                                                    queries: prev.queries.map((q, i) =>
                                                                        i === index ? { ...q, sliceInfo: { ...q.sliceInfo, ...(q.sliceInfo ? { language: e.target.value } : { language: e.target.value }) } } : q
                                                                    ),
                                                                }
                                                                : prev
                                                        )
                                                    }
                                                />
                                            </div>
                                            <div className="space-y-2"> <label className="block text-xs font-medium text-slate-400">Topic</label>
                                                <input
                                                    type="text"
                                                    className="w-full rounded-xl bg-slate-950/70 border border-slate-700 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                                                    value={query.sliceInfo?.topic ?? ""}
                                                    onChange={(e) =>
                                                        setDataset((prev) =>
                                                            prev
                                                                ? {
                                                                    ...prev,
                                                                    queries: prev.queries.map((q, i) =>
                                                                        i === index ? { ...q, sliceInfo: { ...q.sliceInfo, ...(q.sliceInfo ? { topic: e.target.value } : { topic: e.target.value }) } } : q
                                                                    ),
                                                                }
                                                                : prev
                                                        )
                                                    }
                                                />
                                            </div>
                                            <div className="space-y-2"> <label className="block text-xs font-medium text-slate-400">Difficulty</label>
                                                <input
                                                    type="text"
                                                    className="w-full rounded-xl bg-slate-950/70 border border-slate-700 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                                                    value={query.sliceInfo?.difficulty ?? ""}
                                                    onChange={(e) =>
                                                        setDataset((prev) =>
                                                            prev
                                                                ? {
                                                                    ...prev,
                                                                    queries: prev.queries.map((q, i) =>
                                                                        i === index ? { ...q, sliceInfo: { ...q.sliceInfo, ...(q.sliceInfo ? { difficulty: e.target.value } : { difficulty: e.target.value }) } } : q
                                                                    ),
                                                                }
                                                                : prev
                                                        )
                                                    }
                                                />
                                            </div>
                                        </div>
                                        
                                    </div>
                                ))}
                            </>
                        )}
                    </div>
                    }
                </div>

            )}

        </div>
    );
}
