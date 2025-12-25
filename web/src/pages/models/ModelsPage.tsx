import { useEffect, useState } from "react";
import { deleteModel, fetchModels } from "../../api/client";
import type { ModelInfo } from "../../types/model.types";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
export function ModelsPage() {
  const [models, setModels] = useState<ModelInfo[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    fetchModels().then((models: ModelInfo[]) => {
      setModels(models);
    }).catch((error) => {
      toast.error(error.message);
    }).finally(() => {
      setLoading(false);
    });
  }, []);

  const handleDeleteModel = (modelName: string) => {
    deleteModel(modelName).then(() => {
      toast.success(`Model ${modelName} deleted`);
      setModels(models.filter((model) => model.name !== modelName));
    }).catch((error: any) => {
      toast.error(error.message);
    }).finally(() => {
      setLoading(false);
    });
  };

    return (
      <div>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">Models</h2>
          <Link to="/models/new" className="bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 text-slate-950 rounded-xl px-4 py-2 text-sm font-medium transition shadow-md">
            Create Model
          </Link>
          </div>
        {loading ? (
          <div className="flex justify-center items-center h-full">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-slate-800"></div>
          </div>
        ) : (
          <table className="w-full border-collapse border border-slate-800 bg-slate-950/70 text-sm">
            <thead>
              <tr>
                <th className="border border-slate-800 p-2">Name</th>
                <th className="border border-slate-800 p-2">Description</th>
                <th className="border border-slate-800 p-2">Dimension</th>
              </tr>
            </thead>
            <tbody>
              {models.map((model) => (
                <tr key={model.name}>
                  <td className="border border-slate-800 p-2">{model.name}</td>
                  <td className="border border-slate-800 p-2">{model.description}</td>
                  <td className="border border-slate-800 p-2">{model.dimension}</td>
                  <td className="border border-slate-800 p-2">
                      <button className="bg-slate-800 text-slate-200 px-3 py-1 rounded-md m-1 text-xs" onClick={() => handleDeleteModel(model.name)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
    </div>
  );
}