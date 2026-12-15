import React, { useMemo, useState } from "react";
import {
  Award,
  Bell,
  Calendar,
  CheckCircle2,
  Download,
  Gift,
  KeyRound,
  Lock,
  LogIn,
  LogOut,
  MapPin,
  Plus,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Trash2,
  Upload,
  UserCog,
  UserPlus,
} from "lucide-react";
import { useReMobile } from "../../context/ReMobileContext";
import { SAMPLE_DEVICE_IMAGES, SUPPORTED_OEM_LIST } from "../../data/seedData";
import { fileToCompressedDataUrl } from "../../utils/imageUtils";
import {
  DeviceThumbnail,
  QRCodeBadge,
  StatusIndicator,
} from "../StatusIndicator";
import type { DeviceCondition, ReturnRequest } from "../../types/remobile";

type CustomerTab =
  | "register-device"
  | "track-returns"
  | "rewards"
  | "profile";

const TRACKING_STAGES = [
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

function getStageIndex(req: ReturnRequest): number {
  const idx = TRACKING_STAGES.indexOf(req.status);
  return idx >= 0 ? idx : 0;
}

function downloadCertificateHtml(req: ReturnRequest) {
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>RE-MOBILE Recycling Certificate — ${req.certificateId || req.id}</title>
<style>
  body { font-family: system-ui, -apple-system, sans-serif; background: #f8fafc; color: #0f172a; padding: 40px; }
  .card { max-width: 720px; margin: 0 auto; background: #ffffff; border: 2px solid #047857; border-radius: 12px; padding: 36px; }
  h1 { color: #047857; margin: 0 0 6px; font-size: 24px; }
  .sub { color: #475569; font-size: 13px; margin-bottom: 24px; }
  table { width: 100%; border-collapse: collapse; margin: 20px 0; font-size: 14px; }
  td { padding: 10px 0; border-bottom: 1px solid #e2e8f0; }
  td.label { color: #64748b; width: 42%; }
  .footer { margin-top: 24px; font-size: 12px; color: #64748b; }
</style>
</head>
<body>
  <div class="card">
    <h1>RE-MOBILE Certified Return &amp; Recovery Certificate</h1>
    <div class="sub">Return Your Phone. Restore Our Planet. · Certificate ID: ${req.certificateId || `CERT-${req.id}`}</div>
    <table>
      <tr><td class="label">Customer Name</td><td>${req.customerName}</td></tr>
      <tr><td class="label">Return Request ID</td><td>${req.id}</td></tr>
      <tr><td class="label">Device Returned</td><td>${req.brand} ${req.model} (${req.storageGb} GB)</td></tr>
      <tr><td class="label">Masked IMEI</td><td>•••••••••••${req.imeiLast4}</td></tr>
      <tr><td class="label">Final Processing Outcome</td><td>${req.processingOutcome}</td></tr>
      <tr><td class="label">Authorized Recycler</td><td>${req.assignedRecyclerName || "Certified Partner Facility"}</td></tr>
      <tr><td class="label">Manufacturer Hub</td><td>${req.manufacturerName}</td></tr>
      <tr><td class="label">Est. E-Waste Diverted</td><td>${req.ewasteDivertedGrams} grams</td></tr>
      <tr><td class="label">Est. CO2e Avoided</td><td>${req.carbonSavedKg.toFixed(1)} kg CO2e</td></tr>
    </table>
    <div class="footer">
      Data erasure attested by customer prior to collection. Processing verified through RE-MOBILE chain of custody.
    </div>
  </div>
</body>
</html>`;
  const blob = new Blob([html], { type: "text/html" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${req.certificateId || `CERT-${req.id}`}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function CustomerDashboard() {
  const {
    activeCustomer,
    customers,
    manufacturers,
    returns,
    rewardTransactions,
    notifications,
    loginCustomer,
    registerCustomer,
    updateCustomerProfile,
    logoutCustomer,
    createReturnRequest,
    redeemReward,
    markNotificationRead,
    setActiveView,
  } = useReMobile();

  const [tab, setTab] = useState<CustomerTab>("register-device");
  const [authMode, setAuthMode] = useState<"login" | "register" | "forgot">(
    "login"
  );
  const [loginEmail, setLoginEmail] = useState("ananya.sharma@example.com");
  const [forgotEmail, setForgotEmail] = useState("");
  const [authMessage, setAuthMessage] = useState<string | null>(null);

  // Registration form
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regAddress, setRegAddress] = useState("");
  const [regCity, setRegCity] = useState("Bengaluru, KA");
  const [regPostal, setRegPostal] = useState("560038");

  // Profile edit state
  const [profileName, setProfileName] = useState(activeCustomer?.name ?? "");
  const [profilePhone, setProfilePhone] = useState(activeCustomer?.phone ?? "");
  const [profileAddress, setProfileAddress] = useState(
    activeCustomer?.address ?? ""
  );
  const [profileSaved, setProfileSaved] = useState(false);

  // Device registration form
  const approvedManufacturers = useMemo(
    () => manufacturers.filter((m) => m.registrationStatus === "Approved"),
    [manufacturers]
  );

  const [brand, setBrand] = useState("Samsung");
  const [model, setModel] = useState("");
  const [imeiInput, setImeiInput] = useState("");
  const [deviceAgeMonths, setDeviceAgeMonths] = useState(24);
  const [declaredCondition, setDeclaredCondition] =
    useState<DeviceCondition>("Good");
  const [storageGb, setStorageGb] = useState(128);
  const [powersOn, setPowersOn] = useState(true);
  const [dataWipedConfirmed, setDataWipedConfirmed] = useState(false);
  const [reportedIssues, setReportedIssues] = useState("");
  const [images, setImages] = useState<string[]>([SAMPLE_DEVICE_IMAGES.mint]);
  const [manufacturerId, setManufacturerId] = useState(
    approvedManufacturers[0]?.id ?? ""
  );
  const [pickupDate, setPickupDate] = useState("2026-12-18");
  const [pickupWindow, setPickupWindow] = useState("13:00–16:00");
  const [pickupAddress, setPickupAddress] = useState(
    activeCustomer?.address ?? ""
  );
  const [pickupCity, setPickupCity] = useState(
    activeCustomer?.city ?? "Bengaluru, KA"
  );
  const [pickupPostal, setPickupPostal] = useState(
    activeCustomer?.postalCode ?? "560038"
  );
  const [submitBanner, setSubmitBanner] = useState<string | null>(null);
  const [selectedReturnId, setSelectedReturnId] = useState<string | null>(null);
  const [rewardNotice, setRewardNotice] = useState<string | null>(null);

  const customerReturns = useMemo(() => {
    if (!activeCustomer) return [];
    return returns.filter((r) => r.customerId === activeCustomer.id);
  }, [returns, activeCustomer]);

  const customerTransactions = useMemo(() => {
    if (!activeCustomer) return [];
    return rewardTransactions.filter((t) => t.customerId === activeCustomer.id);
  }, [rewardTransactions, activeCustomer]);

  const customerNotifs = useMemo(
    () => notifications.filter((n) => n.recipientRole === "customer"),
    [notifications]
  );

  const ecoContribution = useMemo(() => {
    return {
      totalCo2: customerReturns.reduce((s, r) => s + r.carbonSavedKg, 0),
      totalGrams: customerReturns.reduce(
        (s, r) => s + r.ewasteDivertedGrams,
        0
      ),
      completedCount: customerReturns.filter((r) => r.status === "Completed")
        .length,
    };
  }, [customerReturns]);

  const activeTrackedReturn =
    customerReturns.find((r) => r.id === selectedReturnId) ??
    customerReturns[0] ??
    null;

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const res = loginCustomer(loginEmail);
    setAuthMessage(res.message);
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim() || !regEmail.trim() || !regAddress.trim()) {
      setAuthMessage("Please complete name, email, and pickup street address.");
      return;
    }
    const res = registerCustomer({
      name: regName,
      email: regEmail,
      phone: regPhone || "+91 98200 11223",
      address: regAddress,
      city: regCity,
      postalCode: regPostal,
    });
    setAuthMessage(res.message);
  };

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail.includes("@")) {
      setAuthMessage("Enter a valid registered email address.");
      return;
    }
    setAuthMessage(
      `Password reset link queued for ${forgotEmail}. Use your email below to sign in.`
    );
    setAuthMode("login");
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    const processed: string[] = [];
    for (const f of files.slice(0, 4 - images.length)) {
      const { dataUrl } = await fileToCompressedDataUrl(f);
      processed.push(dataUrl);
    }
    setImages((prev) => [...prev, ...processed].slice(0, 4));
    e.target.value = "";
  };

  const handleCreateReturn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCustomer) return;
    const cleanDigits = imeiInput.replace(/\D/g, "");
    if (!model.trim() || cleanDigits.length < 4 || !manufacturerId) {
      setSubmitBanner(
        "Please enter the mobile model, at least the last 4 IMEI digits, and select a manufacturer."
      );
      return;
    }
    if (!dataWipedConfirmed) {
      setSubmitBanner(
        "You must confirm personal data erasure before scheduling pickup."
      );
      return;
    }
    const imeiLast4 = cleanDigits.slice(-4);
    const created = createReturnRequest({
      brand,
      model: model.trim(),
      imeiLast4,
      deviceAgeMonths: Number(deviceAgeMonths),
      declaredCondition,
      storageGb,
      powersOn,
      dataWipedConfirmed,
      reportedIssues: reportedIssues.trim() || "No functional issues reported.",
      images: images.length > 0 ? images : [SAMPLE_DEVICE_IMAGES.mint],
      manufacturerId,
      pickupDate,
      pickupWindow,
      pickupAddress: pickupAddress.trim() || activeCustomer.address,
      pickupCity: pickupCity.trim() || activeCustomer.city,
      pickupPostalCode: pickupPostal.trim() || activeCustomer.postalCode,
    });
    if (created) {
      setSubmitBanner(
        `Return ${created.id} created (IMEI masked to ••••${imeiLast4}). QR pickup pass generated.`
      );
      setModel("");
      setImeiInput("");
      setReportedIssues("");
      setDataWipedConfirmed(false);
      setSelectedReturnId(created.id);
      setTab("track-returns");
    }
  };

  if (!activeCustomer) {
    return (
      <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4 mb-6">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">
                Customer Portal Access
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Sign in, register, or reset your password to manage returns.
              </p>
            </div>
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0">
              {(["login", "register", "forgot"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    setAuthMode(m);
                    setAuthMessage(null);
                  }}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    authMode === m
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {m === "login"
                    ? "Sign In"
                    : m === "register"
                    ? "Register"
                    : "Forgot Password"}
                </button>
              ))}
            </div>
          </div>

          {authMessage && (
            <div className="mb-5 px-4 py-3 rounded-lg bg-slate-100 border border-slate-200 text-sm text-slate-800">
              {authMessage}
            </div>
          )}

          {authMode === "login" && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Customer Email
                </label>
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg whitespace-nowrap"
              >
                <LogIn className="w-4 h-4" />
                <span>Sign In to Customer Dashboard</span>
              </button>
            </form>
          )}

          {authMode === "register" && (
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  required
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="Full Name"
                  className="px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
                />
                <input
                  type="email"
                  required
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="Email Address"
                  className="px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="tel"
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  placeholder="Phone Number"
                  className="px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
                />
                <input
                  type="text"
                  required
                  value={regAddress}
                  onChange={(e) => setRegAddress(e.target.value)}
                  placeholder="Street Address"
                  className="px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <input
                  type="text"
                  value={regCity}
                  onChange={(e) => setRegCity(e.target.value)}
                  placeholder="City & State"
                  className="px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
                />
                <input
                  type="text"
                  value={regPostal}
                  onChange={(e) => setRegPostal(e.target.value)}
                  placeholder="Postal Code"
                  className="px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg whitespace-nowrap"
              >
                <UserPlus className="w-4 h-4" />
                <span>Create Customer Account</span>
              </button>
            </form>
          )}

          {authMode === "forgot" && (
            <form onSubmit={handleForgotSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Registered Email for Password Reset
                </label>
                <input
                  type="email"
                  required
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg whitespace-nowrap"
              >
                <KeyRound className="w-4 h-4" />
                <span>Send Reset Instructions</span>
              </button>
            </form>
          )}
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6">
          <h3 className="text-sm font-semibold text-slate-900 mb-2">
            Demo Customer Accounts
          </h3>
          <div className="divide-y divide-slate-100">
            {customers.map((c) => (
              <div
                key={c.id}
                className="py-3 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">
                    {c.name}
                  </p>
                  <p className="text-xs text-slate-500 truncate">{c.email}</p>
                </div>
                <button
                  type="button"
                  onClick={() => loginCustomer(c.email)}
                  className="px-3 py-1.5 text-xs font-medium text-emerald-700 border border-emerald-200 hover:bg-emerald-50 rounded-lg whitespace-nowrap shrink-0"
                >
                  Use Account
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Summary */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span>Customer Portal</span>
            <span aria-hidden="true">·</span>
            <span>{activeCustomer.email}</span>
            <span aria-hidden="true">·</span>
            <span>{activeCustomer.city}</span>
          </div>
          <h2 className="text-2xl font-semibold text-slate-900">
            Welcome back, {activeCustomer.name}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-6">
          <div>
            <p className="text-xs text-slate-500">Reward Points</p>
            <p className="text-xl font-semibold text-emerald-700 font-mono tabular-nums">
              {activeCustomer.rewardPoints.toLocaleString()} pts
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Est. CO₂e Avoided</p>
            <p className="text-xl font-semibold text-slate-900 font-mono tabular-nums">
              {ecoContribution.totalCo2.toFixed(1)} kg
            </p>
          </div>
          <button
            type="button"
            onClick={logoutCustomer}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 border border-slate-200 hover:bg-slate-50 rounded-lg whitespace-nowrap shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Switch Account</span>
          </button>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
          <button
            type="button"
            onClick={() => setTab("register-device")}
            className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              tab === "register-device"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Register Phone &amp; Pickup
          </button>
          <button
            type="button"
            onClick={() => setTab("track-returns")}
            className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              tab === "track-returns"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Track Returns &amp; Certificates ({customerReturns.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("rewards")}
            className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              tab === "rewards"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Rewards, Badges &amp; Alerts
          </button>
          <button
            type="button"
            onClick={() => {
              setProfileName(activeCustomer.name);
              setProfilePhone(activeCustomer.phone);
              setProfileAddress(activeCustomer.address);
              setProfileSaved(false);
              setTab("profile");
            }}
            className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              tab === "profile"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Profile Settings
          </button>
        </div>

        <button
          type="button"
          onClick={() => setActiveView("ai-evaluation")}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg whitespace-nowrap shrink-0"
        >
          <Sparkles className="w-3.5 h-3.5 text-emerald-700" />
          <span>Preliminary AI Condition Check</span>
        </button>
      </div>

      {submitBanner && (
        <div className="px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-900 flex items-center justify-between gap-4">
          <span>{submitBanner}</span>
          <button
            type="button"
            onClick={() => setSubmitBanner(null)}
            className="text-xs font-medium text-emerald-800 hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* TAB 1: Register Phone & Schedule Pickup */}
      {tab === "register-device" && (
        <form
          onSubmit={handleCreateReturn}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
        >
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                01. Phone Specifications, Age &amp; Images
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Full IMEI numbers are never stored or displayed in logs—only the
                final 4 digits are retained for verification.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Mobile Brand
                </label>
                <select
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                >
                  {SUPPORTED_OEM_LIST.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Model Name
                </label>
                <input
                  type="text"
                  required
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  placeholder="e.g. Galaxy S23 Ultra"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  IMEI (Masked to Last 4)
                </label>
                <input
                  type="text"
                  required
                  value={imeiInput}
                  onChange={(e) => setImeiInput(e.target.value)}
                  placeholder="Enter IMEI or last 4 digits"
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Device Age (Months)
                </label>
                <input
                  type="number"
                  min={1}
                  max={120}
                  value={deviceAgeMonths}
                  onChange={(e) => setDeviceAgeMonths(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Phone Condition
                </label>
                <select
                  value={declaredCondition}
                  onChange={(e) =>
                    setDeclaredCondition(e.target.value as DeviceCondition)
                  }
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                >
                  <option value="Excellent">Excellent</option>
                  <option value="Good">Good</option>
                  <option value="Fair">Fair</option>
                  <option value="Poor">Poor</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Storage Capacity
                </label>
                <select
                  value={storageGb}
                  onChange={(e) => setStorageGb(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                >
                  <option value={64}>64 GB</option>
                  <option value={128}>128 GB</option>
                  <option value={256}>256 GB</option>
                  <option value={512}>512 GB</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setPowersOn(true)}
                className={`px-3.5 py-2 text-xs font-medium rounded-lg border ${
                  powersOn
                    ? "bg-emerald-50 border-emerald-600 text-emerald-800"
                    : "bg-white border-slate-200 text-slate-600"
                }`}
              >
                Device Powers On
              </button>
              <button
                type="button"
                onClick={() => setPowersOn(false)}
                className={`px-3.5 py-2 text-xs font-medium rounded-lg border ${
                  !powersOn
                    ? "bg-amber-50 border-amber-600 text-amber-800"
                    : "bg-white border-slate-200 text-slate-600"
                }`}
              >
                Does Not Power On
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Reported Physical / Hardware Notes
              </label>
              <textarea
                rows={2}
                value={reportedIssues}
                onChange={(e) => setReportedIssues(e.target.value)}
                placeholder="Describe screen scratches, battery issues, or missing accessories..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-medium text-slate-700">
                  Upload Multiple Device Images (up to 4)
                </label>
                <div className="flex items-center gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setImages([SAMPLE_DEVICE_IMAGES.cracked])}
                    className="text-slate-600 hover:text-slate-900 underline"
                  >
                    Cracked Sample
                  </button>
                  <span className="text-slate-300">·</span>
                  <button
                    type="button"
                    onClick={() => setImages([SAMPLE_DEVICE_IMAGES.scuffed])}
                    className="text-slate-600 hover:text-slate-900 underline"
                  >
                    Scuffed Sample
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {images.map((imgUrl, idx) => (
                  <div
                    key={idx}
                    className="relative aspect-[4/3] rounded-lg overflow-hidden border border-slate-200 bg-slate-100"
                  >
                    <img
                      src={imgUrl}
                      alt={`Device upload ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setImages((prev) => prev.filter((_, i) => i !== idx))
                      }
                      aria-label="Remove image"
                      className="absolute top-1.5 right-1.5 p-1 bg-white/90 text-slate-700 hover:text-rose-600 rounded-md border border-slate-200"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
                {images.length < 4 && (
                  <label className="aspect-[4/3] rounded-lg border border-dashed border-slate-300 hover:border-emerald-600 hover:bg-emerald-50/40 flex flex-col items-center justify-center gap-1 cursor-pointer">
                    <Upload className="w-4 h-4 text-slate-500" />
                    <span className="text-xs font-medium text-slate-600">
                      Add Photo
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                02. Manufacturer, Data Wipe &amp; Pickup
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Select a configurable manufacturer destination and schedule pickup.
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Manufacturer Processing Hub
              </label>
              <select
                value={manufacturerId}
                onChange={(e) => setManufacturerId(e.target.value)}
                required
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
              >
                {approvedManufacturers.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Pickup Date
                </label>
                <input
                  type="date"
                  required
                  value={pickupDate}
                  onChange={(e) => setPickupDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Time Window
                </label>
                <select
                  value={pickupWindow}
                  onChange={(e) => setPickupWindow(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                >
                  <option value="09:00–12:00">09:00–12:00</option>
                  <option value="13:00–16:00">13:00–16:00</option>
                  <option value="17:00–20:00">17:00–20:00</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Doorstep Pickup Address
              </label>
              <input
                type="text"
                required
                value={pickupAddress}
                onChange={(e) => setPickupAddress(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <input
                type="text"
                required
                value={pickupCity}
                onChange={(e) => setPickupCity(e.target.value)}
                placeholder="City"
                className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
              <input
                type="text"
                required
                value={pickupPostal}
                onChange={(e) => setPickupPostal(e.target.value)}
                placeholder="Postal Code"
                className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>

            {/* Data Wipe Security Confirmation */}
            <label className="flex items-start gap-2.5 p-3.5 rounded-lg bg-slate-50 border border-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={dataWipedConfirmed}
                onChange={(e) => setDataWipedConfirmed(e.target.checked)}
                className="mt-0.5 rounded border-slate-300 text-emerald-700"
              />
              <span className="text-xs text-slate-700 leading-relaxed">
                <strong className="text-slate-900 flex items-center gap-1">
                  <Lock className="w-3 h-3 text-emerald-700" />
                  Personal Data Erasure Attestation
                </strong>
                I confirm that SIM/SD cards are removed, accounts are signed
                out, and a factory reset has erased personal data prior to
                handover.
              </span>
            </label>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs text-slate-500">Est. Non-Cash Rewards</p>
                <p className="text-base font-semibold text-emerald-700 font-mono tabular-nums">
                  {declaredCondition === "Excellent"
                    ? "820 pts"
                    : declaredCondition === "Good"
                    ? "660 pts"
                    : declaredCondition === "Fair"
                    ? "480 pts"
                    : "250 pts"}
                </p>
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Submit Pickup Request</span>
              </button>
            </div>
          </div>
        </form>
      )}

      {/* TAB 2: Track Returned Phones (9 Stages + QR + Certificate) */}
      {tab === "track-returns" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
            <div className="p-4 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900">
                Return History &amp; Active Pickups
              </h3>
              <span className="text-xs font-mono text-slate-500 tabular-nums">
                {customerReturns.length} total
              </span>
            </div>

            {customerReturns.length === 0 ? (
              <div className="p-8 text-center">
                <Smartphone className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                <p className="text-sm text-slate-600">
                  No phones registered yet.
                </p>
              </div>
            ) : (
              customerReturns.map((req) => (
                <button
                  key={req.id}
                  type="button"
                  onClick={() => setSelectedReturnId(req.id)}
                  className={`w-full text-left p-4 flex items-start gap-3 transition-colors ${
                    activeTrackedReturn?.id === req.id
                      ? "bg-emerald-50/60"
                      : "hover:bg-slate-50"
                  }`}
                >
                  <DeviceThumbnail
                    src={req.images[0]}
                    alt={`${req.brand} ${req.model}`}
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-900 truncate">
                        {req.brand} {req.model}
                      </span>
                      <span className="text-xs font-mono text-slate-500 shrink-0">
                        {req.id}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 truncate">
                      IMEI ••••{req.imeiLast4} · {req.declaredCondition} ·{" "}
                      {req.deviceAgeMonths} mos
                    </p>
                    <StatusIndicator status={req.status} />
                  </div>
                </button>
              ))
            )}
          </div>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
            {activeTrackedReturn ? (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-slate-200">
                  <div className="flex items-start gap-4">
                    <QRCodeBadge value={activeTrackedReturn.qrToken} size={88} />
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-mono">
                        <span>{activeTrackedReturn.id}</span>
                        <span>·</span>
                        <span>IMEI ••••{activeTrackedReturn.imeiLast4}</span>
                        <span>·</span>
                        <span>QR {activeTrackedReturn.qrToken}</span>
                      </div>
                      <h3 className="text-lg font-semibold text-slate-900 mt-1">
                        {activeTrackedReturn.brand} {activeTrackedReturn.model} (
                        {activeTrackedReturn.storageGb} GB)
                      </h3>
                      <div className="mt-1.5">
                        <StatusIndicator status={activeTrackedReturn.status} />
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col items-start sm:items-end gap-2">
                    <p className="text-sm font-semibold text-emerald-700 font-mono tabular-nums">
                      {activeTrackedReturn.pointsCredited
                        ? `+${activeTrackedReturn.awardedPoints} pts Credited`
                        : `~${activeTrackedReturn.estimatedRewardPoints} pts Est.`}
                    </p>
                    {activeTrackedReturn.status === "Completed" && (
                      <button
                        type="button"
                        onClick={() =>
                          downloadCertificateHtml(activeTrackedReturn)
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg whitespace-nowrap"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download Certificate</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* 9-Stage Progress */}
                <div>
                  <h4 className="text-xs font-semibold text-slate-700 mb-3">
                    9-Stage Timestamped Reverse Logistics Progress
                  </h4>
                  <div className="grid grid-cols-3 sm:grid-cols-9 gap-1.5">
                    {TRACKING_STAGES.map((stage, index) => {
                      const currentIdx = getStageIndex(activeTrackedReturn);
                      const completed =
                        activeTrackedReturn.status !== "Request Rejected" &&
                        index <= currentIdx;
                      return (
                        <div key={stage} className="space-y-1">
                          <div
                            className={`h-1.5 rounded-full ${
                              activeTrackedReturn.status === "Request Rejected"
                                ? "bg-rose-300"
                                : completed
                                ? "bg-emerald-600"
                                : "bg-slate-200"
                            }`}
                          />
                          <p
                            className={`text-[10px] leading-tight ${
                              completed
                                ? "font-medium text-slate-900"
                                : "text-slate-400"
                            }`}
                          >
                            {stage}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-4 border-y border-slate-100 text-xs">
                  <div>
                    <span className="text-slate-500 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" /> Pickup Schedule
                    </span>
                    <p className="font-medium text-slate-900 font-mono mt-1">
                      {activeTrackedReturn.pickupDate} ·{" "}
                      {activeTrackedReturn.pickupWindow}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" /> Collection Hub
                    </span>
                    <p className="font-medium text-slate-900 mt-1">
                      {activeTrackedReturn.assignedCollectionCentre}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500 flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5" /> Data Wipe Status
                    </span>
                    <p className="font-medium text-emerald-700 mt-1">
                      {activeTrackedReturn.dataWipedConfirmed
                        ? "Customer Attested"
                        : "Pending"}
                    </p>
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-semibold text-slate-700 mb-3">
                    Chain-of-Custody Audit Log
                  </h4>
                  <div className="space-y-3">
                    {[...activeTrackedReturn.timeline]
                      .reverse()
                      .map((ev, idx) => (
                        <div
                          key={idx}
                          className="flex items-start gap-3 text-xs"
                        >
                          <span className="font-mono text-slate-400 tabular-nums shrink-0 pt-0.5">
                            {ev.timestamp}
                          </span>
                          <div>
                            <p className="font-medium text-slate-900">
                              {ev.stage} ·{" "}
                              <span className="text-slate-500 font-normal">
                                {ev.actor}
                              </span>
                            </p>
                            <p className="text-slate-600 mt-0.5">{ev.note}</p>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-500">
                Select a return request to view QR code and tracking timeline.
              </p>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: Rewards, Badges & Notifications */}
      {tab === "rewards" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-semibold text-slate-900">
                    Manufacturer Coupons &amp; Perks
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Configurable partner coupons; points hold no guaranteed cash
                    value.
                  </p>
                </div>
                <Award className="w-5 h-5 text-emerald-700" />
              </div>

              {rewardNotice && (
                <div className="px-3.5 py-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
                  {rewardNotice}
                </div>
              )}

              <div className="divide-y divide-slate-100">
                {[
                  {
                    title: "Samsung ReNew Accessory Coupon",
                    cost: 500,
                    desc: "Configurable manufacturer voucher for certified accessories.",
                  },
                  {
                    title: "Apple Circular Refurbished Upgrade Pass",
                    cost: 900,
                    desc: "Priority trade-in coupon on certified refurbished handsets.",
                  },
                  {
                    title: "20 kg Community E-Waste Drive Sponsorship",
                    cost: 300,
                    desc: "Funds formal urban collection bins in your city.",
                  },
                ].map((offer) => {
                  const canAfford = activeCustomer.rewardPoints >= offer.cost;
                  return (
                    <div
                      key={offer.title}
                      className="py-3.5 flex items-center justify-between gap-4"
                    >
                      <div>
                        <p className="text-sm font-medium text-slate-900">
                          {offer.title}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {offer.desc}
                        </p>
                        <p className="text-xs font-mono font-semibold text-emerald-700 mt-1 tabular-nums">
                          {offer.cost} pts
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => {
                          if (redeemReward(offer.title, offer.cost)) {
                            setRewardNotice(
                              `Claimed "${offer.title}" (${offer.cost} pts).`
                            );
                          }
                        }}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 ${
                          canAfford
                            ? "bg-slate-900 text-white hover:bg-slate-800"
                            : "bg-slate-100 text-slate-400 cursor-not-allowed"
                        }`}
                      >
                        <Gift className="w-3.5 h-3.5" />
                        <span>Claim</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Environmental Contribution Badges */}
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
              <h3 className="text-sm font-semibold text-slate-900">
                Environmental Contribution Badges
              </h3>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 mb-1" />
                  <p className="font-semibold text-slate-900">
                    Circular Starter
                  </p>
                  <p className="text-slate-600 mt-0.5">
                    {customerReturns.length >= 1
                      ? "Unlocked · First phone registered"
                      : "Register 1 device"}
                  </p>
                </div>
                <div
                  className={`p-3 rounded-lg border ${
                    ecoContribution.completedCount >= 1
                      ? "bg-emerald-50 border-emerald-200"
                      : "bg-slate-50 border-slate-200 opacity-70"
                  }`}
                >
                  <Award className="w-4 h-4 text-emerald-700 mb-1" />
                  <p className="font-semibold text-slate-900">
                    Verified Recycler
                  </p>
                  <p className="text-slate-600 mt-0.5">
                    {ecoContribution.completedCount >= 1
                      ? "Unlocked · Certificate issued"
                      : "Complete 1 return"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-6">
            {/* Notifications Feed */}
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="p-4 border-b border-slate-200 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                  <Bell className="w-4 h-4 text-emerald-700" />
                  <span>Customer Notifications</span>
                </h3>
                <span className="text-xs font-mono text-slate-500 tabular-nums">
                  {customerNotifs.filter((n) => !n.read).length} unread
                </span>
              </div>
              <div className="divide-y divide-slate-100">
                {customerNotifs.map((n) => (
                  <div
                    key={n.id}
                    className={`p-4 flex items-start justify-between gap-4 text-xs ${
                      n.read ? "bg-white" : "bg-emerald-50/40"
                    }`}
                  >
                    <div>
                      <p className="font-semibold text-slate-900">{n.title}</p>
                      <p className="text-slate-600 mt-0.5">{n.message}</p>
                      <p className="text-slate-400 font-mono mt-1">
                        {n.timestamp}
                      </p>
                    </div>
                    {!n.read && (
                      <button
                        type="button"
                        onClick={() => markNotificationRead(n.id)}
                        className="text-xs font-medium text-emerald-700 hover:underline whitespace-nowrap shrink-0"
                      >
                        Mark Read
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Points Transaction Ledger */}
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="p-4 border-b border-slate-200 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900">
                  Reward Points History
                </h3>
                <span className="text-xs font-mono text-slate-500 tabular-nums">
                  Balance: {activeCustomer.rewardPoints} pts
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                      <th className="py-3 px-4">Date</th>
                      <th className="py-3 px-4">Activity</th>
                      <th className="py-3 px-4 text-right">Points</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {customerTransactions.map((tx) => (
                      <tr key={tx.id}>
                        <td className="py-3 px-4 font-mono text-slate-500 tabular-nums">
                          {tx.createdAt}
                        </td>
                        <td className="py-3 px-4 text-slate-900 font-medium">
                          {tx.title}
                        </td>
                        <td
                          className={`py-3 px-4 text-right font-mono font-semibold tabular-nums ${
                            tx.pointsDelta >= 0
                              ? "text-emerald-700"
                              : "text-slate-700"
                          }`}
                        >
                          {tx.pointsDelta >= 0
                            ? `+${tx.pointsDelta}`
                            : tx.pointsDelta}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: Profile Management */}
      {tab === "profile" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateCustomerProfile({
              name: profileName.trim() || activeCustomer.name,
              phone: profilePhone.trim() || activeCustomer.phone,
              address: profileAddress.trim() || activeCustomer.address,
            });
            setProfileSaved(true);
          }}
          className="max-w-xl bg-white border border-slate-200 rounded-xl p-6 space-y-4"
        >
          <div className="flex items-center gap-2">
            <UserCog className="w-4 h-4 text-emerald-700" />
            <h3 className="text-base font-semibold text-slate-900">
              Customer Profile Management
            </h3>
          </div>
          {profileSaved && (
            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
              Profile details updated.
            </div>
          )}
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Full Name
            </label>
            <input
              type="text"
              value={profileName}
              onChange={(e) => setProfileName(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Phone Number
            </label>
            <input
              type="text"
              value={profilePhone}
              onChange={(e) => setProfilePhone(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Default Pickup Street Address
            </label>
            <input
              type="text"
              value={profileAddress}
              onChange={(e) => setProfileAddress(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 text-xs font-medium text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg"
          >
            Save Profile
          </button>
        </form>
      )}
    </div>
  );
}
