import { useEffect, useRef, useState } from "react";
import { ModelSelect } from "../../components/ModelSelect";
import { compareRunRequest, fetchDatasets } from "../../api/client";
import type { DatasetInfo } from "../../types/dataset.types";
import type { CompareRunResponse } from "../../types/api.types";
import { CompareResultsTabs } from "./CompareResultsTabs";

type Status = "idle" | "loading" | "error" | "success";

export function ComparePage() {
  const [selectedModels, setSelectedModels] = useState<string[]>([]);
  const [metricHitAtK, setMetricHitAtK] = useState(true);
  const [metricMrr, setMetricMrr] = useState(true);
  const [metricNdcg, setMetricNdcg] = useState(true);
  const [selectedDataset, setSelectedDataset] = useState<DatasetInfo | null>(null);
  const [datasets, setDatasets] = useState<DatasetInfo[]>([]);
  const [status, setStatus] = useState<Status>("idle");
  const [result, setResult] = useState<CompareRunResponse | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const summaryTitles = ["Hit", "MRR", "nDCG"];
  const [topK, setTopK] = useState(5);

  useEffect(() => {
    fetchDatasets().then((datasets) => {
      setDatasets(datasets);
      if (datasets.length > 0) {
        setSelectedDataset(datasets[0]);
      }
    });
  }, []);

  const canRun = selectedDataset && selectedModels.length > 0 && status !== "loading";

  const mockResult: CompareRunResponse = {
    "runId": "cmp_fee91c12",
    "datasetId": "faq_multilingual_v1",
    "topK": 5,
    "metrics": [
        "hit_at_k",
        "mrr",
        "ndcg"
    ],
    "summary": [
        {
            "model": "bge-m3",
            "hitAtK": 1,
            "mrr": 0.95,
            "ndcg": 0.9630929753571458,
            "avgLatencyMs": 1249.4165897369385
        },
        {
            "model": "mxbai-embed-large",
            "hitAtK": 1,
            "mrr": 0.95,
            "ndcg": 0.9630929753571458,
            "avgLatencyMs": 511.89050674438477
        }
    ],
    "perQuery": [
        {
            "queryId": "q_001",
            "text": "How can I get a refund for my order?",
            "goldDocumentIds": [
                "d_refund_policy"
            ],
            "sliceInfo": {
                "language": "en",
                "topic": "billing",
                "difficulty": "easy"
            },
            "models": [
                {
                    "model": "bge-m3",
                    "hitAtK": true,
                    "rank": 1,
                    "score": 0.76442325,
                    "retrieved": [
                        {
                            "docId": "d_refund_policy",
                            "score": 0.76442325,
                            "label": "correct"
                        },
                        {
                            "docId": "d_de_refund",
                            "score": 0.6828202,
                            "label": "wrong"
                        },
                        {
                            "docId": "d_refund_conditions",
                            "score": 0.6186081,
                            "label": "wrong"
                        },
                        {
                            "docId": "d_shipping_time",
                            "score": 0.5191077,
                            "label": "wrong"
                        },
                        {
                            "docId": "d_password_reset",
                            "score": 0.5187079,
                            "label": "wrong"
                        }
                    ]
                },
                {
                    "model": "mxbai-embed-large",
                    "hitAtK": true,
                    "rank": 1,
                    "score": 0.82595176,
                    "retrieved": [
                        {
                            "docId": "d_refund_policy",
                            "score": 0.82595176,
                            "label": "correct"
                        },
                        {
                            "docId": "d_refund_conditions",
                            "score": 0.74363613,
                            "label": "wrong"
                        },
                        {
                            "docId": "d_shipping_time",
                            "score": 0.5143016,
                            "label": "wrong"
                        },
                        {
                            "docId": "d_subscription_cancel",
                            "score": 0.4763209,
                            "label": "wrong"
                        },
                        {
                            "docId": "d_subscription_renewal",
                            "score": 0.45549726,
                            "label": "wrong"
                        }
                    ]
                }
            ]
        },
        {
            "queryId": "q_002",
            "text": "What are the conditions for getting my money back?",
            "goldDocumentIds": [
                "d_refund_conditions"
            ],
            "sliceInfo": {
                "language": "en",
                "topic": "billing",
                "difficulty": "medium"
            },
            "models": [
                {
                    "model": "bge-m3",
                    "hitAtK": true,
                    "rank": 2,
                    "score": 0.61291766,
                    "retrieved": [
                        {
                            "docId": "d_refund_policy",
                            "score": 0.6439748,
                            "label": "wrong"
                        },
                        {
                            "docId": "d_refund_conditions",
                            "score": 0.61291766,
                            "label": "correct"
                        },
                        {
                            "docId": "d_de_refund",
                            "score": 0.6125152,
                            "label": "wrong"
                        },
                        {
                            "docId": "d_subscription_renewal",
                            "score": 0.50034386,
                            "label": "wrong"
                        },
                        {
                            "docId": "d_password_reset",
                            "score": 0.4972663,
                            "label": "wrong"
                        }
                    ]
                },
                {
                    "model": "mxbai-embed-large",
                    "hitAtK": true,
                    "rank": 2,
                    "score": 0.6468601,
                    "retrieved": [
                        {
                            "docId": "d_refund_policy",
                            "score": 0.6862832,
                            "label": "wrong"
                        },
                        {
                            "docId": "d_refund_conditions",
                            "score": 0.6468601,
                            "label": "correct"
                        },
                        {
                            "docId": "d_subscription_cancel",
                            "score": 0.53319716,
                            "label": "wrong"
                        },
                        {
                            "docId": "d_subscription_renewal",
                            "score": 0.52395797,
                            "label": "wrong"
                        },
                        {
                            "docId": "d_shipping_time",
                            "score": 0.45224586,
                            "label": "wrong"
                        }
                    ]
                }
            ]
        },
        {
            "queryId": "q_003",
            "text": "I forgot my password, how do I log in again?",
            "goldDocumentIds": [
                "d_password_reset"
            ],
            "sliceInfo": {
                "language": "en",
                "topic": "account",
                "difficulty": "easy"
            },
            "models": [
                {
                    "model": "bge-m3",
                    "hitAtK": true,
                    "rank": 1,
                    "score": 0.7243708,
                    "retrieved": [
                        {
                            "docId": "d_password_reset",
                            "score": 0.7243708,
                            "label": "correct"
                        },
                        {
                            "docId": "d_de_password_reset",
                            "score": 0.69309103,
                            "label": "wrong"
                        },
                        {
                            "docId": "d_change_email",
                            "score": 0.52246827,
                            "label": "wrong"
                        },
                        {
                            "docId": "d_subscription_renewal",
                            "score": 0.47427145,
                            "label": "wrong"
                        },
                        {
                            "docId": "d_refund_policy",
                            "score": 0.4687919,
                            "label": "wrong"
                        }
                    ]
                },
                {
                    "model": "mxbai-embed-large",
                    "hitAtK": true,
                    "rank": 1,
                    "score": 0.82242453,
                    "retrieved": [
                        {
                            "docId": "d_password_reset",
                            "score": 0.82242453,
                            "label": "correct"
                        },
                        {
                            "docId": "d_de_password_reset",
                            "score": 0.5566561,
                            "label": "wrong"
                        },
                        {
                            "docId": "d_change_email",
                            "score": 0.4857188,
                            "label": "wrong"
                        },
                        {
                            "docId": "d_subscription_cancel",
                            "score": 0.39855325,
                            "label": "wrong"
                        },
                        {
                            "docId": "d_refund_policy",
                            "score": 0.38958374,
                            "label": "wrong"
                        }
                    ]
                }
            ]
        },
        {
            "queryId": "q_004",
            "text": "Where can I change the email address of my account?",
            "goldDocumentIds": [
                "d_change_email"
            ],
            "sliceInfo": {
                "language": "en",
                "topic": "account",
                "difficulty": "medium"
            },
            "models": [
                {
                    "model": "bge-m3",
                    "hitAtK": true,
                    "rank": 1,
                    "score": 0.8012343,
                    "retrieved": [
                        {
                            "docId": "d_change_email",
                            "score": 0.8012343,
                            "label": "correct"
                        },
                        {
                            "docId": "d_password_reset",
                            "score": 0.633193,
                            "label": "wrong"
                        },
                        {
                            "docId": "d_de_password_reset",
                            "score": 0.55078316,
                            "label": "wrong"
                        },
                        {
                            "docId": "d_refund_policy",
                            "score": 0.51058716,
                            "label": "wrong"
                        },
                        {
                            "docId": "d_subscription_cancel",
                            "score": 0.4854387,
                            "label": "wrong"
                        }
                    ]
                },
                {
                    "model": "mxbai-embed-large",
                    "hitAtK": true,
                    "rank": 1,
                    "score": 0.8382517,
                    "retrieved": [
                        {
                            "docId": "d_change_email",
                            "score": 0.8382517,
                            "label": "correct"
                        },
                        {
                            "docId": "d_password_reset",
                            "score": 0.6095418,
                            "label": "wrong"
                        },
                        {
                            "docId": "d_de_password_reset",
                            "score": 0.5138968,
                            "label": "wrong"
                        },
                        {
                            "docId": "d_subscription_cancel",
                            "score": 0.50348014,
                            "label": "wrong"
                        },
                        {
                            "docId": "d_refund_policy",
                            "score": 0.4756969,
                            "label": "wrong"
                        }
                    ]
                }
            ]
        },
        {
            "queryId": "q_005",
            "text": "How do I cancel my subscription so it doesn't renew?",
            "goldDocumentIds": [
                "d_subscription_cancel"
            ],
            "sliceInfo": {
                "language": "en",
                "topic": "subscription",
                "difficulty": "easy"
            },
            "models": [
                {
                    "model": "bge-m3",
                    "hitAtK": true,
                    "rank": 1,
                    "score": 0.6690471,
                    "retrieved": [
                        {
                            "docId": "d_subscription_cancel",
                            "score": 0.6690471,
                            "label": "correct"
                        },
                        {
                            "docId": "d_subscription_renewal",
                            "score": 0.6575418,
                            "label": "wrong"
                        },
                        {
                            "docId": "d_de_password_reset",
                            "score": 0.49897397,
                            "label": "wrong"
                        },
                        {
                            "docId": "d_password_reset",
                            "score": 0.47166312,
                            "label": "wrong"
                        },
                        {
                            "docId": "d_refund_policy",
                            "score": 0.4565726,
                            "label": "wrong"
                        }
                    ]
                },
                {
                    "model": "mxbai-embed-large",
                    "hitAtK": true,
                    "rank": 1,
                    "score": 0.7950443,
                    "retrieved": [
                        {
                            "docId": "d_subscription_cancel",
                            "score": 0.7950443,
                            "label": "correct"
                        },
                        {
                            "docId": "d_subscription_renewal",
                            "score": 0.7321958,
                            "label": "wrong"
                        },
                        {
                            "docId": "d_refund_policy",
                            "score": 0.52736634,
                            "label": "wrong"
                        },
                        {
                            "docId": "d_change_email",
                            "score": 0.5097115,
                            "label": "wrong"
                        },
                        {
                            "docId": "d_password_reset",
                            "score": 0.45332727,
                            "label": "wrong"
                        }
                    ]
                }
            ]
        },
        {
            "queryId": "q_006",
            "text": "Will my subscription automatically renew every month?",
            "goldDocumentIds": [
                "d_subscription_renewal"
            ],
            "sliceInfo": {
                "language": "en",
                "topic": "subscription",
                "difficulty": "easy"
            },
            "models": [
                {
                    "model": "bge-m3",
                    "hitAtK": true,
                    "rank": 1,
                    "score": 0.71742284,
                    "retrieved": [
                        {
                            "docId": "d_subscription_renewal",
                            "score": 0.71742284,
                            "label": "correct"
                        },
                        {
                            "docId": "d_subscription_cancel",
                            "score": 0.5525523,
                            "label": "wrong"
                        },
                        {
                            "docId": "d_change_email",
                            "score": 0.4479097,
                            "label": "wrong"
                        },
                        {
                            "docId": "d_password_reset",
                            "score": 0.43224227,
                            "label": "wrong"
                        },
                        {
                            "docId": "d_de_password_reset",
                            "score": 0.4122409,
                            "label": "wrong"
                        }
                    ]
                },
                {
                    "model": "mxbai-embed-large",
                    "hitAtK": true,
                    "rank": 1,
                    "score": 0.78316444,
                    "retrieved": [
                        {
                            "docId": "d_subscription_renewal",
                            "score": 0.78316444,
                            "label": "correct"
                        },
                        {
                            "docId": "d_subscription_cancel",
                            "score": 0.68070364,
                            "label": "wrong"
                        },
                        {
                            "docId": "d_change_email",
                            "score": 0.4638621,
                            "label": "wrong"
                        },
                        {
                            "docId": "d_password_reset",
                            "score": 0.43513978,
                            "label": "wrong"
                        },
                        {
                            "docId": "d_refund_policy",
                            "score": 0.43389165,
                            "label": "wrong"
                        }
                    ]
                }
            ]
        },
        {
            "queryId": "q_007",
            "text": "How long does shipping take with standard delivery?",
            "goldDocumentIds": [
                "d_shipping_time"
            ],
            "sliceInfo": {
                "language": "en",
                "topic": "shipping",
                "difficulty": "easy"
            },
            "models": [
                {
                    "model": "bge-m3",
                    "hitAtK": true,
                    "rank": 1,
                    "score": 0.7737397,
                    "retrieved": [
                        {
                            "docId": "d_shipping_time",
                            "score": 0.7737397,
                            "label": "correct"
                        },
                        {
                            "docId": "d_shipping_countries",
                            "score": 0.5188129,
                            "label": "wrong"
                        },
                        {
                            "docId": "d_refund_policy",
                            "score": 0.49053577,
                            "label": "wrong"
                        },
                        {
                            "docId": "d_de_refund",
                            "score": 0.4852541,
                            "label": "wrong"
                        },
                        {
                            "docId": "d_refund_conditions",
                            "score": 0.48475367,
                            "label": "wrong"
                        }
                    ]
                },
                {
                    "model": "mxbai-embed-large",
                    "hitAtK": true,
                    "rank": 1,
                    "score": 0.87739795,
                    "retrieved": [
                        {
                            "docId": "d_shipping_time",
                            "score": 0.87739795,
                            "label": "correct"
                        },
                        {
                            "docId": "d_refund_policy",
                            "score": 0.53694594,
                            "label": "wrong"
                        },
                        {
                            "docId": "d_refund_conditions",
                            "score": 0.52187467,
                            "label": "wrong"
                        },
                        {
                            "docId": "d_shipping_countries",
                            "score": 0.51732516,
                            "label": "wrong"
                        },
                        {
                            "docId": "d_subscription_renewal",
                            "score": 0.44410434,
                            "label": "wrong"
                        }
                    ]
                }
            ]
        },
        {
            "queryId": "q_008",
            "text": "Do you ship to other European countries?",
            "goldDocumentIds": [
                "d_shipping_countries"
            ],
            "sliceInfo": {
                "language": "en",
                "topic": "shipping",
                "difficulty": "medium"
            },
            "models": [
                {
                    "model": "bge-m3",
                    "hitAtK": true,
                    "rank": 1,
                    "score": 0.76745474,
                    "retrieved": [
                        {
                            "docId": "d_shipping_countries",
                            "score": 0.76745474,
                            "label": "correct"
                        },
                        {
                            "docId": "d_shipping_time",
                            "score": 0.55650723,
                            "label": "wrong"
                        },
                        {
                            "docId": "d_refund_conditions",
                            "score": 0.43790555,
                            "label": "wrong"
                        },
                        {
                            "docId": "d_de_refund",
                            "score": 0.40644848,
                            "label": "wrong"
                        },
                        {
                            "docId": "d_refund_policy",
                            "score": 0.39430547,
                            "label": "wrong"
                        }
                    ]
                },
                {
                    "model": "mxbai-embed-large",
                    "hitAtK": true,
                    "rank": 1,
                    "score": 0.7964292,
                    "retrieved": [
                        {
                            "docId": "d_shipping_countries",
                            "score": 0.7964292,
                            "label": "correct"
                        },
                        {
                            "docId": "d_shipping_time",
                            "score": 0.54442537,
                            "label": "wrong"
                        },
                        {
                            "docId": "d_refund_conditions",
                            "score": 0.5289521,
                            "label": "wrong"
                        },
                        {
                            "docId": "d_refund_policy",
                            "score": 0.45559543,
                            "label": "wrong"
                        },
                        {
                            "docId": "d_subscription_renewal",
                            "score": 0.40904072,
                            "label": "wrong"
                        }
                    ]
                }
            ]
        },
        {
            "queryId": "q_009",
            "text": "Wie kann ich eine Rückerstattung beantragen?",
            "goldDocumentIds": [
                "d_de_refund"
            ],
            "sliceInfo": {
                "language": "de",
                "topic": "billing",
                "difficulty": "easy"
            },
            "models": [
                {
                    "model": "bge-m3",
                    "hitAtK": true,
                    "rank": 1,
                    "score": 0.7110466,
                    "retrieved": [
                        {
                            "docId": "d_de_refund",
                            "score": 0.7110466,
                            "label": "correct"
                        },
                        {
                            "docId": "d_refund_policy",
                            "score": 0.6497536,
                            "label": "wrong"
                        },
                        {
                            "docId": "d_refund_conditions",
                            "score": 0.5508606,
                            "label": "wrong"
                        },
                        {
                            "docId": "d_de_password_reset",
                            "score": 0.52678275,
                            "label": "wrong"
                        },
                        {
                            "docId": "d_password_reset",
                            "score": 0.497258,
                            "label": "wrong"
                        }
                    ]
                },
                {
                    "model": "mxbai-embed-large",
                    "hitAtK": true,
                    "rank": 1,
                    "score": 0.8462684,
                    "retrieved": [
                        {
                            "docId": "d_de_refund",
                            "score": 0.8462684,
                            "label": "correct"
                        },
                        {
                            "docId": "d_de_password_reset",
                            "score": 0.5833379,
                            "label": "wrong"
                        },
                        {
                            "docId": "d_subscription_renewal",
                            "score": 0.39503026,
                            "label": "wrong"
                        },
                        {
                            "docId": "d_refund_policy",
                            "score": 0.3799816,
                            "label": "wrong"
                        },
                        {
                            "docId": "d_refund_conditions",
                            "score": 0.3792654,
                            "label": "wrong"
                        }
                    ]
                }
            ]
        },
        {
            "queryId": "q_010",
            "text": "Ich habe mein Passwort vergessen, was soll ich tun?",
            "goldDocumentIds": [
                "d_de_password_reset"
            ],
            "sliceInfo": {
                "language": "de",
                "topic": "account",
                "difficulty": "easy"
            },
            "models": [
                {
                    "model": "bge-m3",
                    "hitAtK": true,
                    "rank": 1,
                    "score": 0.7138125,
                    "retrieved": [
                        {
                            "docId": "d_de_password_reset",
                            "score": 0.7138125,
                            "label": "correct"
                        },
                        {
                            "docId": "d_password_reset",
                            "score": 0.6992393,
                            "label": "wrong"
                        },
                        {
                            "docId": "d_change_email",
                            "score": 0.52476573,
                            "label": "wrong"
                        },
                        {
                            "docId": "d_refund_policy",
                            "score": 0.47271937,
                            "label": "wrong"
                        },
                        {
                            "docId": "d_de_refund",
                            "score": 0.47142327,
                            "label": "wrong"
                        }
                    ]
                },
                {
                    "model": "mxbai-embed-large",
                    "hitAtK": true,
                    "rank": 1,
                    "score": 0.8102741,
                    "retrieved": [
                        {
                            "docId": "d_de_password_reset",
                            "score": 0.8102741,
                            "label": "correct"
                        },
                        {
                            "docId": "d_de_refund",
                            "score": 0.57938576,
                            "label": "wrong"
                        },
                        {
                            "docId": "d_password_reset",
                            "score": 0.5167024,
                            "label": "wrong"
                        },
                        {
                            "docId": "d_subscription_cancel",
                            "score": 0.42861205,
                            "label": "wrong"
                        },
                        {
                            "docId": "d_subscription_renewal",
                            "score": 0.4163365,
                            "label": "wrong"
                        }
                    ]
                }
            ]
        }
    ]
}
  const handleRun = async () => {
    setStatus("loading");
    try {
      // Build metrics array based on switch states
      const metrics: string[] = [];
      if (metricHitAtK) metrics.push("hit_at_k");
      if (metricMrr) metrics.push("mrr");
      if (metricNdcg) metrics.push("ndcg");

      const res = await compareRunRequest({
        datasetId: selectedDataset?.id ?? "",
        modelNames: selectedModels,
        topK: 5,
        metrics,
      });
      setResult(res);
      // setResult(mockResult);
      setStatus("success");
      setTimeout(() => {
        resultRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "start",
        });
    }, 100);
    } catch (err) {
      console.error(err);
      setStatus("error");
    }
  };


  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-200">
            Select Dataset
          </label>
          <select value={selectedDataset?.id} onChange={(e) => setSelectedDataset(datasets.find((dataset) => dataset.id === e.target.value) ?? null)} className="w-full px-3 py-2 rounded bg-slate-950/70 border border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500">
            {datasets.map((dataset) => (
              <option key={dataset.id} value={dataset.id}>{dataset.name}</option>
            ))}
          </select>
        </div>
      </div>
      <ModelSelect
        selectedModels={selectedModels}
        onSelectionChange={setSelectedModels}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <p className="text-sm font-medium text-slate-200">
            Evaluation Settings
          </p>
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 space-y-4">
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-sm text-slate-300">Hit@K</span>
              <div className="relative">
                <input
                  type="checkbox"
                  checked={metricHitAtK}
                  onChange={(e) => setMetricHitAtK(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-slate-700 rounded-full peer peer-checked:bg-emerald-500 transition-colors duration-200 ease-in-out peer-focus:ring-2 peer-focus:ring-emerald-500 peer-focus:ring-offset-2 peer-focus:ring-offset-slate-950">
                  <div className={`absolute top-[2px] left-[2px] bg-white w-4 h-4 rounded-full transition-transform duration-200 ease-in-out ${metricHitAtK ? 'translate-x-4' : 'translate-x-0'}`}></div>
                </div>
              </div>
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-sm text-slate-300">MRR</span>
              <div className="relative">
                <input
                  type="checkbox"
                  checked={metricMrr}
                  onChange={(e) => setMetricMrr(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-slate-700 rounded-full peer peer-checked:bg-emerald-500 transition-colors duration-200 ease-in-out peer-focus:ring-2 peer-focus:ring-emerald-500 peer-focus:ring-offset-2 peer-focus:ring-offset-slate-950">
                  <div className={`absolute top-[2px] left-[2px] bg-white w-4 h-4 rounded-full transition-transform duration-200 ease-in-out ${metricMrr ? 'translate-x-4' : 'translate-x-0'}`}></div>
                </div>
              </div>
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-sm text-slate-300">NDCG</span>
              <div className="relative">
                <input
                  type="checkbox"
                  checked={metricNdcg}
                  onChange={(e) => setMetricNdcg(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-slate-700 rounded-full peer peer-checked:bg-emerald-500 transition-colors duration-200 ease-in-out peer-focus:ring-2 peer-focus:ring-emerald-500 peer-focus:ring-offset-2 peer-focus:ring-offset-slate-950">
                  <div className={`absolute top-[2px] left-[2px] bg-white w-4 h-4 rounded-full transition-transform duration-200 ease-in-out ${metricNdcg ? 'translate-x-4' : 'translate-x-0'}`}></div>
                </div>
              </div>
            </label>
          </div>

        </div>
      </div>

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

      {result && (
        <div ref={resultRef} className="rounded-xl border border-indigo-500/10 bg-indigo-500/5 p-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-200">
              Similarity results
            </p>
          </div>
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-2 mt-4">
            {summaryTitles.map((title) => (
              <div key={title} className="rounded-xl border border-indigo-500/20 p-3 space-y-2">
                <div className="text-sm font-medium">{title}@{topK}</div>
                  {result.summary.map((s) => {
                    const value = title === "Hit" ? s.hitAtK : title === "MRR" ? s.mrr : s.ndcg;
                    const percentage = Math.round(value * 100);
                    return (
                      <div key={s.model} className="flex items-center gap-2">
                        <div className="text-sm font-medium min-w-[180px]">{s.model}</div>
                        <div className="flex-1 h-1 bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-emerald-500 transition-all duration-300"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                        <div className="text-[11px] text-slate-400 min-w-[40px] text-right">
                          {value.toFixed(2)}
                        </div>
                      </div>
                    );
                  })}
              </div>
            ))}
          </div>
          <CompareResultsTabs data={result} />

        </div>
      )}
    </div>
  );
}
