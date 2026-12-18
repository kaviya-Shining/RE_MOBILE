import React, { useMemo, useState } from "react";
import {
  Building2,
  Check,
  ExternalLink,
  KeyRound,
  MapPin,
  Navigation,
  PackageCheck,
  Phone,
  QrCode,
  ShieldCheck,
  Truck,
  X,
} from "lucide-react";
import { useReMobile } from "../../context/ReMobileContext";
import {
  DeviceThumbnail,
  QRCodeBadge,
  StatusIndicator,
} from "../StatusIndicator";
import { getPickupPin } from "../OrderTrackingView";

export function DeliveryPartnerDashboard() {
  const {
    partners,
    activePartner,
    setActivePartnerId,
    returns,
    manufacturers,
    respondToPickup,
    verifyQrAndAdvancePickup,
  } = useReMobile();

  const [tab, setTab] = useState<"active" | "history">("active");
  const [filterMode, setFilterMode] = useState<"mine" | "all">("mine");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [qrInput, setQrInput] = useState("");
  const [actionMsg, setActionMsg] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [showRejectBox, setShowRejectBox] = useState(false);

  const pickupQueue = useMemo(() => {
    const activeSet = new Set([
      "Pickup Requested",
      "Partner Assigned",
      "Pickup Confirmed",
      "Device Collected",
      "In Transit",
    ]);
    const historySet = new Set([
      "Received at Collection Centre",
      "Under Inspection",
      "Refurbishment / Recycling",
      "Completed",
    ]);
    return returns.filter((r) => {
      const inTab =
        tab === "active" ? activeSet.has(r.status) : historySet.has(r.status);
      if (!inTab) return false;
      if (filterMode === "mine") {
        return r.assignedPartnerId === activePartner.id;
      }
      return true;
    });
  }, [returns, tab, filterMode, activePartner.id]);

  const selectedPickup =
    pickupQueue.find((r) => r.id === selectedId) ?? pickupQueue[0] ?? null;

  const targetManufacturer = manufacturers.find(
    (m) => m.id === selectedPickup?.manufacturerId
  );

  const mapsUrl = selectedPickup
    ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
        `${selectedPickup.pickupAddress}, ${selectedPickup.pickupCity} ${selectedPickup.pickupPostalCode}`
      )}`
    : "#";

  const hubMapsUrl = targetManufacturer
    ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
        targetManufacturer.processingCentreAddress
      )}`
    : "#";

  const advance = (
    nextStatus:
      | "Pickup Confirmed"
      | "Device Collected"
      | "In Transit"
      | "Received at Collection Centre",
    note: string
  ) => {
    if (!selectedPickup) return;
    const res = verifyQrAndAdvancePickup(
      selectedPickup.id,
      qrInput,
      nextStatus,
      note
    );
    setActionMsg({ ok: res.ok, text: res.message });
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span>Delivery Partner Console</span>
            <span aria-hidden="true">·</span>
            <span>{activePartner.zone}</span>
            <span aria-hidden="true">·</span>
            <span>{activePartner.vehicleType}</span>
          </div>
          <h2 className="text-2xl font-semibold text-slate-900">
            {activePartner.name}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-5">
          <div>
            <p className="text-xs text-slate-500">Completed Deliveries</p>
            <p className="text-xl font-semibold text-slate-900 font-mono tabular-nums">
              {activePartner.completedPickups}
            </p>
          </div>
          <div className="h-8 w-px bg-slate-200 hidden sm:block" />
          <div>
            <label className="block text-xs text-slate-500 mb-1">
              Switch Partner Profile
            </label>
            <select
              value={activePartner.id}
              onChange={(e) => setActivePartnerId(e.target.value)}
              className="px-3 py-1.5 text-xs font-medium bg-white border border-slate-300 rounded-lg"
            >
              {partners.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.zone})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setTab("active")}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap ${
                tab === "active"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600"
              }`}
            >
              Active Pickups
            </button>
            <button
              type="button"
              onClick={() => setTab("history")}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap ${
                tab === "history"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600"
              }`}
            >
              Delivery History
            </button>
          </div>

          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setFilterMode("mine")}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap ${
                filterMode === "mine"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600"
              }`}
            >
              My Route
            </button>
            <button
              type="button"
              onClick={() => setFilterMode("all")}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap ${
                filterMode === "all"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600"
              }`}
            >
              All Requests
            </button>
          </div>
        </div>
      </div>

      {actionMsg && (
        <div
          className={`px-4 py-3 rounded-xl border text-xs flex items-center justify-between ${
            actionMsg.ok
              ? "bg-emerald-50 border-emerald-200 text-emerald-900"
              : "bg-rose-50 border-rose-200 text-rose-900"
          }`}
        >
          <span>{actionMsg.text}</span>
          <button
            type="button"
            onClick={() => setActionMsg(null)}
            className="font-medium underline"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
          <div className="p-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900">
              {tab === "active" ? "Assigned Pickups" : "Delivered History"}
            </h3>
            <span className="text-xs font-mono text-slate-500 tabular-nums">
              {pickupQueue.length} items
            </span>
          </div>

          {pickupQueue.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              No pickup records in this view.
            </div>
          ) : (
            pickupQueue.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSelectedId(item.id);
                  setQrInput("");
                  setActionMsg(null);
                  setShowRejectBox(false);
                }}
                className={`w-full text-left p-4 flex items-start gap-3 transition-colors ${
                  selectedPickup?.id === item.id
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
                      {item.customerName}
                    </span>
                    <span className="text-xs font-mono text-slate-500 shrink-0">
                      {item.pickupWindow}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 truncate">
                    {item.brand} {item.model} · {item.pickupAddress}
                  </p>
                  <StatusIndicator status={item.status} />
                </div>
              </button>
            ))
          )}
        </div>

        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
          {selectedPickup ? (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-slate-200">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-mono tabular-nums">
                    <span>{selectedPickup.id}</span>
                    <span>·</span>
                    <span>IMEI ••••{selectedPickup.imeiLast4}</span>
                    <span>·</span>
                    <span>Pickup PIN {getPickupPin(selectedPickup)}</span>
                    <span>·</span>
                    <span>{selectedPickup.pickupDate}</span>
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900 mt-1">
                    {selectedPickup.brand} {selectedPickup.model} —{" "}
                    {selectedPickup.customerName}
                  </h3>
                  <div className="mt-1.5">
                    <StatusIndicator status={selectedPickup.status} />
                  </div>
                </div>
                <a
                  href={`tel:${selectedPickup.customerPhone}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 hover:bg-slate-50 rounded-lg whitespace-nowrap shrink-0"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span className="font-mono">{selectedPickup.customerPhone}</span>
                </a>
              </div>

              {/* Courier 5-Step Route Progress Bar */}
              <div className="grid grid-cols-5 gap-2">
                {[
                  { label: "Assigned", activeAt: ["Partner Assigned", "Pickup Confirmed", "Device Collected", "In Transit", "Received at Collection Centre", "Under Inspection", "Refurbishment / Recycling", "Completed"] },
                  { label: "Out for Pickup", activeAt: ["Pickup Confirmed", "Device Collected", "In Transit", "Received at Collection Centre", "Under Inspection", "Refurbishment / Recycling", "Completed"] },
                  { label: "PIN/QR Verified", activeAt: ["Device Collected", "In Transit", "Received at Collection Centre", "Under Inspection", "Refurbishment / Recycling", "Completed"] },
                  { label: "In Transit", activeAt: ["In Transit", "Received at Collection Centre", "Under Inspection", "Refurbishment / Recycling", "Completed"] },
                  { label: "At Hub", activeAt: ["Received at Collection Centre", "Under Inspection", "Refurbishment / Recycling", "Completed"] },
                ].map((step) => {
                  const done = step.activeAt.includes(selectedPickup.status);
                  return (
                    <div key={step.label} className="space-y-1">
                      <div
                        className={`h-1.5 rounded-full ${
                          done ? "bg-emerald-600" : "bg-slate-200"
                        }`}
                      />
                      <p
                        className={`text-[11px] truncate ${
                          done ? "font-semibold text-slate-900" : "text-slate-400"
                        }`}
                      >
                        {step.label}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Navigation & Collection Hub Route */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-emerald-700" />
                      Customer Location
                    </p>
                    <p className="text-sm font-medium text-slate-900 mt-0.5">
                      {selectedPickup.pickupAddress},{" "}
                      {selectedPickup.pickupCity}{" "}
                      {selectedPickup.pickupPostalCode}
                    </p>
                    <p className="text-xs font-mono text-slate-500 mt-0.5 tabular-nums">
                      GPS {selectedPickup.pickupCoordinates.lat.toFixed(4)},{" "}
                      {selectedPickup.pickupCoordinates.lng.toFixed(4)}
                    </p>
                  </div>
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg whitespace-nowrap shrink-0"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    <span>Navigate via Google Maps</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>

                {targetManufacturer && (
                  <div className="pt-2 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                    <span className="text-slate-600">
                      Designated Centre:{" "}
                      <strong className="text-slate-900">
                        {selectedPickup.assignedCollectionCentre}
                      </strong>
                    </span>
                    <a
                      href={hubMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-emerald-700 font-medium hover:underline whitespace-nowrap"
                    >
                      <span>Centre Directions</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                )}
              </div>

              {/* QR Verification & 9-Stage Courier Controls */}
              <div className="space-y-4">
                {selectedPickup.status === "Pickup Requested" && (
                  <div className="space-y-3">
                    <div className="flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => respondToPickup(selectedPickup.id, true)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg"
                      >
                        <Check className="w-4 h-4" />
                        <span>Accept Pickup Request</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowRejectBox((v) => !v)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-lg"
                      >
                        <X className="w-4 h-4" />
                        <span>Reject</span>
                      </button>
                    </div>
                    {showRejectBox && (
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={rejectReason}
                          onChange={(e) => setRejectReason(e.target.value)}
                          placeholder="Reason for rejecting..."
                          className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            respondToPickup(
                              selectedPickup.id,
                              false,
                              rejectReason
                            );
                            setShowRejectBox(false);
                          }}
                          className="px-4 py-2 text-xs font-medium text-white bg-rose-700 rounded-lg"
                        >
                          Confirm Reject
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {selectedPickup.status === "Partner Assigned" && (
                  <button
                    type="button"
                    onClick={() =>
                      advance(
                        "Pickup Confirmed",
                        `Pickup window confirmed by ${activePartner.name}; courier heading to customer.`
                      )
                    }
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg"
                  >
                    <Check className="w-4 h-4" />
                    <span>Confirm Pickup &amp; Generate Dispatch Pass</span>
                  </button>
                )}

                {selectedPickup.status === "Pickup Confirmed" && (
                  <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1">
                        <p className="text-xs font-semibold text-slate-900 flex items-center gap-1.5">
                          <QrCode className="w-4 h-4 text-emerald-700" />
                          Doorstep QR / 4-Digit Pickup PIN Verification
                        </p>
                        <p className="text-xs text-slate-500">
                          Ask customer for their 4-digit Pickup PIN or scan the QR pass before sealing the device in an ESD pouch.
                        </p>
                        <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] text-slate-600">
                          <span className="inline-flex items-center gap-1">
                            <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                            Data wipe attested
                          </span>
                          <span className="inline-flex items-center gap-1 font-mono">
                            <KeyRound className="w-3.5 h-3.5 text-emerald-700" />
                            IMEI ••••{selectedPickup.imeiLast4}
                          </span>
                        </div>
                      </div>
                      <QRCodeBadge value={selectedPickup.qrToken} size={64} />
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={qrInput}
                        onChange={(e) => setQrInput(e.target.value)}
                        placeholder={`Enter 4-digit PIN (${getPickupPin(selectedPickup)}) or QR token`}
                        className="flex-1 px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg bg-white"
                      />
                      <button
                        type="button"
                        onClick={() => setQrInput(getPickupPin(selectedPickup))}
                        className="px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg whitespace-nowrap"
                      >
                        Use Pickup PIN ({getPickupPin(selectedPickup)})
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          advance(
                            "Device Collected",
                            `Doorstep PIN/QR verified and device sealed in ESD pouch.`
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg whitespace-nowrap"
                      >
                        <PackageCheck className="w-4 h-4" />
                        <span>Verify &amp; Collect</span>
                      </button>
                    </div>
                  </div>
                )}

                {selectedPickup.status === "Device Collected" && (
                  <button
                    type="button"
                    onClick={() =>
                      advance(
                        "In Transit",
                        `Device in transit to ${selectedPickup.assignedCollectionCentre}.`
                      )
                    }
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg"
                  >
                    <Truck className="w-4 h-4" />
                    <span>Update Status: In Transit to Collection Centre</span>
                  </button>
                )}

                {selectedPickup.status === "In Transit" && (
                  <button
                    type="button"
                    onClick={() =>
                      advance(
                        "Received at Collection Centre",
                        `Delivered to ${selectedPickup.assignedCollectionCentre} intake desk.`
                      )
                    }
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg"
                  >
                    <Building2 className="w-4 h-4" />
                    <span>Confirm Delivery at Collection Centre</span>
                  </button>
                )}

                {[
                  "Received at Collection Centre",
                  "Under Inspection",
                  "Refurbishment / Recycling",
                  "Completed",
                ].includes(selectedPickup.status) && (
                  <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
                    Handover confirmed at{" "}
                    <strong>{selectedPickup.assignedCollectionCentre}</strong>.
                    Current status: <strong>{selectedPickup.status}</strong>.
                  </div>
                )}
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-500">
              Select a pickup request to view route navigation and QR actions.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
