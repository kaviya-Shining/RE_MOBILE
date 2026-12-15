import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  BarChart3,
  Building2,
  Plus,
  Recycle,
  Search,
  ShieldCheck,
  Truck,
  Users,
} from "lucide-react";
import { useReMobile } from "../../context/ReMobileContext";
import { StatusIndicator } from "../StatusIndicator";

type AdminTab = "overview" | "returns" | "users" | "partners" | "complaints";

export function AdminDashboard() {
  const {
    customers,
    partners,
    manufacturers,
    recyclers,
    returns,
    complaints,
    toggleCustomerStatus,
    addDeliveryPartner,
    updatePartnerProfile,
    updateManufacturerStatus,
    addManufacturer,
    updateRecyclerStatus,
    reassignPickupPartner,
    resolveComplaint,
    setActiveView,
  } = useReMobile();

  const [tab, setTab] = useState<AdminTab>("overview");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  // Add Delivery Partner
  const [newPartnerName, setNewPartnerName] = useState("");
  const [newPartnerEmail, setNewPartnerEmail] = useState("");
  const [newPartnerZone, setNewPartnerZone] = useState("Bengaluru South");
  const [newPartnerVehicle, setNewPartnerVehicle] = useState("Electric Van");

  // Add Manufacturer
  const [newMfgName, setNewMfgName] = useState("");
  const [newMfgCentre, setNewMfgCentre] = useState("");
  const [newMfgBrands, setNewMfgBrands] = useState("Vivo, Realme");

  const [resolutionDrafts, setResolutionDrafts] = useState<
    Record<string, string>
  >({});

  const metrics = useMemo(() => {
    const completed = returns.filter((r) => r.status === "Completed").length;
    const pending = returns.filter(
      (r) => !["Completed", "Request Rejected"].includes(r.status)
    ).length;
    const inspecting = returns.filter(
      (r) => r.status === "Under Inspection"
    ).length;
    const refurbished = returns.filter(
      (r) => r.processingOutcome === "Refurbished"
    ).length;
    const recycled = returns.filter(
      (r) =>
        r.processingOutcome === "Responsible Recycling" ||
        r.processingOutcome === "Component Recovery"
    ).length;

    const byMfg = manufacturers.map((m) => ({
      name: m.name.split(" (")[0],
      count: returns.filter((r) => r.manufacturerId === m.id).length,
    }));

    return {
      completed,
      pending,
      inspecting,
      refurbished,
      recycled,
      byMfg,
      totalCo2: returns.reduce((s, r) => s + r.carbonSavedKg, 0),
    };
  }, [returns, manufacturers]);

  const filteredReturns = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return returns.filter((r) => {
      if (statusFilter !== "ALL" && r.status !== statusFilter) return false;
      if (!q) return true;
      return (
        r.id.toLowerCase().includes(q) ||
        r.customerName.toLowerCase().includes(q) ||
        r.brand.toLowerCase().includes(q) ||
        r.model.toLowerCase().includes(q)
      );
    });
  }, [returns, searchQuery, statusFilter]);

  return (
    <div className="space-y-6">
      {/* KPI Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: "Customers", val: customers.length },
          { label: "Manufacturers", val: manufacturers.length },
          { label: "Delivery Partners", val: partners.length },
          { label: "Recyclers", val: recyclers.length },
          { label: "Completed Pickups", val: metrics.completed },
          { label: "Pending Pickups", val: metrics.pending },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="bg-white border border-slate-200 rounded-xl p-4"
          >
            <p className="text-xs text-slate-500">{kpi.label}</p>
            <p className="text-2xl font-semibold font-mono text-slate-900 tabular-nums mt-1">
              {kpi.val}
            </p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
          {(
            [
              { id: "overview", label: "Analytics & Trends", icon: BarChart3 },
              { id: "returns", label: "All Return Requests", icon: ShieldCheck },
              { id: "users", label: "Customers & Couriers", icon: Users },
              {
                id: "partners",
                label: "OEMs & Recyclers",
                icon: Building2,
              },
              {
                id: "complaints",
                label: `Complaints (${complaints.length})`,
                icon: AlertCircle,
              },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md whitespace-nowrap ${
                tab === item.id
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <item.icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setActiveView("impact")}
          className="px-4 py-2 text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 rounded-lg whitespace-nowrap"
        >
          Open Environmental Impact View
        </button>
      </div>

      {/* TAB 1: Overview & Interactive Charts */}
      {tab === "overview" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900">
                Monthly Return Trends (Devices Collected)
              </h3>
              <span className="text-xs font-mono text-emerald-700 font-semibold tabular-nums">
                {returns.length} Active / Logged
              </span>
            </div>
            <svg
              viewBox="0 0 600 210"
              className="w-full h-52"
              role="img"
              aria-label="Monthly return volume trend"
            >
              {[
                { m: "Jul", c: 12 },
                { m: "Aug", c: 19 },
                { m: "Sep", c: 24 },
                { m: "Oct", c: 31 },
                { m: "Nov", c: 38 },
                { m: "Dec", c: 35 + returns.length },
              ].map((pt, idx) => {
                const h = Math.min(140, Math.round((pt.c / 50) * 140));
                const x = 44 + idx * 90;
                const y = 170 - h;
                return (
                  <g key={pt.m}>
                    <rect
                      x={x}
                      y={y}
                      width="42"
                      height={h}
                      rx="6"
                      fill={idx === 5 ? "#047857" : "#cbd5e1"}
                    />
                    <text
                      x={x + 21}
                      y={y - 8}
                      textAnchor="middle"
                      className="fill-slate-700 text-[11px] font-mono"
                    >
                      {pt.c}
                    </text>
                    <text
                      x={x + 21}
                      y="194"
                      textAnchor="middle"
                      className="fill-slate-500 text-[12px]"
                    >
                      {pt.m}
                    </text>
                  </g>
                );
              })}
              <line
                x1="24"
                y1="171"
                x2="576"
                y2="171"
                stroke="#e2e8f0"
                strokeWidth="1"
              />
            </svg>
          </div>

          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <h3 className="text-base font-semibold text-slate-900">
              Manufacturer-Wise Collection Breakdown
            </h3>
            <div className="space-y-3.5">
              {metrics.byMfg.map((row) => (
                <div key={row.name}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-medium text-slate-700 truncate pr-3">
                      {row.name}
                    </span>
                    <span className="font-mono text-slate-900 tabular-nums shrink-0">
                      {row.count} phones
                    </span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-600 rounded-full"
                      style={{
                        width: `${Math.max(
                          8,
                          Math.round(
                            (row.count / Math.max(1, returns.length)) * 100
                          )
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-slate-100 grid grid-cols-3 gap-3 text-center">
              <div className="p-3 rounded-lg bg-slate-50">
                <p className="text-[11px] text-slate-500">Inspecting</p>
                <p className="text-base font-mono font-semibold text-slate-900 tabular-nums">
                  {metrics.inspecting}
                </p>
              </div>
              <div className="p-3 rounded-lg bg-slate-50">
                <p className="text-[11px] text-slate-500">Refurbished</p>
                <p className="text-base font-mono font-semibold text-emerald-700 tabular-nums">
                  {metrics.refurbished}
                </p>
              </div>
              <div className="p-3 rounded-lg bg-slate-50">
                <p className="text-[11px] text-slate-500">Recycled</p>
                <p className="text-base font-mono font-semibold text-emerald-700 tabular-nums">
                  {metrics.recycled}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: All Return Requests */}
      {tab === "returns" && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row gap-3 justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search ID, customer, brand, or model..."
                className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
            >
              <option value="ALL">All 9 Tracking Statuses</option>
              <option value="Pickup Requested">Pickup Requested</option>
              <option value="Partner Assigned">Partner Assigned</option>
              <option value="Pickup Confirmed">Pickup Confirmed</option>
              <option value="Device Collected">Device Collected</option>
              <option value="In Transit">In Transit</option>
              <option value="Received at Collection Centre">
                Received at Collection Centre
              </option>
              <option value="Under Inspection">Under Inspection</option>
              <option value="Refurbishment / Recycling">
                Refurbishment / Recycling
              </option>
              <option value="Completed">Completed</option>
              <option value="Request Rejected">Request Rejected</option>
            </select>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                  <th className="py-3 px-4">ID</th>
                  <th className="py-3 px-4">Device</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Courier</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Est. CO₂e</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredReturns.map((req) => (
                  <tr key={req.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-mono font-medium text-slate-900">
                      {req.id}
                    </td>
                    <td className="py-3 px-4">
                      {req.brand} {req.model} ·{" "}
                      <span className="font-mono text-slate-500">
                        ••••{req.imeiLast4}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-700">
                      {req.customerName}
                    </td>
                    <td className="py-3 px-4">
                      <select
                        value={req.assignedPartnerId || ""}
                        onChange={(e) => {
                          if (e.target.value) {
                            reassignPickupPartner(req.id, e.target.value);
                          }
                        }}
                        className="px-2 py-1 text-xs bg-white border border-slate-200 rounded"
                      >
                        <option value="">Unassigned</option>
                        {partners.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 px-4">
                      <StatusIndicator status={req.status} />
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-emerald-700">
                      {req.carbonSavedKg.toFixed(1)} kg
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: Customers & Couriers */}
      {tab === "users" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="p-4 border-b border-slate-200">
              <h3 className="text-sm font-semibold text-slate-900">
                Customer Accounts ({customers.length})
              </h3>
            </div>
            <div className="divide-y divide-slate-100">
              {customers.map((c) => (
                <div
                  key={c.id}
                  className="p-4 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">
                      {c.name}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {c.email} · {c.rewardPoints} pts
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleCustomerStatus(c.id)}
                    className={`px-3 py-1 text-xs font-medium rounded-lg border ${
                      c.status === "Active"
                        ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                        : "bg-rose-50 border-rose-200 text-rose-700"
                    }`}
                  >
                    {c.status}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 space-y-6">
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="p-4 border-b border-slate-200 flex items-center gap-2">
                <Truck className="w-4 h-4 text-slate-600" />
                <h3 className="text-sm font-semibold text-slate-900">
                  Delivery Partners ({partners.length})
                </h3>
              </div>
              <div className="divide-y divide-slate-100">
                {partners.map((p) => (
                  <div
                    key={p.id}
                    className="p-4 flex items-center justify-between gap-4"
                  >
                    <div>
                      <p className="text-sm font-medium text-slate-900">
                        {p.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {p.zone} · {p.completedPickups} pickups
                      </p>
                    </div>
                    <select
                      value={p.status}
                      onChange={(e) =>
                        updatePartnerProfile(p.id, {
                          status: e.target.value as typeof p.status,
                        })
                      }
                      className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                    >
                      <option value="Available">Available</option>
                      <option value="On Route">On Route</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>
                ))}
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newPartnerName.trim() || !newPartnerEmail.trim()) return;
                addDeliveryPartner({
                  name: newPartnerName.trim(),
                  email: newPartnerEmail.trim(),
                  phone: "+91 98111 00211",
                  zone: newPartnerZone,
                  vehicleType: newPartnerVehicle,
                  status: "Available",
                });
                setNewPartnerName("");
                setNewPartnerEmail("");
              }}
              className="bg-white border border-slate-200 rounded-xl p-5 space-y-3"
            >
              <h4 className="text-sm font-semibold text-slate-900">
                Register Delivery Partner
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={newPartnerName}
                  onChange={(e) => setNewPartnerName(e.target.value)}
                  placeholder="Full name"
                  className="px-3 py-2 text-xs border border-slate-300 rounded-lg"
                />
                <input
                  type="email"
                  required
                  value={newPartnerEmail}
                  onChange={(e) => setNewPartnerEmail(e.target.value)}
                  placeholder="Email"
                  className="px-3 py-2 text-xs border border-slate-300 rounded-lg"
                />
                <input
                  type="text"
                  value={newPartnerZone}
                  onChange={(e) => setNewPartnerZone(e.target.value)}
                  placeholder="Zone"
                  className="px-3 py-2 text-xs border border-slate-300 rounded-lg"
                />
                <input
                  type="text"
                  value={newPartnerVehicle}
                  onChange={(e) => setNewPartnerVehicle(e.target.value)}
                  placeholder="Vehicle"
                  className="px-3 py-2 text-xs border border-slate-300 rounded-lg"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Partner</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* TAB 4: Manufacturers & Recycling Partners */}
      {tab === "partners" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
              <div className="p-4">
                <h3 className="text-sm font-semibold text-slate-900">
                  Manufacturer Records ({manufacturers.length})
                </h3>
              </div>
              {manufacturers.map((m) => (
                <div
                  key={m.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {m.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {m.processingCentreName} · Brands:{" "}
                      {m.brandsSupported.join(", ")}
                    </p>
                  </div>
                  <select
                    value={m.registrationStatus}
                    onChange={(e) =>
                      updateManufacturerStatus(
                        m.id,
                        e.target.value as typeof m.registrationStatus
                      )
                    }
                    className="px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                  >
                    <option value="Approved">Approved</option>
                    <option value="Pending Review">Pending Review</option>
                    <option value="Suspended">Suspended</option>
                  </select>
                </div>
              ))}
            </div>

            <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
              <div className="p-4 flex items-center gap-2">
                <Recycle className="w-4 h-4 text-emerald-700" />
                <h3 className="text-sm font-semibold text-slate-900">
                  Authorized Recycling Partners ({recyclers.length})
                </h3>
              </div>
              {recyclers.map((r) => (
                <div
                  key={r.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {r.facilityName}
                    </p>
                    <p className="text-xs text-slate-500 font-mono">
                      {r.authorizationLicense} · {r.devicesProcessed} processed
                    </p>
                  </div>
                  <select
                    value={r.registrationStatus}
                    onChange={(e) =>
                      updateRecyclerStatus(
                        r.id,
                        e.target.value as typeof r.registrationStatus
                      )
                    }
                    className="px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                  >
                    <option value="Approved">Approved</option>
                    <option value="Pending Review">Pending Review</option>
                    <option value="Suspended">Suspended</option>
                  </select>
                </div>
              ))}
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newMfgName.trim() || !newMfgCentre.trim()) return;
              addManufacturer({
                name: newMfgName.trim(),
                processingCentreName: newMfgCentre.trim(),
                processingCentreAddress: "Electronic City Phase II, Bengaluru",
                contactEmail: "intake@oem-partner.example.com",
                brandsSupported: newMfgBrands
                  .split(",")
                  .map((s) => s.trim())
                  .filter(Boolean),
                registrationStatus: "Approved",
                certificationCode: `EPR-IN-${Math.floor(100 + Math.random() * 899)}`,
                apiIntegrationReady: true,
              });
              setNewMfgName("");
              setNewMfgCentre("");
            }}
            className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-3"
          >
            <h4 className="text-sm font-semibold text-slate-900">
              Add Configurable Manufacturer Record
            </h4>
            <input
              type="text"
              required
              value={newMfgName}
              onChange={(e) => setNewMfgName(e.target.value)}
              placeholder="Manufacturer Hub Name"
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
            />
            <input
              type="text"
              required
              value={newMfgCentre}
              onChange={(e) => setNewMfgCentre(e.target.value)}
              placeholder="Collection Centre Name"
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
            />
            <input
              type="text"
              value={newMfgBrands}
              onChange={(e) => setNewMfgBrands(e.target.value)}
              placeholder="Brands (comma-separated)"
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Register Manufacturer</span>
            </button>
          </form>
        </div>
      )}

      {/* TAB 5: Complaints */}
      {tab === "complaints" && (
        <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
          <div className="p-4">
            <h3 className="text-sm font-semibold text-slate-900">
              Customer &amp; Partner Complaints Queue
            </h3>
          </div>
          {complaints.map((cmp) => (
            <div key={cmp.id} className="p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-mono text-slate-500">
                    {cmp.id} · Ref {cmp.referenceId} · {cmp.createdAt}
                  </span>
                  <h4 className="text-sm font-semibold text-slate-900 mt-0.5">
                    {cmp.subject}
                  </h4>
                </div>
                <span
                  className={`text-xs font-medium ${
                    cmp.status === "Resolved"
                      ? "text-emerald-700"
                      : "text-amber-700"
                  }`}
                >
                  {cmp.status}
                </span>
              </div>
              <p className="text-xs text-slate-600">{cmp.description}</p>
              {cmp.status === "Resolved" ? (
                <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg p-2.5">
                  Resolution: {cmp.resolutionNote}
                </p>
              ) : (
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={resolutionDrafts[cmp.id] ?? ""}
                    onChange={(e) =>
                      setResolutionDrafts((prev) => ({
                        ...prev,
                        [cmp.id]: e.target.value,
                      }))
                    }
                    placeholder="Enter resolution summary..."
                    className="flex-1 px-3 py-1.5 text-xs border border-slate-300 rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      resolveComplaint(
                        cmp.id,
                        resolutionDrafts[cmp.id] ||
                          "Resolved by operations coordinator."
                      )
                    }
                    className="px-4 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg whitespace-nowrap"
                  >
                    Mark Resolved
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
