import React, { useState } from "react";
import {
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Download,
  ExternalLink,
  Factory,
  KeyRound,
  MapPin,
  PackageCheck,
  Phone,
  Recycle,
  ShieldCheck,
  Star,
  Truck,
  XCircle,
} from "lucide-react";
import type { DeliveryPartner, ReturnRequest } from "../types/remobile";
import { DeviceThumbnail, QRCodeBadge, StatusIndicator } from "./StatusIndicator";

export function getPickupPin(req: ReturnRequest): string {
  const digits = req.id.replace(/\D/g, "");
  return digits.slice(-4).padStart(4, "0");
}

const MAJOR_MILESTONES = [
  {
    key: "requested",
    label: "Pickup Requested",
    shortLabel: "Requested",
    stages: ["Pickup Requested"],
  },
  {
    key: "assigned",
    label: "Agent Assigned",
    shortLabel: "Confirmed",
    stages: ["Partner Assigned", "Pickup Confirmed"],
  },
  {
    key: "collected",
    label: "Picked Up",
    shortLabel: "Picked Up",
    stages: ["Device Collected", "In Transit"],
  },
  {
    key: "hub",
    label: "At Collection Hub",
    shortLabel: "At Hub",
    stages: ["Received at Collection Centre", "Under Inspection", "Refurbishment / Recycling"],
  },
  {
    key: "completed",
    label: "Completed",
    shortLabel: "Completed",
    stages: ["Completed"],
  },
] as const;

const ALL_9_STAGES = [
  "Pickup Requested",
  "Partner Assigned",
  "Pickup Confirmed",
  "Device Collected",
  "In Transit",
  "Received at Collection Centre",
  "Under Inspection",
  "Refurbishment / Recycling",
  "Completed",
];

function getMilestoneIndex(status: ReturnRequest["status"]): number {
  if (status === "Request Rejected") return -1;
  const idx = MAJOR_MILESTONES.findIndex((m) =>
    (m.stages as readonly string[]).includes(status)
  );
  return idx >= 0 ? idx : 0;
}

function getStageOrder(status: ReturnRequest["status"]): number {
  const idx = ALL_9_STAGES.indexOf(status);
  return idx >= 0 ? idx : 0;
}

function getHeadlineCopy(req: ReturnRequest): {
  title: string;
  subtitle: string;
} {
  switch (req.status) {
    case "Pickup Requested":
      return {
        title: `Pickup scheduled for ${req.pickupDate} (${req.pickupWindow})`,
        subtitle: "Matching your pickup slot with a verified local collection executive.",
      };
    case "Partner Assigned":
      return {
        title: `Pickup agent assigned · ${req.pickupDate} (${req.pickupWindow})`,
        subtitle: `${req.assignedPartnerName || "Assigned Executive"} will confirm before heading to your doorstep.`,
      };
    case "Pickup Confirmed":
      return {
        title: `Out for pickup · Arriving ${req.pickupWindow}`,
        subtitle: "Keep your wiped phone and 4-digit Pickup PIN / QR pass ready for doorstep verification.",
      };
    case "Device Collected":
      return {
        title: "Device picked up · Sealed in ESD transit pouch",
        subtitle: `Collected from ${req.pickupAddress}. Preparing dispatch to ${req.assignedCollectionCentre}.`,
      };
    case "In Transit":
      return {
        title: `In transit to ${req.assignedCollectionCentre}`,
        subtitle: "Your handset is moving along the verified courier hub corridor.",
      };
    case "Received at Collection Centre":
      return {
        title: `Arrived at ${req.assignedCollectionCentre}`,
        subtitle: "Logged at intake desk and queued for manufacturer hardware inspection.",
      };
    case "Under Inspection":
      return {
        title: "Under physical bench inspection",
        subtitle: "Technicians are verifying screen, battery health, and reusable components.",
      };
    case "Refurbishment / Recycling":
      return {
        title: `Processing at ${req.assignedRecyclerName || "Authorized Facility"}`,
        subtitle: "Undergoing certified refurbishment or closed-loop material recovery.",
      };
    case "Completed":
      return {
        title: `Return completed · ${req.processingOutcome}`,
        subtitle: `Verified certificate ${req.certificateId || `CERT-${req.id}`} issued and rewards credited.`,
      };
    case "Request Rejected":
      return {
        title: "Pickup request cancelled / declined",
        subtitle: req.rejectionReason || "Please review the reason below and reschedule a new pickup slot.",
      };
    default:
      return {
        title: req.status,
        subtitle: "Tracking active return lifecycle.",
      };
  }
}

interface OrderTrackingViewProps {
  request: ReturnRequest;
  partner?: DeliveryPartner;
  onDownloadCertificate?: (req: ReturnRequest) => void;
  onSimulateNextStep?: (requestId: string) => void;
  showAdvanceControl?: boolean;
}

export function OrderTrackingView({
  request,
  partner,
  onDownloadCertificate,
  onSimulateNextStep,
  showAdvanceControl = false,
}: OrderTrackingViewProps) {
  const [showAllUpdates, setShowAllUpdates] = useState(true);
  const milestoneIdx = getMilestoneIndex(request.status);
  const stageOrder = getStageOrder(request.status);
  const headline = getHeadlineCopy(request);
  const pickupPin = getPickupPin(request);
  const isRejected = request.status === "Request Rejected";

  const mapsRouteUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    `${request.pickupAddress}, ${request.pickupCity} ${request.pickupPostalCode}`
  )}`;

  const remainingStages = isRejected
    ? []
    : ALL_9_STAGES.slice(stageOrder + 1);

  const reverseTimeline = [...request.timeline].reverse();

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      {/* Top Status Banner (Amazon / Flipkart Shipment Header) */}
      <div className="p-5 sm:p-6 border-b border-slate-200 flex flex-col xl:flex-row xl:items-center justify-between gap-5">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-mono tabular-nums">
            <span className="font-semibold text-slate-800">Return ID {request.id}</span>
            <span aria-hidden="true">·</span>
            <span>IMEI ••••{request.imeiLast4}</span>
            <span aria-hidden="true">·</span>
            <StatusIndicator status={request.status} />
          </div>
          <h3 className="text-xl font-semibold text-slate-900 tracking-tight">
            {headline.title}
          </h3>
          <p className="text-sm text-slate-600">{headline.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-4 shrink-0">
          {!isRejected && request.status !== "Completed" && (
            <div className="px-4 py-2.5 rounded-lg bg-slate-50 border border-slate-200">
              <p className="text-[11px] font-medium text-slate-500 flex items-center gap-1">
                <KeyRound className="w-3 h-3 text-emerald-700" />
                <span>Doorstep Pickup PIN</span>
              </p>
              <p className="text-xl font-bold font-mono tracking-widest text-slate-900 tabular-nums mt-0.5">
                {pickupPin}
              </p>
            </div>
          )}

          <div className="flex items-center gap-3">
            <QRCodeBadge value={request.qrToken} size={74} />
            <div className="text-xs space-y-1">
              <p className="font-medium text-slate-700">QR Pickup Pass</p>
              <p className="font-mono text-slate-500">{request.qrToken}</p>
              {request.status === "Completed" && onDownloadCertificate && (
                <button
                  type="button"
                  onClick={() => onDownloadCertificate(request)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg whitespace-nowrap mt-1"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Certificate</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Horizontal Amazon/Flipkart 5-Step Progress Track */}
      <div className="px-5 sm:px-6 py-6 border-b border-slate-200 bg-slate-50/50">
        {isRejected ? (
          <div className="flex items-center gap-3 text-sm text-rose-800 bg-rose-50 border border-rose-200 rounded-lg p-3.5">
            <XCircle className="w-5 h-5 shrink-0 text-rose-600" />
            <div>
              <p className="font-semibold">Pickup Cancelled / Declined</p>
              <p className="text-xs text-rose-700 mt-0.5">
                {request.rejectionReason || "Partner unavailable in selected slot."}
              </p>
            </div>
          </div>
        ) : (
          <div className="relative">
            {/* Background & Active Connecting Track (Desktop) */}
            <div className="hidden sm:block absolute top-4 left-[10%] right-[10%] h-1 bg-slate-200 rounded-full" />
            <div
              className="hidden sm:block absolute top-4 left-[10%] h-1 bg-emerald-600 rounded-full transition-all duration-300"
              style={{
                width: `${(Math.max(0, milestoneIdx) / (MAJOR_MILESTONES.length - 1)) * 80}%`,
              }}
            />

            <div className="grid grid-cols-1 sm:grid-cols-5 gap-4 sm:gap-2 relative">
              {MAJOR_MILESTONES.map((step, idx) => {
                const done = idx < milestoneIdx || (idx === milestoneIdx && request.status === "Completed");
                const current = idx === milestoneIdx && request.status !== "Completed";
                return (
                  <div
                    key={step.key}
                    className="flex sm:flex-col items-center sm:text-center gap-3 sm:gap-2"
                  >
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border-2 transition-colors ${
                        done
                          ? "bg-emerald-600 border-emerald-600 text-white"
                          : current
                          ? "bg-white border-emerald-600 text-emerald-700 ring-4 ring-emerald-100"
                          : "bg-white border-slate-300 text-slate-400"
                      }`}
                    >
                      {done ? (
                        <Check className="w-4 h-4 stroke-[2.5]" />
                      ) : current ? (
                        <Truck className="w-4 h-4" />
                      ) : (
                        <span className="text-xs font-mono font-semibold">{idx + 1}</span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <p
                        className={`text-xs font-semibold ${
                          done || current ? "text-slate-900" : "text-slate-400"
                        }`}
                      >
                        {step.label}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {done
                          ? "Completed"
                          : current
                          ? request.status
                          : "Pending"}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Item, Courier Partner & Transit Route Strip */}
      <div className="p-5 sm:p-6 border-b border-slate-200 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Handset Item Row */}
        <div className="lg:col-span-5 flex items-start gap-3.5">
          <DeviceThumbnail
            src={request.images[0]}
            alt={`${request.brand} ${request.model}`}
            className="w-16 h-16"
          />
          <div className="min-w-0 space-y-1">
            <p className="text-sm font-semibold text-slate-900">
              {request.brand} {request.model} · {request.storageGb} GB
            </p>
            <p className="text-xs text-slate-600">
              Condition: {request.declaredCondition} · Age: {request.deviceAgeMonths} mos
            </p>
            <p className="text-xs font-medium text-emerald-700 font-mono tabular-nums">
              {request.pointsCredited
                ? `+${request.awardedPoints} pts Credited`
                : `Est. ${request.estimatedRewardPoints} pts on inspection`}
            </p>
            <p className="text-xs text-slate-500 flex items-center gap-1 pt-0.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
              <span>
                {request.dataWipedConfirmed
                  ? "Factory reset & personal data wipe attested"
                  : "Data wipe pending"}
              </span>
            </p>
          </div>
        </div>

        {/* Route Corridor & Assigned Pickup Executive */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
            <p className="font-semibold text-slate-900 flex items-center gap-1.5">
              <Truck className="w-3.5 h-3.5 text-emerald-700" />
              <span>Pickup Executive</span>
            </p>
            {request.assignedPartnerName ? (
              <>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-slate-800">
                    {request.assignedPartnerName}
                  </span>
                  {partner && (
                    <span className="inline-flex items-center gap-1 text-slate-600 font-mono tabular-nums">
                      <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                      {partner.rating.toFixed(1)}
                    </span>
                  )}
                </div>
                <p className="text-slate-500">
                  {partner ? `${partner.vehicleType} · ${partner.zone}` : "Assigned regional courier"}
                </p>
                {partner && (
                  <a
                    href={`tel:${partner.phone}`}
                    className="inline-flex items-center gap-1 text-emerald-700 font-medium hover:underline font-mono"
                  >
                    <Phone className="w-3 h-3" />
                    <span>{partner.phone}</span>
                  </a>
                )}
              </>
            ) : (
              <p className="text-slate-500">Assigning nearest verified pickup agent…</p>
            )}
          </div>

          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
            <p className="font-semibold text-slate-900 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-emerald-700" />
              <span>Pickup &amp; Hub Corridor</span>
            </p>
            <p className="text-slate-700">
              <span className="text-slate-500">From:</span> {request.pickupAddress}, {request.pickupCity}
            </p>
            <p className="text-slate-700">
              <span className="text-slate-500">To Hub:</span> {request.assignedCollectionCentre}
            </p>
            <a
              href={mapsRouteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-emerald-700 font-medium hover:underline"
            >
              <span>View Pickup Route on Maps</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>

      {/* Flipkart/Amazon Vertical Live Tracking Timeline */}
      <div className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h4 className="text-sm font-semibold text-slate-900">
              Live Tracking Updates
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">
              Timestamped chain-of-custody checkpoints from your doorstep to final recovery.
            </p>
          </div>
          <div className="flex items-center gap-3">
            {showAdvanceControl &&
              onSimulateNextStep &&
              !isRejected &&
              request.status !== "Completed" && (
                <button
                  type="button"
                  onClick={() => onSimulateNextStep(request.id)}
                  className="px-3 py-1.5 text-xs font-medium text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg whitespace-nowrap"
                >
                  Advance Next Checkpoint
                </button>
              )}
            <button
              type="button"
              onClick={() => setShowAllUpdates((v) => !v)}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-700 hover:text-slate-900 whitespace-nowrap"
            >
              <span>{showAllUpdates ? "Hide full timeline" : "See all updates"}</span>
              {showAllUpdates ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>

        {showAllUpdates && (
          <div className="space-y-0">
            {/* Completed / Current Checkpoints (Newest First, Flipkart/Amazon style) */}
            {reverseTimeline.map((ev, idx) => {
              const isLatest = idx === 0 && !isRejected;
              const isLastRendered =
                idx === reverseTimeline.length - 1 && remainingStages.length === 0;
              return (
                <div key={`${ev.timestamp}-${idx}`} className="flex gap-3.5">
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                        isLatest
                          ? "bg-emerald-600 text-white ring-4 ring-emerald-100"
                          : "bg-emerald-100 text-emerald-700"
                      }`}
                    >
                      {ev.stage === "Completed" ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : ev.stage === "Device Collected" ? (
                        <PackageCheck className="w-3.5 h-3.5" />
                      ) : ev.stage === "In Transit" ? (
                        <Truck className="w-3.5 h-3.5" />
                      ) : ev.stage === "Received at Collection Centre" ? (
                        <Building2 className="w-3.5 h-3.5" />
                      ) : ev.stage === "Under Inspection" ? (
                        <Factory className="w-3.5 h-3.5" />
                      ) : ev.stage === "Refurbishment / Recycling" ? (
                        <Recycle className="w-3.5 h-3.5" />
                      ) : (
                        <Check className="w-3.5 h-3.5" />
                      )}
                    </div>
                    {!isLastRendered && (
                      <div className="w-0.5 flex-1 bg-emerald-200 my-1 min-h-[24px]" />
                    )}
                  </div>

                  <div className="pb-5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p
                        className={`text-xs font-semibold ${
                          isLatest ? "text-emerald-800" : "text-slate-900"
                        }`}
                      >
                        {ev.stage}
                        <span className="font-normal text-slate-500"> · {ev.actor}</span>
                      </p>
                      <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                        {ev.timestamp}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                      {ev.note}
                    </p>
                  </div>
                </div>
              );
            })}

            {/* Upcoming Expected Checkpoints (Amazon/Flipkart preview of next steps) */}
            {remainingStages.length > 0 && (
              <div className="pt-2 border-t border-slate-100 mt-1">
                <p className="text-[11px] font-medium text-slate-400 mb-3 flex items-center gap-1.5">
                  <Clock className="w-3 h-3" />
                  <span>Upcoming Delivery &amp; Processing Milestones</span>
                </p>
                {remainingStages.map((stage, idx) => (
                  <div key={stage} className="flex gap-3.5">
                    <div className="flex flex-col items-center">
                      <div className="w-5 h-5 rounded-full border-2 border-slate-200 bg-white flex items-center justify-center shrink-0" />
                      {idx < remainingStages.length - 1 && (
                        <div className="w-0.5 flex-1 bg-slate-200 my-1 min-h-[16px]" />
                      )}
                    </div>
                    <div className="pb-3.5">
                      <p className="text-xs font-medium text-slate-400">{stage}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
