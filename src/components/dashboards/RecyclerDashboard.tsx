import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  ClipboardCheck,
  Cpu,
  FileText,
  Recycle,
  ShieldCheck,
} from "lucide-react";
import { useReMobile } from "../../context/ReMobileContext";
import { SAMPLE_DEVICE_IMAGES } from "../../data/seedData";
import { DeviceThumbnail, StatusIndicator } from "../StatusIndicator";
import type { RecyclingProcessRecord } from "../../types/remobile";

const COMPONENT_OPTIONS = [
  "OLED / LCD Display",
  "Logic Board",
  "Camera Module",
  "Aluminum / Titanium Frame",
  "Lithium-Ion Cell (Neutralized)",
  "Copper Charging Coil",
  "Speaker & Taptic Engine",
];

export function RecyclerDashboard() {
  const {
    recyclers,
    activeRecycler,
    setActiveRecyclerId,
    returns,
    processRecyclingDevice,
  } = useReMobile();

  const [tab, setTab] = useState<"queue" | "history">("queue");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [processingType, setProcessingType] =
    useState<RecyclingProcessRecord["processingType"]>("Component Recovery");
  const [selectedComponents, setSelectedComponents] = useState<string[]>([
    "OLED / LCD Display",
    "Camera Module",
    "Copper Charging Coil",
  ]);
  const [recoveredGrams, setRecoveredGrams] = useState(192);
  const [processingNotes, setProcessingNotes] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  const inboundQueue = useMemo(() => {
    return returns.filter((r) =>
      [
        "Received at Collection Centre",
        "Under Inspection",
        "Refurbishment / Recycling",
      ].includes(r.status)
    );
  }, [returns]);

  const completedHistory = useMemo(() => {
    return returns.filter(
      (r) => r.status === "Completed" && Boolean(r.recyclingRecord)
    );
  }, [returns]);

  const activeList = tab === "queue" ? inboundQueue : completedHistory;
  const selectedDevice =
    activeList.find((r) => r.id === selectedId) ?? activeList[0] ?? null;

  const toggleComponent = (comp: string) => {
    setSelectedComponents((prev) =>
      prev.includes(comp) ? prev.filter((c) => c !== comp) : [...prev, comp]
    );
  };

  const handleProcessSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDevice) return;
    processRecyclingDevice(selectedDevice.id, {
      reusableComponents:
        selectedComponents.length > 0
          ? selectedComponents
          : ["Copper Charging Coil"],
      processingType,
      recoveredMaterialGrams: Number(recoveredGrams) || 185,
      processingNotes:
        processingNotes.trim() ||
        `Verified intake and completed ${processingType.toLowerCase()} under ${activeRecycler.authorizationLicense}.`,
    });
    setNotice(
      `${selectedDevice.id} processed as ${processingType}. Recycling Certificate issued to customer.`
    );
    setProcessingNotes("");
  };

  return (
    <div className="space-y-6">
      {/* Facility Header */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-8 p-6 flex flex-col justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span>Authorized Recycling Partner</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono">
                  {activeRecycler.authorizationLicense}
                </span>
                <span aria-hidden="true">·</span>
                <span>{activeRecycler.registrationStatus}</span>
              </div>
              <h2 className="text-2xl font-semibold text-slate-900 mt-1">
                {activeRecycler.facilityName}
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                {activeRecycler.facilityAddress}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-5 pt-2">
              <div>
                <p className="text-xs text-slate-500">Devices Processed</p>
                <p className="text-xl font-semibold text-emerald-700 font-mono tabular-nums">
                  {activeRecycler.devicesProcessed}
                </p>
              </div>
              <div className="h-8 w-px bg-slate-200 hidden sm:block" />
              <div>
                <label className="block text-xs text-slate-500 mb-1">
                  Switch Authorized Facility
                </label>
                <select
                  value={activeRecycler.id}
                  onChange={(e) => setActiveRecyclerId(e.target.value)}
                  className="px-3 py-1.5 text-xs font-medium bg-white border border-slate-300 rounded-lg"
                >
                  {recyclers.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.facilityName}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 relative min-h-[160px] bg-slate-100 border-t lg:border-t-0 lg:border-l border-slate-200">
            <img
              src={SAMPLE_DEVICE_IMAGES.recovery}
              alt="Recovered mobile phone components sorted for recycling"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
        <button
          type="button"
          onClick={() => setTab("queue")}
          className={`px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
            tab === "queue"
              ? "bg-white text-slate-900 shadow-sm"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          Inbound from Collection Centres ({inboundQueue.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("history")}
          className={`px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
            tab === "history"
              ? "bg-white text-slate-900 shadow-sm"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          Digital Processing History ({completedHistory.length})
        </button>
      </div>

      {notice && (
        <div className="px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-900 flex items-center justify-between gap-4">
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="text-xs font-medium text-emerald-800 hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
          <div className="p-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900">
              {tab === "queue"
                ? "Awaiting Recovery & Processing"
                : "Completed Processing Records"}
            </h3>
            <span className="text-xs font-mono text-slate-500 tabular-nums">
              {activeList.length} devices
            </span>
          </div>

          {activeList.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              No devices in this view.
            </div>
          ) : (
            activeList.map((item) => {
              const active = selectedDevice?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`w-full text-left p-4 flex items-start gap-3 transition-colors ${
                    active ? "bg-emerald-50/60" : "hover:bg-slate-50"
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
                      {item.assignedCollectionCentre} · IMEI ••••{item.imeiLast4}
                    </p>
                    <div className="pt-0.5 flex items-center justify-between gap-2">
                      <StatusIndicator status={item.status} />
                      <span className="text-[11px] text-slate-500">
                        {item.processingOutcome}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
          {selectedDevice ? (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-slate-200">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-mono">
                    <span>{selectedDevice.id}</span>
                    <span>·</span>
                    <span>IMEI ••••{selectedDevice.imeiLast4}</span>
                    <span>·</span>
                    <span>QR {selectedDevice.qrVerifiedByCourier ? "Verified" : "Pending"}</span>
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900 mt-1">
                    {selectedDevice.brand} {selectedDevice.model} (
                    {selectedDevice.storageGb} GB)
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Origin Hub: {selectedDevice.assignedCollectionCentre}
                  </p>
                </div>
                <StatusIndicator status={selectedDevice.status} />
              </div>

              {selectedDevice.recyclingRecord ? (
                <div className="space-y-4 p-4 rounded-xl bg-emerald-50/70 border border-emerald-200">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-emerald-900 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                      Digital Processing Report Recorded
                    </span>
                    <span className="text-xs font-mono text-emerald-800">
                      {selectedDevice.certificateId}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="text-slate-500">Outcome:</span>{" "}
                      <span className="font-semibold text-slate-900">
                        {selectedDevice.recyclingRecord.processingType}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500">Recovered Material:</span>{" "}
                      <span className="font-mono font-semibold text-slate-900 tabular-nums">
                        {selectedDevice.recyclingRecord.recoveredMaterialGrams} g
                      </span>
                    </div>
                  </div>
                  <div className="text-xs text-slate-700">
                    <span className="font-medium text-slate-900">
                      Reusable Components:
                    </span>{" "}
                    {selectedDevice.recyclingRecord.reusableComponents.join(", ")}
                  </div>
                  <p className="text-xs text-slate-600">
                    {selectedDevice.recyclingRecord.processingNotes}
                  </p>
                </div>
              ) : (
                <form onSubmit={handleProcessSubmit} className="space-y-5">
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                    <ClipboardCheck className="w-4 h-4 text-emerald-700" />
                    <span>Record Inspection, Component Recovery &amp; Final Processing</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">
                        Processing Outcome
                      </label>
                      <select
                        value={processingType}
                        onChange={(e) =>
                          setProcessingType(
                            e.target.value as RecyclingProcessRecord["processingType"]
                          )
                        }
                        className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                      >
                        <option value="Refurbished">
                          Refurbished (Second-Life Device)
                        </option>
                        <option value="Component Recovery">
                          Component Recovery (Parts Salvage)
                        </option>
                        <option value="Responsible Recycling">
                          Responsible Material Recycling
                        </option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">
                        Recovered Material Mass (grams)
                      </label>
                      <input
                        type="number"
                        min={50}
                        max={400}
                        value={recoveredGrams}
                        onChange={(e) => setRecoveredGrams(Number(e.target.value))}
                        className="w-full px-3 py-2 text-xs font-mono tabular-nums border border-slate-300 rounded-lg"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-2">
                      Categorize Reusable / Recovered Components
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {COMPONENT_OPTIONS.map((comp) => {
                        const checked = selectedComponents.includes(comp);
                        return (
                          <label
                            key={comp}
                            className={`flex items-center gap-2 p-2.5 rounded-lg border text-xs cursor-pointer transition-colors ${
                              checked
                                ? "bg-emerald-50 border-emerald-600 text-emerald-900"
                                : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleComponent(comp)}
                              className="rounded border-slate-300 text-emerald-700"
                            />
                            <span>{comp}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      Processing &amp; Compliance Notes
                    </label>
                    <textarea
                      rows={2}
                      value={processingNotes}
                      onChange={(e) => setProcessingNotes(e.target.value)}
                      placeholder="Document disassembly, battery neutralization, or refurbishment QA certification..."
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                    />
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                    <span className="text-xs text-slate-500 flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                      Authorized under {activeRecycler.authorizationLicense}
                    </span>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg whitespace-nowrap"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Complete &amp; Issue Certificate</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          ) : (
            <div className="py-10 text-center space-y-2">
              <Cpu className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-sm text-slate-500">
                Select a device to verify intake and log processing results.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
