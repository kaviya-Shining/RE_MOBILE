import React, { useMemo } from "react";
import { Info, Leaf, Recycle, ShieldCheck } from "lucide-react";
import { useReMobile } from "../../context/ReMobileContext";

export function EnvironmentalImpactDashboard() {
  const { returns, manufacturers } = useReMobile();

  const metrics = useMemo(() => {
    const collected = returns.filter((r) =>
      [
        "Device Collected",
        "In Transit",
        "Received at Collection Centre",
        "Under Inspection",
        "Refurbishment / Recycling",
        "Completed",
      ].includes(r.status)
    ).length;

    const refurbished = returns.filter(
      (r) => r.processingOutcome === "Refurbished"
    ).length;

    const recycled = returns.filter(
      (r) =>
        r.processingOutcome === "Responsible Recycling" ||
        r.processingOutcome === "Component Recovery"
    ).length;

    const totalEwasteKg =
      returns.reduce((acc, r) => acc + r.ewasteDivertedGrams, 0) / 1000;
    const totalCo2Kg = returns.reduce((acc, r) => acc + r.carbonSavedKg, 0);

    const byManufacturer = manufacturers.map((m) => {
      const mReturns = returns.filter((r) => r.manufacturerId === m.id);
      return {
        id: m.id,
        name: m.name,
        brands: m.brandsSupported.join(", "),
        count: mReturns.length,
        refurbished: mReturns.filter(
          (r) => r.processingOutcome === "Refurbished"
        ).length,
        recycled: mReturns.filter(
          (r) =>
            r.processingOutcome === "Responsible Recycling" ||
            r.processingOutcome === "Component Recovery"
        ).length,
        estCo2: mReturns.reduce((s, r) => s + r.carbonSavedKg, 0),
      };
    });

    return {
      collected,
      refurbished,
      recycled,
      totalEwasteKg,
      totalCo2Kg,
      byManufacturer,
    };
  }, [returns, manufacturers]);

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-emerald-700">
            Sustainability &amp; EPR Transparency
          </p>
          <h2 className="text-2xl font-semibold text-slate-900 mt-0.5">
            Environmental Impact Dashboard
          </h2>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2">
          <Info className="w-4 h-4 text-slate-500 shrink-0" />
          <span>
            Distinguishes <strong>Measured</strong> platform intake from{" "}
            <strong>Estimated</strong> lifecycle displacement.
          </span>
        </div>
      </div>

      {/* Measured vs Estimated KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Measured · Collected</p>
          <p className="text-2xl font-semibold font-mono text-slate-900 tabular-nums mt-1">
            {metrics.collected}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">QR-verified pickups</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Measured · Refurbished</p>
          <p className="text-2xl font-semibold font-mono text-emerald-700 tabular-nums mt-1">
            {metrics.refurbished}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">Second-life ready</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Measured · Recycled</p>
          <p className="text-2xl font-semibold font-mono text-emerald-700 tabular-nums mt-1">
            {metrics.recycled}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            Authorized material recovery
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Estimated · E-Waste Diverted</p>
          <p className="text-2xl font-semibold font-mono text-slate-900 tabular-nums mt-1">
            {metrics.totalEwasteKg.toFixed(2)} kg
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            Based on model dry mass
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Estimated · CO₂e Avoided</p>
          <p className="text-2xl font-semibold font-mono text-emerald-700 tabular-nums mt-1">
            {metrics.totalCo2Kg.toFixed(1)} kg
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            Lifecycle displacement model
          </p>
        </div>
      </div>

      {/* Monthly Contribution Chart + Recovered Components */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
              <Leaf className="w-4 h-4 text-emerald-700" />
              <span>Monthly Environmental Contribution (Estimated kg CO₂e)</span>
            </h3>
          </div>
          <svg
            viewBox="0 0 600 220"
            className="w-full h-56"
            role="img"
            aria-label="Monthly CO2e avoidance bar chart"
          >
            {[
              { m: "Jul", v: 185 },
              { m: "Aug", v: 260 },
              { m: "Sep", v: 340 },
              { m: "Oct", v: 410 },
              { m: "Nov", v: 495 },
              { m: "Dec", v: Math.round(metrics.totalCo2Kg + 310) },
            ].map((b, i) => {
              const h = Math.min(150, Math.round((b.v / 650) * 150));
              const x = 44 + i * 90;
              const y = 175 - h;
              return (
                <g key={b.m}>
                  <rect
                    x={x}
                    y={y}
                    width="42"
                    height={h}
                    rx="6"
                    fill={i === 5 ? "#047857" : "#94a3b8"}
                  />
                  <text
                    x={x + 21}
                    y={y - 8}
                    textAnchor="middle"
                    className="fill-slate-700 text-[11px] font-mono"
                  >
                    {b.v}kg
                  </text>
                  <text
                    x={x + 21}
                    y="198"
                    textAnchor="middle"
                    className="fill-slate-500 text-[12px]"
                  >
                    {b.m}
                  </text>
                </g>
              );
            })}
            <line
              x1="24"
              y1="176"
              x2="576"
              y2="176"
              stroke="#e2e8f0"
              strokeWidth="1"
            />
          </svg>
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
            <Recycle className="w-4 h-4 text-emerald-700" />
            <span>Methodology &amp; Recovered Materials</span>
          </h3>
          <div className="divide-y divide-slate-100 text-xs">
            <div className="py-3 flex justify-between">
              <span className="text-slate-600">
                Estimated Copper Recovery (16.4 g / unit)
              </span>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {(returns.length * 16.4).toFixed(1)} g
              </span>
            </div>
            <div className="py-3 flex justify-between">
              <span className="text-slate-600">
                Estimated Cobalt Recovery (6.8 g / unit)
              </span>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {(returns.length * 6.8).toFixed(1)} g
              </span>
            </div>
            <div className="py-3 flex justify-between">
              <span className="text-slate-600">
                Estimated Gold Recovery (34 mg / unit)
              </span>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {(returns.length * 34).toFixed(0)} mg
              </span>
            </div>
          </div>
          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600 leading-relaxed">
            <p className="font-semibold text-slate-800 flex items-center gap-1.5 mb-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
              Calculation Basis
            </p>
            Refurbished devices are credited ~55–62 kg CO₂e avoided manufacturing
            emissions; recycled devices credit ~29 kg CO₂e via closed-loop
            material displacement.
          </div>
        </div>
      </div>

      {/* Manufacturer Participation Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-5 border-b border-slate-200">
          <h3 className="text-base font-semibold text-slate-900">
            Manufacturer Participation &amp; Processing Split
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                <th className="py-3 px-4">Manufacturer Record</th>
                <th className="py-3 px-4">Supported Brands</th>
                <th className="py-3 px-4 text-right">Measured Returns</th>
                <th className="py-3 px-4 text-right">Refurbished</th>
                <th className="py-3 px-4 text-right">Recycled</th>
                <th className="py-3 px-4 text-right">Est. CO₂e Avoided</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {metrics.byManufacturer.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50">
                  <td className="py-3 px-4 font-medium text-slate-900">
                    {row.name}
                  </td>
                  <td className="py-3 px-4 text-slate-600">{row.brands}</td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums">
                    {row.count}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-emerald-700">
                    {row.refurbished}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                    {row.recycled}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-emerald-700">
                    {row.estCo2.toFixed(1)} kg
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
