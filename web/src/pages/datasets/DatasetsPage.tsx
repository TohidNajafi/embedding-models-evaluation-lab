import { useEffect, useState } from "react";
import { deleteDataset, fetchDatasets } from "../../api/client";
import type { DatasetInfo } from "../../types/dataset.types";
import { Link } from "react-router-dom";
export function DatasetsPage() {
  const [datasets, setDatasets] = useState<DatasetInfo[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    fetchDatasets().then((datasets) => {
      console.log(datasets);
      setDatasets(datasets);
    }).catch((error) => {
      console.error(error);
    }).finally(() => {
      setLoading(false);
    });
  }, []);

  const handleDeleteDataset = (datasetId: string) => {
    console.log(`Delete dataset ${datasetId}`);
    deleteDataset(datasetId).then(() => {
      console.log(`Dataset ${datasetId} deleted`);
      
      setDatasets(datasets.filter((dataset) => dataset.id !== datasetId));
    }).catch((error: any) => {
      console.error(error);
    }).finally(() => {
      setLoading(false);
    });
  };

  const handleReindexDataset = (datasetId: string) => {
    console.log(`Reindex dataset ${datasetId}`);
  };

  const handleDownloadDataset = (datasetId: string) => {
    console.log(`View dataset ${datasetId}`);
  };

    return (
      <div>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">Datasets</h2>
          <Link to="/datasets/new" className="bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 text-slate-950 rounded-xl px-4 py-2 text-sm font-medium transition shadow-md">
            Create Dataset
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
                <th className="border border-slate-800 p-2">Number of Queries</th>
                <th className="border border-slate-800 p-2">Number of Documents</th>
                <th className="border border-slate-800 p-2">Languages</th>
                <th className="border border-slate-800 p-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {datasets.map((dataset) => (
                <tr key={dataset.id}>
                  <td className="border border-slate-800 p-2">{dataset.name}</td>
                  <td className="border border-slate-800 p-2">{dataset.description}</td>
                  <td className="border border-slate-800 p-2">{dataset.numQueries}</td>
                  <td className="border border-slate-800 p-2">{dataset.numDocuments}</td>
                  <td className="border border-slate-800 p-2">{dataset.languages.join(", ")}</td>
                  <td className="border border-slate-800 p-2">
                    <Link to={`/datasets/${dataset.id}/edit`} className="bg-slate-800 text-slate-200 px-3 py-1 rounded-md m-1 text-xs">
                      Edit
                    </Link>
                    <button className="bg-slate-800 text-slate-200 px-3 py-1 rounded-md m-1 text-xs" onClick={() => handleDeleteDataset(dataset.id)}>
                      Delete
                    </button>
                    <button className="bg-slate-800 text-slate-200 px-3 py-1 rounded-md m-1 text-xs" onClick={() => handleReindexDataset(dataset.id)}>
                      Reindex
                    </button>
                    <button className="bg-slate-800 text-slate-200 px-3 py-1 rounded-md m-1 text-xs" onClick={() => handleDownloadDataset(dataset.id)}>
                      Download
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