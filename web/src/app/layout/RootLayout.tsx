// src/app/layout/RootLayout.tsx
import { useState } from "react";
import { Outlet, NavLink, useLocation } from "react-router-dom";

const navItems = [
  { to: "/", label: "Playground", subTitle: "Test how different embedding models represent the same text. Designed for quick, interactive exploration." },
  { to: "/compare", label: "Compare", subTitle: "Evaluate multiple embedding models on a labeled dataset and compare their performance" },
  { to: "/models", label: "Models", subTitle: "Registered embedding models available in this lab." },
  { to: "/datasets", label: "Datasets", subTitle: "Datasets available in this lab." },
  { to: "/settings", label: "Settings", subTitle: "Configure the lab settings." },
];

export function RootLayout() {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  
  const activeNavItem = navItems.find((item) => {
    if (item.to === "/") {
      return location.pathname === "/";
    }
    return location.pathname.startsWith(item.to);
  });

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="h-screen max-h-screen overflow-hidden bg-slate-950 text-slate-100 flex relative">
      {/* Mobile backdrop overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={closeSidebar}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed md:static
          top-0 left-0 h-full z-50
          w-60 border-r border-slate-800 bg-slate-950/80 backdrop-blur px-4 py-6 flex flex-col
          transition-transform duration-300 ease-in-out
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
          ${sidebarOpen ? "" : "md:hidden"}
        `}
      >
        <div className="mb-8 flex items-start justify-between">
          <div>
            <h1 className="text-lg font-semibold tracking-tight">
              Embedding Lab
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Evaluate & compare models
            </p>
          </div>
          {/* Close button for mobile */}
          <button
            onClick={closeSidebar}
            className="md:hidden p-1 text-slate-400 hover:text-slate-200 transition-colors"
            aria-label="Close sidebar"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                [
                  "block rounded-lg px-3 py-2 text-sm font-medium transition",
                  isActive
                    ? "bg-emerald-500/10 text-emerald-300 border border-emerald-500/40"
                    : "text-slate-300 hover:bg-slate-800/70 hover:text-slate-100",
                ].join(" ")
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="mt-6 text-[11px] text-slate-500">
          v0.1 Designed for people who are serious about testing.
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 flex flex-col w-full md:w-auto">
        {/* Header */}
        <header className="h-14 border-b border-slate-800 px-6 flex items-center justify-between bg-slate-950/70 backdrop-blur">
          <div className="flex items-center gap-3">
            {/* Menu toggle button */}
            <button
              onClick={toggleSidebar}
              className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 rounded-lg transition-colors"
              aria-label="Toggle sidebar"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </button>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-semibold tracking-tight">
                {activeNavItem?.label || "Embedding Lab"}
              </h2>
              <div className="text-xs text-slate-400">
                {activeNavItem?.subTitle || "Embedding evaluation & model comparison"}
              </div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <div className="flex-1 px-6 py-6 overflow-y-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
