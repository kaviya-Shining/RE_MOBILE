import React, { useMemo, useState } from "react";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronDown,
  Cpu,
  Factory,
  Leaf,
  Lock,
  Mail,
  QrCode,
  Recycle,
  ShieldCheck,
  Smartphone,
  Truck,
} from "lucide-react";
import { useReMobile } from "../context/ReMobileContext";
import { SAMPLE_DEVICE_IMAGES, SUPPORTED_OEM_LIST } from "../data/seedData";
import type { WorkspaceView } from "../types/remobile";

const FAQS = [
  {
    q: "How is my personal data protected before pickup?",
    a: "Every customer must confirm a factory reset and personal data wipe before scheduling a pickup. Full IMEI numbers are never exposed publicly—only masked last-4 digits are displayed across tracking logs.",
  },
  {
    q: "Are Samsung, Apple, Xiaomi, and other brands official partners?",
    a: "Manufacturer entries in RE-MOBILE start as configurable platform records aligned with collection hubs. The architecture includes OEM API readiness flags so official brand integrations can be activated as partnerships go live.",
  },
  {
    q: "How accurate is the AI mobile condition evaluation?",
    a: "Image-based analysis provides a preliminary condition estimate (Excellent, Good, Fair, or Poor) across visible physical damage categories. Final grading and reward points are always verified during physical bench inspection.",
  },
  {
    q: "What happens after the delivery partner scans my QR code?",
    a: "Once scanned at your doorstep, the handset enters a timestamped 9-stage chain of custody moving through the designated collection centre, manufacturer inspection, and authorized refurbishment or material recovery facility.",
  },
];

export function LandingPage() {
  const { setActiveView, returns, manufacturers, recyclers } = useReMobile();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactMessage, setContactMessage] = useState("");
  const [contactSent, setContactSent] = useState(false);

  const liveMetrics = useMemo(() => {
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
    const estimatedCarbon = returns.reduce((s, r) => s + r.carbonSavedKg, 0);
    const estimatedEwasteKg =
      returns.reduce((s, r) => s + r.ewasteDivertedGrams, 0) / 1000;

    return {
      collected,
      refurbished,
      recycled,
      estimatedCarbon,
      estimatedEwasteKg,
    };
  }, [returns]);

  const openRolePortal = (view: WorkspaceView) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactEmail.includes("@") || !contactMessage.trim()) {
      return;
    }
    setContactSent(true);
    setContactName("");
    setContactEmail("");
    setContactMessage("");
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* 1. Navigation Bar (Strict 3-Zone Top Bar Contract) */}
      <header className="bg-white/95 backdrop-blur border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#hero"
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 flex items-center gap-2"
          >
            <span className="w-7 h-7 rounded-lg bg-emerald-700 text-white flex items-center justify-center">
              <Recycle className="w-4 h-4" />
            </span>
            <span>RE-MOBILE</span>
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a
              href="#how-it-works"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              How It Works
            </a>
            <a
              href="#process"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Process
            </a>
            <a
              href="#manufacturers"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Manufacturers
            </a>
            <a
              href="#impact"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Impact
            </a>
            <a
              href="#faq"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => openRolePortal("customer")}
              className="px-4 py-2 text-xs font-medium text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Return Your Phone
            </button>
          </div>
        </div>
      </header>

      {/* 2. Hero Section */}
      <section id="hero" className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <p className="text-xs font-medium text-emerald-700">
              Return Your Phone. Restore Our Planet.
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-[1.1]">
              Your Old Phone Deserves a Better Destination.
            </h1>
            <p className="text-base text-slate-600 leading-relaxed max-w-xl">
              Give your unused mobile phone a second life. Schedule a doorstep
              pickup and let us connect your device with the right manufacturer
              or authorized recycling partner.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => openRolePortal("customer")}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap"
              >
                <span>Return Your Phone</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href="#how-it-works"
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
              >
                <span>Explore How It Works</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[280px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
              <img
                src={SAMPLE_DEVICE_IMAGES.hero}
                alt="RE-MOBILE circular electronics collection and refurbishment workspace"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Role Portal Quick Switcher Strip */}
        <div className="border-t border-slate-200 bg-slate-50">
          <div className="max-w-7xl mx-auto px-6 py-5 flex flex-wrap items-center justify-between gap-4">
            <span className="text-xs font-semibold text-slate-500">
              Launch Role Portal:
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: "customer", label: "Customer", icon: Smartphone },
                  { id: "delivery", label: "Delivery Partner", icon: Truck },
                  { id: "manufacturer", label: "Manufacturer", icon: Factory },
                  { id: "recycler", label: "Recycling Partner", icon: Recycle },
                  { id: "admin", label: "Admin", icon: Building2 },
                  { id: "impact", label: "Eco Impact", icon: Leaf },
                  { id: "ai-evaluation", label: "AI Assessment", icon: Cpu },
                ] as const
              ).map((role) => (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => openRolePortal(role.id)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:border-emerald-600 hover:text-emerald-800 rounded-lg transition-colors whitespace-nowrap"
                >
                  <role.icon className="w-3.5 h-3.5 text-emerald-700" />
                  <span>{role.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Environmental Problem Statement */}
      <section className="max-w-7xl mx-auto px-6 py-16">
        <div className="bg-slate-900 text-white rounded-xl p-8 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs font-medium text-emerald-400">
              The E-Waste Challenge
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold leading-tight">
              Millions of retired smartphones sit idle in drawers or end up in
              informal scrap streams.
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Discarded handsets contain recoverable gold, copper, cobalt, and
              lithium alongside hazardous battery electrolytes. While buying a
              new phone takes minutes, returning an old device responsibly
              lacks standardized doorstep logistics and transparent tracking.
            </p>
          </div>
          <div className="lg:col-span-5 grid grid-cols-2 gap-4">
            <div className="p-5 rounded-lg bg-slate-800/80 border border-slate-700">
              <p className="text-2xl font-semibold font-mono text-emerald-400 tabular-nums">
                &lt; 22%
              </p>
              <p className="text-xs text-slate-300 mt-1">
                Global e-waste formally collected and recycled
              </p>
            </div>
            <div className="p-5 rounded-lg bg-slate-800/80 border border-slate-700">
              <p className="text-2xl font-semibold font-mono text-emerald-400 tabular-nums">
                ~55 kg
              </p>
              <p className="text-xs text-slate-300 mt-1">
                Estimated CO₂e footprint saved per refurbished handset
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. How RE-MOBILE Works */}
      <section id="how-it-works" className="max-w-7xl mx-auto px-6 py-12">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-medium text-emerald-700">
            Doorstep Convenience
          </p>
          <h2 className="font-display text-3xl font-semibold text-slate-900 mt-1">
            How RE-MOBILE Works
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              num: "01.",
              title: "Register Device & Wipe Data",
              body: "Enter phone model, masked IMEI, age, photos, and confirm personal data erasure before scheduling.",
            },
            {
              num: "02.",
              title: "Preliminary AI Estimate",
              body: "Upload device photos to preview visible physical wear across screen, frame, and camera modules.",
            },
            {
              num: "03.",
              title: "QR-Verified Doorstep Pickup",
              body: "An assigned delivery partner navigates to your address, scans your return QR token, and seals the handset.",
            },
            {
              num: "04.",
              title: "Certificate & Rewards",
              body: "Track all 9 stages to refurbishment or authorized recycling, then download your verified certificate.",
            },
          ].map((step) => (
            <div
              key={step.num}
              className="bg-white border border-slate-200 rounded-xl p-6 space-y-2.5"
            >
              <p className="text-sm font-mono font-semibold text-emerald-700">
                {step.num}
              </p>
              <h3 className="text-base font-semibold text-slate-900">
                {step.title}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {step.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Reverse Logistics Process */}
      <section id="process" className="bg-white border-y border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-medium text-emerald-700">
              End-to-End Chain of Custody
            </p>
            <h2 className="font-display text-3xl font-semibold text-slate-900 mt-1">
              Reverse Logistics Architecture
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-stretch">
            {[
              {
                role: "1. Customer",
                view: "customer" as WorkspaceView,
                desc: "Schedules doorstep collection, wipes personal data, and receives live QR pass.",
                icon: Smartphone,
              },
              {
                role: "2. Delivery Partner",
                view: "delivery" as WorkspaceView,
                desc: "Verifies QR code at pickup, navigates via Maps, and delivers to collection hub.",
                icon: Truck,
              },
              {
                role: "3. Manufacturer",
                view: "manufacturer" as WorkspaceView,
                desc: "Reviews returns, assigns collection centres, and performs technical inspection.",
                icon: Factory,
              },
              {
                role: "4. Authorized Recycler",
                view: "recycler" as WorkspaceView,
                desc: "Executes certified refurbishment, component salvage, or closed-loop material recovery.",
                icon: Recycle,
              },
            ].map((node) => (
              <div
                key={node.role}
                className="border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-4 bg-slate-50/50"
              >
                <div className="space-y-3">
                  <node.icon className="w-5 h-5 text-emerald-700" />
                  <h3 className="text-base font-semibold text-slate-900">
                    {node.role}
                  </h3>
                  <p className="text-sm text-slate-600">{node.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => openRolePortal(node.view)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-800 whitespace-nowrap"
                >
                  <span>Open Dashboard</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Supported Manufacturers */}
      <section id="manufacturers" className="max-w-7xl mx-auto px-6 py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-medium text-emerald-700">
              Configurable OEM Directory
            </p>
            <h2 className="font-display text-3xl font-semibold text-slate-900 mt-1">
              Supported Mobile Manufacturers
            </h2>
          </div>
          <p className="text-xs text-slate-500 max-w-md">
            Brands below are maintained as configurable platform records ready for
            direct manufacturer API integration as partnerships expand.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {SUPPORTED_OEM_LIST.map((brand) => (
            <div
              key={brand}
              className="bg-white border border-slate-200 rounded-xl p-4 text-center"
            >
              <p className="text-sm font-semibold text-slate-900">{brand}</p>
              <p className="text-[11px] text-slate-500 mt-1">
                Hub Configured
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 7. Why Choose RE-MOBILE? */}
      <section className="max-w-7xl mx-auto px-6 pb-16">
        <div className="bg-white border border-slate-200 rounded-xl p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-6">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900">
              Built for Trust, Privacy, and Verifiable Recovery
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-1.5">
                <Lock className="w-4 h-4 text-emerald-700" />
                <h3 className="text-sm font-semibold text-slate-900">
                  Data-Wipe &amp; Masked IMEI
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Mandatory user data-erasure attestation and masked IMEI display
                  across logistics views.
                </p>
              </div>
              <div className="space-y-1.5">
                <QrCode className="w-4 h-4 text-emerald-700" />
                <h3 className="text-sm font-semibold text-slate-900">
                  QR Handover Verification
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Unique return QR tokens confirm doorstep collection with
                  timestamped audit trails.
                </p>
              </div>
              <div className="space-y-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-700" />
                <h3 className="text-sm font-semibold text-slate-900">
                  Authorized Recyclers Only
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Devices route strictly to licensed collection hubs and
                  CPCB-compliant recovery facilities.
                </p>
              </div>
              <div className="space-y-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                <h3 className="text-sm font-semibold text-slate-900">
                  Digital Certificates
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Every completed device generates a verifiable recycling or
                  refurbishment certificate.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="aspect-[4/3] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
              <img
                src={SAMPLE_DEVICE_IMAGES.recovery}
                alt="Disassembled smartphone components recovered for recycling"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 8. Environmental Impact Statistics + 9. Mission */}
      <section id="impact" className="bg-slate-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-6 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-emerald-400">
                Live Platform Ledger
              </p>
              <h2 className="font-display text-3xl font-semibold mt-1">
                Environmental Impact &amp; Our Mission
              </h2>
            </div>
            <button
              type="button"
              onClick={() => openRolePortal("impact")}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-slate-900 bg-emerald-400 hover:bg-emerald-300 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <span>Open Sustainability Dashboard</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="p-5 rounded-xl bg-slate-800 border border-slate-700">
              <p className="text-xs text-slate-400">Measured Phones Collected</p>
              <p className="text-2xl font-semibold font-mono text-white tabular-nums mt-1">
                {liveMetrics.collected}
              </p>
            </div>
            <div className="p-5 rounded-xl bg-slate-800 border border-slate-700">
              <p className="text-xs text-slate-400">Measured Refurbished</p>
              <p className="text-2xl font-semibold font-mono text-emerald-400 tabular-nums mt-1">
                {liveMetrics.refurbished}
              </p>
            </div>
            <div className="p-5 rounded-xl bg-slate-800 border border-slate-700">
              <p className="text-xs text-slate-400">Measured Recycled</p>
              <p className="text-2xl font-semibold font-mono text-emerald-400 tabular-nums mt-1">
                {liveMetrics.recycled}
              </p>
            </div>
            <div className="p-5 rounded-xl bg-slate-800 border border-slate-700">
              <p className="text-xs text-slate-400">Est. E-Waste Diverted</p>
              <p className="text-2xl font-semibold font-mono text-white tabular-nums mt-1">
                {liveMetrics.estimatedEwasteKg.toFixed(2)} kg
              </p>
            </div>
            <div className="p-5 rounded-xl bg-slate-800 border border-slate-700">
              <p className="text-xs text-slate-400">Est. CO₂e Avoided</p>
              <p className="text-2xl font-semibold font-mono text-emerald-400 tabular-nums mt-1">
                {liveMetrics.estimatedCarbon.toFixed(1)} kg
              </p>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-slate-300">
            <p>
              <strong className="text-white">Our Mission:</strong> Make returning
              an old mobile phone as effortless as receiving a new one—closing
              the loop between everyday consumers, logistics fleets, OEMs, and{" "}
              {recyclers.length} certified material recovery facilities across{" "}
              {manufacturers.length} manufacturer networks.
            </p>
            <p className="text-xs text-slate-400">
              Reporting Transparency: Device intake counts reflect measured
              platform records; e-waste diversion weights and CO₂e avoidance
              figures are lifecycle estimates based on standardized handset mass
              and refurbishment displacement factors.
            </p>
          </div>
        </div>
      </section>

      {/* 10. FAQ + 11. Contact Section */}
      <section id="faq" className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 space-y-4">
          <h2 className="font-display text-2xl font-semibold text-slate-900">
            Frequently Asked Questions
          </h2>
          <div className="divide-y divide-slate-200 bg-white border border-slate-200 rounded-xl">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="p-5">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between gap-4 text-left"
                  >
                    <span className="text-sm font-semibold text-slate-900">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-500 transition-transform shrink-0 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div id="contact" className="lg:col-span-5">
          <form
            onSubmit={handleContactSubmit}
            className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
          >
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-emerald-700" />
              <h2 className="font-display text-xl font-semibold text-slate-900">
                Partner &amp; Support Inquiry
              </h2>
            </div>
            <p className="text-xs text-slate-500">
              Questions about bulk corporate returns, manufacturer onboarding, or
              pickup coverage? Send us a note.
            </p>
            {contactSent && (
              <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
                Inquiry received. Our circular logistics coordinator will reply
                within 1 business day.
              </div>
            )}
            <input
              type="text"
              required
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              placeholder="Your Name"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
            <input
              type="email"
              required
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              placeholder="Email Address"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
            <textarea
              rows={3}
              required
              value={contactMessage}
              onChange={(e) => setContactMessage(e.target.value)}
              placeholder="Tell us how we can help..."
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
            <button
              type="submit"
              className="w-full py-2.5 px-4 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors"
            >
              Send Message
            </button>
          </form>
        </div>
      </section>

      {/* 12. Quiet Footer */}
      <footer className="bg-white border-t border-slate-200 py-8">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-3">
            <span className="font-display font-bold text-slate-900">
              RE-MOBILE
            </span>
            <span>·</span>
            <span>Return Your Phone. Restore Our Planet.</span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => openRolePortal("customer")}
              className="hover:text-slate-900"
            >
              Customer
            </button>
            <button
              type="button"
              onClick={() => openRolePortal("delivery")}
              className="hover:text-slate-900"
            >
              Delivery
            </button>
            <button
              type="button"
              onClick={() => openRolePortal("manufacturer")}
              className="hover:text-slate-900"
            >
              Manufacturer
            </button>
            <button
              type="button"
              onClick={() => openRolePortal("recycler")}
              className="hover:text-slate-900"
            >
              Recycler
            </button>
            <button
              type="button"
              onClick={() => openRolePortal("admin")}
              className="hover:text-slate-900"
            >
              Admin
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
