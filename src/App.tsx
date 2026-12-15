import React, { useState } from "react";
import {
  BarChart3,
  Cpu,
  Factory,
  Home,
  Leaf,
  Menu,
  Recycle,
  RotateCcw,
  Smartphone,
  Truck,
  X,
} from "lucide-react";
import { ReMobileProvider, useReMobile } from "./context/ReMobileContext";
import { LandingPage } from "./components/LandingPage";
import { CustomerDashboard } from "./components/dashboards/CustomerDashboard";
import { DeliveryPartnerDashboard } from "./components/dashboards/DeliveryPartnerDashboard";
import { ManufacturerDashboard } from "./components/dashboards/ManufacturerDashboard";
import { RecyclerDashboard } from "./components/dashboards/RecyclerDashboard";
import { AdminDashboard } from "./components/dashboards/AdminDashboard";
import { EnvironmentalImpactDashboard } from "./components/dashboards/EnvironmentalImpactDashboard";
import { AIEvaluationDashboard } from "./components/dashboards/AIEvaluationDashboard";
import type { WorkspaceView } from "./types/remobile";

const NAV_ITEMS: {
  id: Exclude<WorkspaceView, "landing">;
  label: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: "customer",
    label: "Customer",
    subtitle: "Register, wipe & track",
    icon: Smartphone,
  },
  {
    id: "delivery",
    label: "Delivery Partner",
    subtitle: "QR scan, route & drop",
    icon: Truck,
  },
  {
    id: "manufacturer",
    label: "Manufacturer",
    subtitle: "OEM intake & inspection",
    icon: Factory,
  },
  {
    id: "recycler",
    label: "Recycling Partner",
    subtitle: "Recovery & certificates",
    icon: Recycle,
  },
  {
    id: "admin",
    label: "Admin",
    subtitle: "Fleet, users & complaints",
    icon: BarChart3,
  },
  {
    id: "impact",
    label: "Eco Impact",
    subtitle: "Measured vs. estimated",
    icon: Leaf,
  },
  {
    id: "ai-evaluation",
    label: "AI Evaluation",
    subtitle: "Preliminary condition check",
    icon: Cpu,
  },
];

function WorkspaceLayout() {
  const { activeView, setActiveView, returns, resetDemoData } = useReMobile();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (activeView === "landing") {
    return <LandingPage />;
  }

  const currentNav =
    NAV_ITEMS.find((n) => n.id === activeView) ?? NAV_ITEMS[0];

  const handleSelectView = (id: WorkspaceView) => {
    setActiveView(id);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white border-r border-slate-200">
        <div className="h-16 px-5 flex items-center gap-2.5 border-b border-slate-200">
          <button
            type="button"
            onClick={() => handleSelectView("landing")}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="w-8 h-8 rounded-lg bg-emerald-700 text-white flex items-center justify-center shrink-0">
              <Recycle className="w-4 h-4" />
            </div>
            <span className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap">
              RE-MOBILE
            </span>
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          <button
            type="button"
            onClick={() => handleSelectView("landing")}
            className="w-full text-left px-3 py-2 rounded-lg flex items-center gap-3 text-slate-600 hover:bg-slate-50 hover:text-slate-900 mb-2"
          >
            <Home className="w-4 h-4 text-slate-400 shrink-0" />
            <span className="text-sm font-medium">Home Overview</span>
          </button>

          <p className="px-3 py-1.5 text-xs font-medium text-slate-400">
            Role &amp; Analytics Modules
          </p>
          {NAV_ITEMS.map((item) => {
            const active = activeView === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectView(item.id)}
                className={`w-full text-left px-3 py-2.5 rounded-lg flex items-center gap-3 transition-colors ${
                  active
                    ? "bg-emerald-50 text-emerald-900"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    active ? "text-emerald-700" : "text-slate-400"
                  }`}
                />
                <div className="min-w-0">
                  <p className="text-sm font-medium leading-tight truncate">
                    {item.label}
                  </p>
                  <p className="text-[11px] text-slate-500 truncate mt-0.5">
                    {item.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 space-y-3">
          <div className="text-xs text-slate-500 flex items-center justify-between">
            <span>Registered Devices</span>
            <span className="font-mono font-semibold text-slate-900 tabular-nums">
              {returns.length}
            </span>
          </div>
          <button
            type="button"
            onClick={resetDemoData}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Sample Data</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] bg-white h-full border-r border-slate-200 flex flex-col">
            <div className="h-14 px-4 flex items-center justify-between border-b border-slate-200">
              <span className="font-display text-base font-bold text-slate-900">
                RE-MOBILE
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation"
                className="p-2 text-slate-500 hover:text-slate-900"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
              <button
                type="button"
                onClick={() => handleSelectView("landing")}
                className="w-full text-left px-3 py-2.5 rounded-lg flex items-center gap-3 text-slate-600 hover:bg-slate-50"
              >
                <Home className="w-4 h-4 text-slate-400" />
                <span className="text-sm font-medium">Home Overview</span>
              </button>
              {NAV_ITEMS.map((item) => {
                const active = activeView === item.id;
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectView(item.id)}
                    className={`w-full text-left px-3 py-2.5 rounded-lg flex items-center gap-3 ${
                      active
                        ? "bg-emerald-50 text-emerald-900"
                        : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        active ? "text-emerald-700" : "text-slate-400"
                      }`}
                    />
                    <span className="text-sm font-medium">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <button
                type="button"
                onClick={() => handleSelectView("landing")}
                className="text-slate-400 hover:text-slate-700 hidden sm:inline whitespace-nowrap"
              >
                RE-MOBILE
              </button>
              <span className="text-slate-300 hidden sm:inline">/</span>
              <h1 className="font-display font-semibold text-slate-900 truncate">
                {currentNav.label} Dashboard
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {activeView !== "ai-evaluation" ? (
              <button
                type="button"
                onClick={() => setActiveView("ai-evaluation")}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Cpu className="w-3.5 h-3.5" />
                <span>AI Evaluation</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setActiveView("customer")}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Customer Portal</span>
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {activeView === "customer" && <CustomerDashboard />}
          {activeView === "delivery" && <DeliveryPartnerDashboard />}
          {activeView === "manufacturer" && <ManufacturerDashboard />}
          {activeView === "recycler" && <RecyclerDashboard />}
          {activeView === "admin" && <AdminDashboard />}
          {activeView === "impact" && <EnvironmentalImpactDashboard />}
          {activeView === "ai-evaluation" && <AIEvaluationDashboard />}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ReMobileProvider>
      <WorkspaceLayout />
    </ReMobileProvider>
  );
}
