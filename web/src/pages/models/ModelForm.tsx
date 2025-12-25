import { useState } from "react";
import { createModel } from "../../api/client";
import type { ModelInfo } from "../../types/model.types";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

export function ModelForm() {
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState<ModelInfo>({
        name: "",
        dimension: 0,
        description: "",
    });
    const navigate = useNavigate();

    const handleSubmit = () => {
        setLoading(true);
        createModel(formData).then((model: ModelInfo) => {
            toast.success(`Model ${model.name} created`);
            navigate(`/models`);
        }).catch((error: any) => {
            toast.error(error.message);
        }).finally(() => {
            setLoading(false);
        });
    };
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };
    const canSave = () => {
        return formData.name && formData.dimension && formData.description;
    };

    return (
        <div>
            <h2 className="text-xl font-semibold">Create Model</h2>
            <div className="mb-4 space-y-2 w-full md:w-1/2 rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                <label className="block text-sm font-medium text-slate-200">Model Name</label>
                <input type="text" className="w-full rounded-xl bg-slate-950/70 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    id="name" name="name" value={formData.name} onChange={handleChange} />

                <label className="block text-sm font-medium text-slate-200">Model Dimension</label>
                <input type="number" className="w-full rounded-xl bg-slate-950/70 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    id="dimension" name="dimension" value={formData.dimension} onChange={handleChange} />

                <label className="block text-sm font-medium text-slate-200">Model Description</label>
                <input type="text" className="w-full rounded-xl bg-slate-950/70 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    id="description" name="description" value={formData.description} onChange={handleChange} />
            </div>


            <button className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:bg-emerald-500/50 disabled:cursor-not-allowed" onClick={handleSubmit} disabled={loading || !canSave}>Save</button>
        </div>
    );
}