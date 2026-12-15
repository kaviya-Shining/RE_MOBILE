import React, { useMemo, useState } from "react";
import {
  Check,
  CheckCircle2,
  Cpu,
  Info,
  Recycle,
  ShieldCheck,
  Wrench,
  X,
} from "lucide-react";
import { useReMobile } from "../../context/ReMobileContext";
import { SAMPLE_DEVICE_IMAGES, SUPPORTED_OEM_LIST } from "../../data/seedData";
import { DeviceThumbnail, StatusIndicator } from "../StatusIndicator";
import type {
  DeviceCondition,
  InspectionReport,
  ProcessingOutcome,
  ReturnStatus,
} from "../../types/remobile";

export function ManufacturerDashboard() {
  const {
    manufacturers,
    activeManufacturer,
    setActiveManufacturerId,
    recyclers,
    returns,
    manufacturerReviewRequest,
    updateManufacturerInspection,
    updateManufacturerBrands,
    updateManufacturerProfile,
    setActiveView,
  } = useReMobile();

  const [tab, setTab] = useState<"returns" | "brands">("returns");
  const [scope, setScope] = useState<"facility" | "all">("facility");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Assignment state
  const [centreInput, setCentreInput] = useState(
    activeManufacturer.processingCentreName
  );
  const [selectedRecyclerId, setSelectedRecyclerId] = useState(
    recyclers[0]?.id ?? ""
  );

  // Inspection form
  const [inspectorName, setInspectorName] = useState("L. Menon (Lead QA)");
  const [screenStatus, setScreenStatus] =
    useState<InspectionReport["screenStatus"]>("Intact");
  const [batteryHealthPct, setBatteryHealthPct] = useState(86);
  const [hardwareFunctional, setHardwareFunctional] = useState(true);
  const [verifiedCondition, setVerifiedCondition] =
    useState<DeviceCondition>("Good");
  const [technicianNotes, setTechnicianNotes] = useState("");
  const [verifiedPoints, setVerifiedPoints] = useState(720);
  const [outcome, setOutcome] =
    useState<ProcessingOutcome>("Refurbished");
  const [feedback, setFeedback] = useState<string | null>(null);

  // Profile edit
  const [editCentre, setEditCentre] = useState(
    activeManufacturer.processingCentreName
  );
  const [editAddress, setEditAddress] = useState(
    activeManufacturer.processingCentreAddress
  );

  const facilityReturns = useMemo(() => {
    return returns.filter((r) =>
      scope === "facility" ? r.manufacturerId === activeManufacturer.id : true
    );
  }, [returns, scope, activeManufacturer.id]);

  const selectedDevice =
    facilityReturns.find((r) => r.id === selectedId) ??
    facilityReturns[0] ??
    null;

  const monthlyStats = useMemo(() => {
    const total = facilityReturns.length;
    const refurbished = facilityReturns.filter(
      (r) => r.processingOutcome === "Refurbished"
    ).length;
    const recycled = facilityReturns.filter(
      (r) =>
        r.processingOutcome === "Responsible Recycling" ||
        r.processingOutcome === "Component Recovery"
    ).length;
    return { total, refurbished, recycled };
  }, [facilityReturns]);

  const toggleBrand = (brand: string) => {
    const exists = activeManufacturer.brandsSupported.includes(brand);
    const next = exists
      ? activeManufacturer.brandsSupported.filter((b) => b !== brand)
      : [...activeManufacturer.brandsSupported, brand];
    updateManufacturerBrands(activeManufacturer.id, next);
  };

  const handleSaveInspection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDevice) return;
    const nextStatus: ReturnStatus =
      outcome === "Refurbished"
        ? "Completed"
        : "Refurbishment / Recycling";

    updateManufacturerInspection(
      selectedDevice.id,
      {
        inspectorName: inspectorName.trim() || "QA Inspector",
        inspectedAt: new Date().toISOString(),
        screenStatus,
        batteryHealthPct,
        hardwareFunctional,
        verifiedCondition,
        technicianNotes:
          technicianNotes.trim() ||
          `Physical inspection verified (${verifiedCondition}, Battery ${batteryHealthPct}%).`,
        verifiedRewardPoints: Number(verifiedPoints),
      },
      nextStatus,
      outcome
    );
    setFeedback(
      `Inspection saved for ${selectedDevice.id} (${verifiedCondition}).`
    );
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-8 p-6 flex flex-col justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span>Manufacturer Processing Desk</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono">
                  {activeManufacturer.certificationCode}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {activeManufacturer.apiIntegrationReady
                    ? "OEM API Hook Ready"
                    : "Configurable Hub Record"}
                </span>
              </div>
              <h2 className="text-2xl font-semibold text-slate-900 mt-1">
                {activeManufacturer.name}
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                {activeManufacturer.processingCentreName} —{" "}
                {activeManufacturer.processingCentreAddress}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-5 pt-2">
              <div>
                <p className="text-xs text-slate-500">Monthly Volume</p>
                <p className="text-lg font-semibold font-mono tabular-nums text-slate-900">
                  {monthlyStats.total} devices
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Refurbished / Recycled</p>
                <p className="text-lg font-semibold font-mono tabular-nums text-emerald-700">
                  {monthlyStats.refurbished} / {monthlyStats.recycled}
                </p>
              </div>
              <div className="ml-auto">
                <select
                  value={activeManufacturer.id}
                  onChange={(e) => {
                    const id = e.target.value;
                    setActiveManufacturerId(id);
                    const next = manufacturers.find((m) => m.id === id);
                    if (next) {
                      setCentreInput(next.processingCentreName);
                      setEditCentre(next.processingCentreName);
                      setEditAddress(next.processingCentreAddress);
                    }
                  }}
                  className="px-3 py-1.5 text-xs font-medium bg-white border border-slate-300 rounded-lg"
                >
                  {manufacturers.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 relative min-h-[160px] bg-slate-100 border-t lg:border-t-0 lg:border-l border-slate-200">
            <img
              src={SAMPLE_DEVICE_IMAGES.bench}
              alt="Manufacturer technical inspection station"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Configurable OEM Record Note */}
      <div className="px-4 py-2.5 rounded-xl bg-slate-100 border border-slate-200 text-xs text-slate-700 flex items-center gap-2">
        <Info className="w-4 h-4 text-slate-500 shrink-0" />
        <span>
          Manufacturer hubs operate as configurable platform records supporting
          Samsung, Apple, Xiaomi, Vivo, Oppo, OnePlus, and Realme with modular
          API endpoints ready for direct OEM partnerships.
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setTab("returns")}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap ${
                tab === "returns"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600"
              }`}
            >
              Incoming Requests &amp; Inspection
            </button>
            <button
              type="button"
              onClick={() => setTab("brands")}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap ${
                tab === "brands"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600"
              }`}
            >
              Supported Brands &amp; Profile
            </button>
          </div>

          {tab === "returns" && (
            <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => setScope("facility")}
                className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap ${
                  scope === "facility"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600"
                }`}
              >
                This Hub
              </button>
              <button
                type="button"
                onClick={() => setScope("all")}
                className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap ${
                  scope === "all"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600"
                }`}
              >
                All Hubs
              </button>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => setActiveView("ai-evaluation")}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg whitespace-nowrap"
        >
          <Cpu className="w-3.5 h-3.5 text-emerald-700" />
          <span>AI Condition Tool</span>
        </button>
      </div>

      {feedback && (
        <div className="px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center justify-between">
          <span>{feedback}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="font-medium underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {tab === "returns" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
            <div className="p-4 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900">
                Return Queue
              </h3>
              <span className="text-xs font-mono text-slate-500 tabular-nums">
                {facilityReturns.length} items
              </span>
            </div>
            {facilityReturns.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSelectedId(item.id);
                  setFeedback(null);
                  setVerifiedPoints(
                    item.inspectionReport?.verifiedRewardPoints ??
                      item.estimatedRewardPoints
                  );
                }}
                className={`w-full text-left p-4 flex items-start gap-3 transition-colors ${
                  selectedDevice?.id === item.id
                    ? "bg-emerald-50/60"
                    : "hover:bg-slate-50"
                }`}
              >
                <DeviceThumbnail
                  src={item.images[0]}
                  alt={`${item.brand} ${item.model}`}
                />
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-900 truncate">
                      {item.brand} {item.model}
                    </span>
                    <span className="text-xs font-mono text-slate-500 shrink-0">
                      {item.id}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 truncate">
                    {item.customerName} · IMEI ••••{item.imeiLast4} ·{" "}
                    {item.declaredCondition}
                  </p>
                  <StatusIndicator status={item.status} />
                </div>
              </button>
            ))}
          </div>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-6">
            {selectedDevice ? (
              <>
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-slate-200">
                  <div>
                    <div className="text-xs font-mono text-slate-500">
                      {selectedDevice.id} · IMEI ••••{selectedDevice.imeiLast4} ·
                      Age {selectedDevice.deviceAgeMonths} mos
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900 mt-1">
                      {selectedDevice.brand} {selectedDevice.model} (
                      {selectedDevice.storageGb} GB)
                    </h3>
                    <div className="mt-1.5 flex items-center gap-3">
                      <StatusIndicator status={selectedDevice.status} />
                      <span className="text-xs text-slate-500">
                        Outcome: {selectedDevice.processingOutcome}
                      </span>
                    </div>
                  </div>
                  <div className="text-xs text-slate-600">
                    Declared: <strong>{selectedDevice.declaredCondition}</strong>
                  </div>
                </div>

                {/* Accept / Reject & Assign Collection Centre + Authorized Recycler */}
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                  <p className="text-xs font-semibold text-slate-800">
                    Manage Collection Centre &amp; Authorized Recycler Routing
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={centreInput}
                      onChange={(e) => setCentreInput(e.target.value)}
                      placeholder="Collection centre name"
                      className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                    />
                    <select
                      value={selectedRecyclerId}
                      onChange={(e) => setSelectedRecyclerId(e.target.value)}
                      className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                    >
                      {recyclers.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.facilityName}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        manufacturerReviewRequest(
                          selectedDevice.id,
                          true,
                          centreInput,
                          selectedRecyclerId
                        );
                        setFeedback(
                          `Assigned ${selectedDevice.id} to ${centreInput}.`
                        );
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Approve &amp; Assign Facility</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        manufacturerReviewRequest(
                          selectedDevice.id,
                          false,
                          undefined,
                          undefined,
                          "Outside OEM intake policy"
                        );
                        setFeedback(`Rejected ${selectedDevice.id}.`);
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-lg"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Reject Request</span>
                    </button>
                  </div>
                </div>

                {/* Physical Inspection & Categorization Form */}
                <form
                  onSubmit={handleSaveInspection}
                  className="space-y-4 pt-2 border-t border-slate-200"
                >
                  <h4 className="text-sm font-semibold text-slate-900">
                    Physical Inspection &amp; Condition Verification
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Inspector
                      </label>
                      <input
                        type="text"
                        value={inspectorName}
                        onChange={(e) => setInspectorName(e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Screen Status
                      </label>
                      <select
                        value={screenStatus}
                        onChange={(e) =>
                          setScreenStatus(
                            e.target.value as InspectionReport["screenStatus"]
                          )
                        }
                        className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                      >
                        <option value="Intact">Intact</option>
                        <option value="Minor Scratches">Minor Scratches</option>
                        <option value="Cracked / Broken Display">
                          Cracked / Broken Display
                        </option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Verified Condition
                      </label>
                      <select
                        value={verifiedCondition}
                        onChange={(e) =>
                          setVerifiedCondition(
                            e.target.value as DeviceCondition
                          )
                        }
                        className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                      >
                        <option value="Excellent">Excellent</option>
                        <option value="Good">Good</option>
                        <option value="Fair">Fair</option>
                        <option value="Poor">Poor</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Battery Health (%)
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={100}
                        value={batteryHealthPct}
                        onChange={(e) =>
                          setBatteryHealthPct(Number(e.target.value))
                        }
                        className="w-full px-3 py-2 text-xs font-mono tabular-nums border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Refurbishment / Recycling Path
                      </label>
                      <select
                        value={outcome}
                        onChange={(e) =>
                          setOutcome(e.target.value as ProcessingOutcome)
                        }
                        className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                      >
                        <option value="Refurbished">
                          Certified Refurbishment
                        </option>
                        <option value="Component Recovery">
                          Route for Component Recovery
                        </option>
                        <option value="Responsible Recycling">
                          Route for Responsible Recycling
                        </option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Verified Reward Points
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={2000}
                        value={verifiedPoints}
                        onChange={(e) =>
                          setVerifiedPoints(Number(e.target.value))
                        }
                        className="w-full px-3 py-2 text-xs font-mono tabular-nums border border-slate-300 rounded-lg"
                      />
                    </div>
                  </div>

                  <label className="flex items-center gap-2 text-xs text-slate-700">
                    <input
                      type="checkbox"
                      checked={hardwareFunctional}
                      onChange={(e) => setHardwareFunctional(e.target.checked)}
                      className="rounded border-slate-300 text-emerald-700"
                    />
                    <span>Mainboard, cellular modem, and charging pass QA</span>
                  </label>

                  <textarea
                    rows={2}
                    value={technicianNotes}
                    onChange={(e) => setTechnicianNotes(e.target.value)}
                    placeholder="Inspection notes..."
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Wrench className="w-3.5 h-3.5" /> Physical Verification
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Recycle className="w-3.5 h-3.5" /> EPR Compliant
                      </span>
                    </div>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-medium text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Save Inspection &amp; Update Status</span>
                    </button>
                  </div>
                </form>
              </>
            ) : (
              <p className="text-sm text-slate-500">
                Select a return request on the left.
              </p>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h3 className="text-base font-semibold text-slate-900">
              Manage Supported Mobile Brands
            </h3>
            <p className="text-xs text-slate-500">
              Toggle brands handled by {activeManufacturer.name}.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {SUPPORTED_OEM_LIST.map((b) => {
                const active = activeManufacturer.brandsSupported.includes(b);
                return (
                  <button
                    key={b}
                    type="button"
                    onClick={() => toggleBrand(b)}
                    className={`p-3 rounded-lg border text-xs font-medium text-left flex items-center justify-between ${
                      active
                        ? "bg-emerald-50 border-emerald-600 text-emerald-900"
                        : "bg-white border-slate-200 text-slate-600"
                    }`}
                  >
                    <span>{b}</span>
                    {active && <ShieldCheck className="w-3.5 h-3.5" />}
                  </button>
                );
              })}
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateManufacturerProfile(activeManufacturer.id, {
                processingCentreName: editCentre,
                processingCentreAddress: editAddress,
              });
              setFeedback("Manufacturer company profile updated.");
            }}
            className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-4"
          >
            <h3 className="text-base font-semibold text-slate-900">
              Company &amp; Collection Hub Profile
            </h3>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Primary Collection Centre
              </label>
              <input
                type="text"
                value={editCentre}
                onChange={(e) => setEditCentre(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Facility Address
              </label>
              <input
                type="text"
                value={editAddress}
                onChange={(e) => setEditAddress(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg"
            >
              Update Hub Profile
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
