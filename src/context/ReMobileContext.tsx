import React, { createContext, useContext, useEffect, useState } from "react";
import type {
  AIEvaluationResult,
  AppNotification,
  ComplaintRecord,
  CustomerAccount,
  DeliveryPartner,
  DeviceCondition,
  InspectionReport,
  Manufacturer,
  ProcessingOutcome,
  RecyclingPartner,
  RecyclingProcessRecord,
  ReturnRequest,
  ReturnStatus,
  RewardTransaction,
  WorkspaceView,
} from "../types/remobile";
import {
  INITIAL_COMPLAINTS,
  INITIAL_CUSTOMERS,
  INITIAL_MANUFACTURERS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PARTNERS,
  INITIAL_RECYCLERS,
  INITIAL_RETURNS,
  INITIAL_REWARD_TRANSACTIONS,
} from "../data/seedData";

const STORAGE_KEY = "remobile_platform_state_v2";

interface PersistedState {
  customers: CustomerAccount[];
  partners: DeliveryPartner[];
  manufacturers: Manufacturer[];
  recyclers: RecyclingPartner[];
  returns: ReturnRequest[];
  rewardTransactions: RewardTransaction[];
  notifications: AppNotification[];
  complaints: ComplaintRecord[];
  activeCustomerId: string | null;
  activePartnerId: string;
  activeManufacturerId: string;
  activeRecyclerId: string;
}

export interface NewReturnInput {
  brand: string;
  model: string;
  imeiLast4: string;
  deviceAgeMonths: number;
  declaredCondition: DeviceCondition;
  storageGb: number;
  powersOn: boolean;
  dataWipedConfirmed: boolean;
  reportedIssues: string;
  images: string[];
  manufacturerId: string;
  pickupDate: string;
  pickupWindow: string;
  pickupAddress: string;
  pickupCity: string;
  pickupPostalCode: string;
  aiEvaluation?: AIEvaluationResult;
}

interface ReMobileContextValue {
  activeView: WorkspaceView;
  setActiveView: (view: WorkspaceView) => void;
  customers: CustomerAccount[];
  partners: DeliveryPartner[];
  manufacturers: Manufacturer[];
  recyclers: RecyclingPartner[];
  returns: ReturnRequest[];
  rewardTransactions: RewardTransaction[];
  notifications: AppNotification[];
  complaints: ComplaintRecord[];
  activeCustomer: CustomerAccount | null;
  activePartner: DeliveryPartner;
  activeManufacturer: Manufacturer;
  activeRecycler: RecyclingPartner;
  setActivePartnerId: (id: string) => void;
  setActiveManufacturerId: (id: string) => void;
  setActiveRecyclerId: (id: string) => void;
  loginCustomer: (email: string) => { ok: boolean; message: string };
  registerCustomer: (data: {
    name: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    postalCode: string;
  }) => { ok: boolean; message: string };
  updateCustomerProfile: (data: Partial<CustomerAccount>) => void;
  logoutCustomer: () => void;
  createReturnRequest: (input: NewReturnInput) => ReturnRequest | null;
  redeemReward: (title: string, costPoints: number) => boolean;
  markNotificationRead: (id: string) => void;
  respondToPickup: (returnId: string, accept: boolean, reason?: string) => void;
  verifyQrAndAdvancePickup: (
    returnId: string,
    qrInput: string,
    nextStatus:
      | "Pickup Confirmed"
      | "Device Collected"
      | "In Transit"
      | "Received at Collection Centre",
    note: string
  ) => { ok: boolean; message: string };
  manufacturerReviewRequest: (
    returnId: string,
    accept: boolean,
    collectionCentre?: string,
    recyclerId?: string,
    reason?: string
  ) => void;
  updateManufacturerInspection: (
    returnId: string,
    report: InspectionReport,
    newStatus: ReturnStatus,
    outcome: ProcessingOutcome
  ) => void;
  updateManufacturerBrands: (manufacturerId: string, brands: string[]) => void;
  updateManufacturerProfile: (
    manufacturerId: string,
    updates: Partial<Manufacturer>
  ) => void;
  processRecyclingDevice: (
    returnId: string,
    record: Omit<RecyclingProcessRecord, "recyclerId" | "recyclerName" | "processedAt">
  ) => void;
  attachAIEvaluationToReturn: (
    returnId: string,
    evaluation: AIEvaluationResult
  ) => void;
  reassignPickupPartner: (returnId: string, partnerId: string) => void;
  toggleCustomerStatus: (customerId: string) => void;
  addDeliveryPartner: (
    partner: Omit<DeliveryPartner, "id" | "completedPickups" | "rating">
  ) => void;
  updatePartnerProfile: (
    partnerId: string,
    updates: Partial<DeliveryPartner>
  ) => void;
  updateManufacturerStatus: (
    manufacturerId: string,
    status: Manufacturer["registrationStatus"]
  ) => void;
  addManufacturer: (mfg: Omit<Manufacturer, "id" | "registeredAt">) => void;
  updateRecyclerStatus: (
    recyclerId: string,
    status: RecyclingPartner["registrationStatus"]
  ) => void;
  addRecycler: (
    rec: Omit<RecyclingPartner, "id" | "devicesProcessed">
  ) => void;
  submitComplaint: (data: {
    submittedBy: string;
    role: string;
    referenceId: string;
    subject: string;
    description: string;
  }) => void;
  resolveComplaint: (id: string, resolutionNote: string) => void;
  advanceReturnDemoStep: (returnId: string) => void;
  resetDemoData: () => void;
}

const ReMobileContext = createContext<ReMobileContextValue | null>(null);

function nowTimestamp(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  const hh = String(d.getHours()).padStart(2, "0");
  const min = String(d.getMinutes()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd} ${hh}:${min}`;
}

function getInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedState;
      if (
        parsed &&
        Array.isArray(parsed.returns) &&
        Array.isArray(parsed.recyclers)
      ) {
        return parsed;
      }
    }
  } catch {
    // Fallback to initial seed state
  }
  return {
    customers: INITIAL_CUSTOMERS,
    partners: INITIAL_PARTNERS,
    manufacturers: INITIAL_MANUFACTURERS,
    recyclers: INITIAL_RECYCLERS,
    returns: INITIAL_RETURNS,
    rewardTransactions: INITIAL_REWARD_TRANSACTIONS,
    notifications: INITIAL_NOTIFICATIONS,
    complaints: INITIAL_COMPLAINTS,
    activeCustomerId: INITIAL_CUSTOMERS[0].id,
    activePartnerId: INITIAL_PARTNERS[0].id,
    activeManufacturerId: INITIAL_MANUFACTURERS[0].id,
    activeRecyclerId: INITIAL_RECYCLERS[0].id,
  };
}

export function ReMobileProvider({ children }: { children: React.ReactNode }) {
  const [activeView, setActiveView] = useState<WorkspaceView>("landing");
  const [state, setState] = useState<PersistedState>(getInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const activeCustomer =
    state.customers.find((c) => c.id === state.activeCustomerId) ?? null;
  const activePartner =
    state.partners.find((p) => p.id === state.activePartnerId) ??
    state.partners[0];
  const activeManufacturer =
    state.manufacturers.find((m) => m.id === state.activeManufacturerId) ??
    state.manufacturers[0];
  const activeRecycler =
    state.recyclers.find((r) => r.id === state.activeRecyclerId) ??
    state.recyclers[0];

  const setActivePartnerId = (id: string) =>
    setState((prev) => ({ ...prev, activePartnerId: id }));
  const setActiveManufacturerId = (id: string) =>
    setState((prev) => ({ ...prev, activeManufacturerId: id }));
  const setActiveRecyclerId = (id: string) =>
    setState((prev) => ({ ...prev, activeRecyclerId: id }));

  const loginCustomer = (email: string) => {
    const found = state.customers.find(
      (c) => c.email.toLowerCase() === email.trim().toLowerCase()
    );
    if (!found) {
      return {
        ok: false,
        message: "No customer account found with that email address.",
      };
    }
    if (found.status === "Suspended") {
      return {
        ok: false,
        message: "This customer account is currently suspended.",
      };
    }
    setState((prev) => ({ ...prev, activeCustomerId: found.id }));
    return { ok: true, message: `Signed in as ${found.name}.` };
  };

  const registerCustomer = (data: {
    name: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    postalCode: string;
  }) => {
    const exists = state.customers.some(
      (c) => c.email.toLowerCase() === data.email.trim().toLowerCase()
    );
    if (exists) {
      return {
        ok: false,
        message: "An account with this email already exists. Please sign in.",
      };
    }
    const newCustomer: CustomerAccount = {
      id: `cust-${Date.now().toString().slice(-4)}`,
      name: data.name.trim(),
      email: data.email.trim(),
      phone: data.phone.trim(),
      address: data.address.trim(),
      city: data.city.trim(),
      postalCode: data.postalCode.trim(),
      rewardPoints: 200,
      status: "Active",
      joinedAt: new Date().toISOString().slice(0, 10),
    };
    const welcomeTx: RewardTransaction = {
      id: `rtx-${Date.now()}`,
      customerId: newCustomer.id,
      title: "New Account Circular Welcome Bonus",
      pointsDelta: 200,
      createdAt: new Date().toISOString().slice(0, 10),
      referenceId: "WELCOME",
    };
    setState((prev) => ({
      ...prev,
      customers: [newCustomer, ...prev.customers],
      rewardTransactions: [welcomeTx, ...prev.rewardTransactions],
      activeCustomerId: newCustomer.id,
    }));
    return { ok: true, message: "Account created with 200 welcome points." };
  };

  const updateCustomerProfile = (data: Partial<CustomerAccount>) => {
    if (!activeCustomer) return;
    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) =>
        c.id === activeCustomer.id ? { ...c, ...data } : c
      ),
    }));
  };

  const logoutCustomer = () => {
    setState((prev) => ({ ...prev, activeCustomerId: null }));
  };

  const createReturnRequest = (input: NewReturnInput): ReturnRequest | null => {
    if (!activeCustomer) return null;
    const mfg = state.manufacturers.find((m) => m.id === input.manufacturerId);
    if (!mfg) return null;

    const availablePartner =
      state.partners.find((p) => p.status === "Available") ?? state.partners[0];
    const defaultRecycler =
      state.recyclers.find((r) => r.registrationStatus === "Approved") ??
      state.recyclers[0];

    const conditionMultiplier: Record<DeviceCondition, number> = {
      Excellent: 820,
      Good: 660,
      Fair: 480,
      Poor: 250,
    };
    const basePoints =
      input.aiEvaluation?.estimatedRewardPoints ??
      conditionMultiplier[input.declaredCondition];
    const carbonKg =
      input.aiEvaluation?.estimatedCarbonSavedKg ?? (input.powersOn ? 56.4 : 31.2);
    const num = Math.floor(8500 + Math.random() * 1400);
    const id = `RM-2026-${num}`;
    const qrToken = `RMQR-${num}-${input.imeiLast4}`;
    const ts = nowTimestamp();

    const newReq: ReturnRequest = {
      id,
      qrToken,
      customerId: activeCustomer.id,
      customerName: activeCustomer.name,
      customerPhone: activeCustomer.phone,
      brand: input.brand,
      model: input.model,
      imeiLast4: input.imeiLast4,
      deviceAgeMonths: input.deviceAgeMonths,
      declaredCondition: input.declaredCondition,
      storageGb: input.storageGb,
      powersOn: input.powersOn,
      dataWipedConfirmed: input.dataWipedConfirmed,
      reportedIssues: input.reportedIssues,
      images: input.images,
      manufacturerId: mfg.id,
      manufacturerName: mfg.name,
      assignedCollectionCentre: mfg.processingCentreName,
      assignedRecyclerId: defaultRecycler?.id ?? null,
      assignedRecyclerName: defaultRecycler?.facilityName ?? null,
      pickupDate: input.pickupDate,
      pickupWindow: input.pickupWindow,
      pickupAddress: input.pickupAddress,
      pickupCity: input.pickupCity,
      pickupPostalCode: input.pickupPostalCode,
      pickupCoordinates: {
        lat: 12.9716 + (Math.random() - 0.5) * 0.05,
        lng: 77.5946 + (Math.random() - 0.5) * 0.05,
      },
      assignedPartnerId: availablePartner?.id ?? null,
      assignedPartnerName: availablePartner?.name ?? null,
      qrVerifiedByCourier: false,
      status: "Pickup Requested",
      processingOutcome: "Pending Triage",
      estimatedRewardPoints: basePoints,
      awardedPoints: 0,
      pointsCredited: false,
      carbonSavedKg: carbonKg,
      ewasteDivertedGrams: 195,
      certificateId: null,
      aiEvaluation: input.aiEvaluation,
      timeline: [
        {
          timestamp: ts,
          stage: "Pickup Requested",
          actor: activeCustomer.name,
          note: `Registered ${input.brand} ${input.model} (IMEI ••••${input.imeiLast4}, data wipe confirmed) for ${mfg.name}.`,
        },
      ],
      createdAt: new Date().toISOString(),
    };

    const notif: AppNotification = {
      id: `notif-${Date.now()}`,
      recipientRole: "customer",
      title: "Return Scheduled",
      message: `${id} scheduled for ${input.pickupDate} (${input.pickupWindow}).`,
      timestamp: ts,
      read: false,
    };

    setState((prev) => ({
      ...prev,
      returns: [newReq, ...prev.returns],
      notifications: [notif, ...prev.notifications],
    }));
    return newReq;
  };

  const redeemReward = (title: string, costPoints: number): boolean => {
    if (!activeCustomer || activeCustomer.rewardPoints < costPoints) return false;
    const tx: RewardTransaction = {
      id: `rtx-${Date.now()}`,
      customerId: activeCustomer.id,
      title: `Coupon Claimed: ${title}`,
      pointsDelta: -costPoints,
      createdAt: new Date().toISOString().slice(0, 10),
      referenceId: `COUPON-${Math.floor(1000 + Math.random() * 9000)}`,
    };
    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) =>
        c.id === activeCustomer.id
          ? { ...c, rewardPoints: c.rewardPoints - costPoints }
          : c
      ),
      rewardTransactions: [tx, ...prev.rewardTransactions],
    }));
    return true;
  };

  const markNotificationRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    }));
  };

  const respondToPickup = (
    returnId: string,
    accept: boolean,
    reason?: string
  ) => {
    const ts = nowTimestamp();
    setState((prev) => ({
      ...prev,
      returns: prev.returns.map((r) => {
        if (r.id !== returnId) return r;
        const nextStatus: ReturnStatus = accept
          ? "Partner Assigned"
          : "Request Rejected";
        return {
          ...r,
          status: nextStatus,
          rejectionReason: accept
            ? undefined
            : reason || "Partner unavailable in time window",
          assignedPartnerId: accept
            ? r.assignedPartnerId || activePartner.id
            : null,
          assignedPartnerName: accept
            ? r.assignedPartnerName || activePartner.name
            : null,
          timeline: [
            ...r.timeline,
            {
              timestamp: ts,
              stage: nextStatus,
              actor: activePartner.name,
              note: accept
                ? `Accepted by ${activePartner.name} for ${r.pickupDate} (${r.pickupWindow}).`
                : `Declined by courier: ${reason || "Schedule conflict"}.`,
            },
          ],
        };
      }),
    }));
  };

  const verifyQrAndAdvancePickup = (
    returnId: string,
    qrInput: string,
    nextStatus:
      | "Pickup Confirmed"
      | "Device Collected"
      | "In Transit"
      | "Received at Collection Centre",
    note: string
  ) => {
    const target = state.returns.find((r) => r.id === returnId);
    if (!target) return { ok: false, message: "Return request not found." };

    const pickupPin = target.id.replace(/\D/g, "").slice(-4).padStart(4, "0");
    if (
      nextStatus === "Device Collected" &&
      qrInput.trim() !== target.qrToken &&
      qrInput.trim() !== pickupPin
    ) {
      return {
        ok: false,
        message: `QR token or Pickup PIN mismatch. Expected ${target.qrToken} or PIN ${pickupPin}.`,
      };
    }

    const ts = nowTimestamp();
    setState((prev) => {
      const completedDrop = nextStatus === "Received at Collection Centre";
      const updatedReturns = prev.returns.map((r) =>
        r.id === returnId
          ? {
              ...r,
              status: nextStatus,
              qrVerifiedByCourier:
                nextStatus === "Device Collected"
                  ? true
                  : r.qrVerifiedByCourier,
              timeline: [
                ...r.timeline,
                {
                  timestamp: ts,
                  stage: nextStatus,
                  actor: activePartner.name,
                  note,
                },
              ],
            }
          : r
      );

      const updatedPartners = completedDrop
        ? prev.partners.map((p) =>
            p.id === activePartner.id
              ? {
                  ...p,
                  completedPickups: p.completedPickups + 1,
                  status: "Available" as const,
                }
              : p
          )
        : nextStatus === "Pickup Confirmed" || nextStatus === "In Transit"
        ? prev.partners.map((p) =>
            p.id === activePartner.id
              ? { ...p, status: "On Route" as const }
              : p
          )
        : prev.partners;

      return {
        ...prev,
        returns: updatedReturns,
        partners: updatedPartners,
      };
    });

    return { ok: true, message: `Updated ${returnId} to ${nextStatus}.` };
  };

  const manufacturerReviewRequest = (
    returnId: string,
    accept: boolean,
    collectionCentre?: string,
    recyclerId?: string,
    reason?: string
  ) => {
    const ts = nowTimestamp();
    const rec = state.recyclers.find((r) => r.id === recyclerId);
    setState((prev) => ({
      ...prev,
      returns: prev.returns.map((r) => {
        if (r.id !== returnId) return r;
        const nextStatus: ReturnStatus = accept
          ? r.status === "Pickup Requested"
            ? "Partner Assigned"
            : r.status
          : "Request Rejected";
        return {
          ...r,
          status: nextStatus,
          assignedCollectionCentre:
            collectionCentre || r.assignedCollectionCentre,
          assignedRecyclerId: rec ? rec.id : r.assignedRecyclerId,
          assignedRecyclerName: rec ? rec.facilityName : r.assignedRecyclerName,
          rejectionReason: accept ? undefined : reason || "Rejected by OEM",
          timeline: [
            ...r.timeline,
            {
              timestamp: ts,
              stage: accept ? "Collection Centre Assigned" : "Request Rejected",
              actor: r.manufacturerName,
              note: accept
                ? `Routed via ${collectionCentre || r.assignedCollectionCentre}${
                    rec ? ` → Recycler: ${rec.facilityName}` : ""
                  }.`
                : `Rejected by manufacturer: ${reason || "Policy mismatch"}.`,
            },
          ],
        };
      }),
    }));
  };

  const updateManufacturerInspection = (
    returnId: string,
    report: InspectionReport,
    newStatus: ReturnStatus,
    outcome: ProcessingOutcome
  ) => {
    const ts = nowTimestamp();
    setState((prev) => {
      const target = prev.returns.find((r) => r.id === returnId);
      if (!target) return prev;

      const shouldCredit =
        !target.pointsCredited && report.verifiedRewardPoints > 0;
      const certId =
        newStatus === "Completed" && !target.certificateId
          ? `CERT-${target.id}`
          : target.certificateId;

      const updatedReturns = prev.returns.map((r) =>
        r.id === returnId
          ? {
              ...r,
              status: newStatus,
              processingOutcome: outcome,
              inspectionReport: report,
              awardedPoints: shouldCredit
                ? report.verifiedRewardPoints
                : r.awardedPoints,
              pointsCredited: shouldCredit ? true : r.pointsCredited,
              certificateId: certId,
              timeline: [
                ...r.timeline,
                {
                  timestamp: ts,
                  stage: newStatus,
                  actor: target.manufacturerName,
                  note: `Bench inspection verified (${report.verifiedCondition}, Battery ${report.batteryHealthPct}%). ${report.technicianNotes}`,
                },
              ],
            }
          : r
      );

      const updatedCustomers = shouldCredit
        ? prev.customers.map((c) =>
            c.id === target.customerId
              ? { ...c, rewardPoints: c.rewardPoints + report.verifiedRewardPoints }
              : c
          )
        : prev.customers;

      const newTx: RewardTransaction[] = shouldCredit
        ? [
            {
              id: `rtx-${Date.now()}`,
              customerId: target.customerId,
              title: `Verified Return Credit — ${target.brand} ${target.model}`,
              pointsDelta: report.verifiedRewardPoints,
              createdAt: new Date().toISOString().slice(0, 10),
              referenceId: target.id,
            },
            ...prev.rewardTransactions,
          ]
        : prev.rewardTransactions;

      return {
        ...prev,
        returns: updatedReturns,
        customers: updatedCustomers,
        rewardTransactions: newTx,
      };
    });
  };

  const updateManufacturerBrands = (
    manufacturerId: string,
    brands: string[]
  ) => {
    setState((prev) => ({
      ...prev,
      manufacturers: prev.manufacturers.map((m) =>
        m.id === manufacturerId ? { ...m, brandsSupported: brands } : m
      ),
    }));
  };

  const updateManufacturerProfile = (
    manufacturerId: string,
    updates: Partial<Manufacturer>
  ) => {
    setState((prev) => ({
      ...prev,
      manufacturers: prev.manufacturers.map((m) =>
        m.id === manufacturerId ? { ...m, ...updates } : m
      ),
    }));
  };

  const processRecyclingDevice = (
    returnId: string,
    record: Omit<
      RecyclingProcessRecord,
      "recyclerId" | "recyclerName" | "processedAt"
    >
  ) => {
    const ts = nowTimestamp();
    setState((prev) => {
      const target = prev.returns.find((r) => r.id === returnId);
      if (!target) return prev;
      const certId = target.certificateId || `CERT-${target.id}`;
      const pointsToAward = target.pointsCredited
        ? 0
        : target.inspectionReport?.verifiedRewardPoints ??
          target.estimatedRewardPoints;

      const fullRecord: RecyclingProcessRecord = {
        ...record,
        recyclerId: activeRecycler.id,
        recyclerName: activeRecycler.facilityName,
        processedAt: new Date().toISOString(),
      };

      return {
        ...prev,
        returns: prev.returns.map((r) =>
          r.id === returnId
            ? {
                ...r,
                status: "Completed",
                processingOutcome: record.processingType,
                recyclingRecord: fullRecord,
                certificateId: certId,
                awardedPoints: target.pointsCredited
                  ? r.awardedPoints
                  : pointsToAward,
                pointsCredited: true,
                timeline: [
                  ...r.timeline,
                  {
                    timestamp: ts,
                    stage: "Completed",
                    actor: activeRecycler.facilityName,
                    note: `${record.processingType} completed (${record.reusableComponents.join(
                      ", "
                    )}). Certificate ${certId} issued.`,
                  },
                ],
              }
            : r
        ),
        recyclers: prev.recyclers.map((rec) =>
          rec.id === activeRecycler.id
            ? { ...rec, devicesProcessed: rec.devicesProcessed + 1 }
            : rec
        ),
        customers:
          pointsToAward > 0
            ? prev.customers.map((c) =>
                c.id === target.customerId
                  ? { ...c, rewardPoints: c.rewardPoints + pointsToAward }
                  : c
              )
            : prev.customers,
        rewardTransactions:
          pointsToAward > 0
            ? [
                {
                  id: `rtx-${Date.now()}`,
                  customerId: target.customerId,
                  title: `${record.processingType} Credit — ${target.brand} ${target.model}`,
                  pointsDelta: pointsToAward,
                  createdAt: new Date().toISOString().slice(0, 10),
                  referenceId: target.id,
                },
                ...prev.rewardTransactions,
              ]
            : prev.rewardTransactions,
      };
    });
  };

  const attachAIEvaluationToReturn = (
    returnId: string,
    evaluation: AIEvaluationResult
  ) => {
    const ts = nowTimestamp();
    setState((prev) => ({
      ...prev,
      returns: prev.returns.map((r) =>
        r.id === returnId
          ? {
              ...r,
              aiEvaluation: evaluation,
              estimatedRewardPoints: evaluation.estimatedRewardPoints,
              carbonSavedKg: evaluation.estimatedCarbonSavedKg,
              timeline: [
                ...r.timeline,
                {
                  timestamp: ts,
                  stage: r.status,
                  actor: "AI Preliminary Estimator",
                  note: `Preliminary visual estimate: ${evaluation.conditionGrade} (${evaluation.conditionScore}/100) · Pending physical inspection.`,
                },
              ],
            }
          : r
      ),
    }));
  };

  const reassignPickupPartner = (returnId: string, partnerId: string) => {
    const partner = state.partners.find((p) => p.id === partnerId);
    if (!partner) return;
    const ts = nowTimestamp();
    setState((prev) => ({
      ...prev,
      returns: prev.returns.map((r) =>
        r.id === returnId
          ? {
              ...r,
              assignedPartnerId: partner.id,
              assignedPartnerName: partner.name,
              status: "Partner Assigned",
              rejectionReason: undefined,
              timeline: [
                ...r.timeline,
                {
                  timestamp: ts,
                  stage: "Partner Assigned",
                  actor: "Platform Admin",
                  note: `Reassigned to ${partner.name} (${partner.zone}).`,
                },
              ],
            }
          : r
      ),
    }));
  };

  const toggleCustomerStatus = (customerId: string) => {
    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) =>
        c.id === customerId
          ? { ...c, status: c.status === "Active" ? "Suspended" : "Active" }
          : c
      ),
    }));
  };

  const addDeliveryPartner = (
    partner: Omit<DeliveryPartner, "id" | "completedPickups" | "rating">
  ) => {
    const newPartner: DeliveryPartner = {
      ...partner,
      id: `part-${Date.now().toString().slice(-4)}`,
      completedPickups: 0,
      rating: 5.0,
    };
    setState((prev) => ({ ...prev, partners: [newPartner, ...prev.partners] }));
  };

  const updatePartnerProfile = (
    partnerId: string,
    updates: Partial<DeliveryPartner>
  ) => {
    setState((prev) => ({
      ...prev,
      partners: prev.partners.map((p) =>
        p.id === partnerId ? { ...p, ...updates } : p
      ),
    }));
  };

  const updateManufacturerStatus = (
    manufacturerId: string,
    status: Manufacturer["registrationStatus"]
  ) => {
    setState((prev) => ({
      ...prev,
      manufacturers: prev.manufacturers.map((m) =>
        m.id === manufacturerId ? { ...m, registrationStatus: status } : m
      ),
    }));
  };

  const addManufacturer = (mfg: Omit<Manufacturer, "id" | "registeredAt">) => {
    const newMfg: Manufacturer = {
      ...mfg,
      id: `mfg-${Date.now().toString().slice(-4)}`,
      registeredAt: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({
      ...prev,
      manufacturers: [newMfg, ...prev.manufacturers],
    }));
  };

  const updateRecyclerStatus = (
    recyclerId: string,
    status: RecyclingPartner["registrationStatus"]
  ) => {
    setState((prev) => ({
      ...prev,
      recyclers: prev.recyclers.map((r) =>
        r.id === recyclerId ? { ...r, registrationStatus: status } : r
      ),
    }));
  };

  const addRecycler = (
    rec: Omit<RecyclingPartner, "id" | "devicesProcessed">
  ) => {
    const newRec: RecyclingPartner = {
      ...rec,
      id: `rec-${Date.now().toString().slice(-4)}`,
      devicesProcessed: 0,
    };
    setState((prev) => ({
      ...prev,
      recyclers: [newRec, ...prev.recyclers],
    }));
  };

  const submitComplaint = (data: {
    submittedBy: string;
    role: string;
    referenceId: string;
    subject: string;
    description: string;
  }) => {
    const c: ComplaintRecord = {
      id: `CMP-${Math.floor(105 + Math.random() * 890)}`,
      ...data,
      status: "Open",
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({ ...prev, complaints: [c, ...prev.complaints] }));
  };

  const resolveComplaint = (id: string, resolutionNote: string) => {
    setState((prev) => ({
      ...prev,
      complaints: prev.complaints.map((c) =>
        c.id === id ? { ...c, status: "Resolved", resolutionNote } : c
      ),
    }));
  };

  const advanceReturnDemoStep = (returnId: string) => {
    const stageOrder: ReturnStatus[] = [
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
    const ts = nowTimestamp();
    setState((prev) => {
      const target = prev.returns.find((r) => r.id === returnId);
      if (!target || target.status === "Request Rejected") return prev;
      const idx = stageOrder.indexOf(target.status);
      if (idx < 0 || idx >= stageOrder.length - 1) return prev;
      const nextStatus = stageOrder[idx + 1];

      const actorMap: Record<ReturnStatus, string> = {
        "Pickup Requested": target.customerName,
        "Partner Assigned": target.assignedPartnerName || "Dispatch Engine",
        "Pickup Confirmed": target.assignedPartnerName || "Courier Executive",
        "Device Collected": target.assignedPartnerName || "Courier Executive",
        "In Transit": target.assignedPartnerName || "Courier Transit",
        "Received at Collection Centre": target.assignedCollectionCentre,
        "Under Inspection": target.manufacturerName,
        "Refurbishment / Recycling":
          target.assignedRecyclerName || "Authorized Recycling Partner",
        Completed:
          target.assignedRecyclerName || "Authorized Recycling Partner",
        "Request Rejected": "Platform",
      };

      const noteMap: Record<ReturnStatus, string> = {
        "Pickup Requested": "Return order created.",
        "Partner Assigned": `Assigned ${target.assignedPartnerName || "courier"} for ${target.pickupDate} (${target.pickupWindow}).`,
        "Pickup Confirmed": "Courier executive is out for doorstep pickup.",
        "Device Collected": `Doorstep QR/PIN verified and device sealed in ESD pouch at ${target.pickupAddress}.`,
        "In Transit": `Shipment departed local hub en route to ${target.assignedCollectionCentre}.`,
        "Received at Collection Centre": `Package scanned in at ${target.assignedCollectionCentre}.`,
        "Under Inspection": "Hardware diagnostics and component check underway on QA bench.",
        "Refurbishment / Recycling": `Routed to ${target.assignedRecyclerName || "certified facility"} for recovery.`,
        Completed: `Processing completed. Certificate CERT-${target.id} issued & ${target.estimatedRewardPoints} pts credited.`,
        "Request Rejected": "Cancelled.",
      };

      const isCompleted = nextStatus === "Completed";
      const pointsToCredit =
        isCompleted && !target.pointsCredited ? target.estimatedRewardPoints : 0;

      const updatedReturns = prev.returns.map((r) =>
        r.id === returnId
          ? {
              ...r,
              status: nextStatus,
              qrVerifiedByCourier:
                nextStatus === "Device Collected" ? true : r.qrVerifiedByCourier,
              processingOutcome: isCompleted
                ? ("Refurbished" as ProcessingOutcome)
                : r.processingOutcome,
              certificateId: isCompleted
                ? r.certificateId || `CERT-${r.id}`
                : r.certificateId,
              awardedPoints:
                pointsToCredit > 0 ? pointsToCredit : r.awardedPoints,
              pointsCredited: isCompleted ? true : r.pointsCredited,
              timeline: [
                ...r.timeline,
                {
                  timestamp: ts,
                  stage: nextStatus,
                  actor: actorMap[nextStatus],
                  note: noteMap[nextStatus],
                },
              ],
            }
          : r
      );

      const updatedCustomers =
        pointsToCredit > 0
          ? prev.customers.map((c) =>
              c.id === target.customerId
                ? { ...c, rewardPoints: c.rewardPoints + pointsToCredit }
                : c
            )
          : prev.customers;

      const updatedTransactions =
        pointsToCredit > 0
          ? [
              {
                id: `rtx-${Date.now()}`,
                customerId: target.customerId,
                title: `Verified Return Credit — ${target.brand} ${target.model}`,
                pointsDelta: pointsToCredit,
                createdAt: new Date().toISOString().slice(0, 10),
                referenceId: target.id,
              },
              ...prev.rewardTransactions,
            ]
          : prev.rewardTransactions;

      return {
        ...prev,
        returns: updatedReturns,
        customers: updatedCustomers,
        rewardTransactions: updatedTransactions,
      };
    });
  };

  const resetDemoData = () => {
    setState({
      customers: INITIAL_CUSTOMERS,
      partners: INITIAL_PARTNERS,
      manufacturers: INITIAL_MANUFACTURERS,
      recyclers: INITIAL_RECYCLERS,
      returns: INITIAL_RETURNS,
      rewardTransactions: INITIAL_REWARD_TRANSACTIONS,
      notifications: INITIAL_NOTIFICATIONS,
      complaints: INITIAL_COMPLAINTS,
      activeCustomerId: INITIAL_CUSTOMERS[0].id,
      activePartnerId: INITIAL_PARTNERS[0].id,
      activeManufacturerId: INITIAL_MANUFACTURERS[0].id,
      activeRecyclerId: INITIAL_RECYCLERS[0].id,
    });
  };

  return (
    <ReMobileContext.Provider
      value={{
        activeView,
        setActiveView,
        customers: state.customers,
        partners: state.partners,
        manufacturers: state.manufacturers,
        recyclers: state.recyclers,
        returns: state.returns,
        rewardTransactions: state.rewardTransactions,
        notifications: state.notifications,
        complaints: state.complaints,
        activeCustomer,
        activePartner,
        activeManufacturer,
        activeRecycler,
        setActivePartnerId,
        setActiveManufacturerId,
        setActiveRecyclerId,
        loginCustomer,
        registerCustomer,
        updateCustomerProfile,
        logoutCustomer,
        createReturnRequest,
        redeemReward,
        markNotificationRead,
        respondToPickup,
        verifyQrAndAdvancePickup,
        manufacturerReviewRequest,
        updateManufacturerInspection,
        updateManufacturerBrands,
        updateManufacturerProfile,
        processRecyclingDevice,
        attachAIEvaluationToReturn,
        reassignPickupPartner,
        toggleCustomerStatus,
        addDeliveryPartner,
        updatePartnerProfile,
        updateManufacturerStatus,
        addManufacturer,
        updateRecyclerStatus,
        addRecycler,
        submitComplaint,
        resolveComplaint,
        advanceReturnDemoStep,
        resetDemoData,
      }}
    >
      {children}
    </ReMobileContext.Provider>
  );
}

export function useReMobile() {
  const ctx = useContext(ReMobileContext);
  if (!ctx) {
    throw new Error("useReMobile must be used inside ReMobileProvider");
  }
  return ctx;
}
