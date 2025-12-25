// src/app/router.tsx
import { createBrowserRouter } from "react-router-dom";
import { RootLayout } from "./layout/RootLayout";
import { PlaygroundPage } from "../pages/playground/PlaygroundPage";
import { ComparePage } from "../pages/compare/ComparePage";
import { ModelsPage } from "../pages/models/ModelsPage";
import { DatasetsPage } from "../pages/datasets/DatasetsPage";
import { SettingsPage } from "../pages/settings/SettingsPage";
import { DatasetEditorPage } from "../pages/datasets/DatasetEditorPage";
import { ModelForm } from "../pages/models/ModelForm";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <RootLayout />,
    children: [
      {
        index: true,
        element: <PlaygroundPage />,
      },
      {
        path: "compare",
        element: <ComparePage />,
      },
      {
        path: "models",
        element: <ModelsPage />,
      },
      {
        path: "models/new",
        element: <ModelForm />,
      },
      {
        path: "datasets",
        element: <DatasetsPage />,
      },
      {
        path: "datasets/new",
        element: <DatasetEditorPage />,
      },
      {
        path: "datasets/:id/edit",
        element: <DatasetEditorPage />,
      },
      {
        path: "settings",
        element: <SettingsPage />,
      },
    ],
  },
]);
