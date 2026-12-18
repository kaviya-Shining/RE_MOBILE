import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  Captions,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from "lucide-react";

interface SceneDef {
  id: number;
  title: string;
  chapterLabel: string;
  startSec: number;
  endSec: number;
  caption: string;
  voiceText: string;
}

const TOTAL_DURATION = 36;

const SCENES: SceneDef[] = [
  {
    id: 0,
    title: "Millions of Retired Phones Sit Idle or Enter Scrap Dumps",
    chapterLabel: "01. The E-Waste Buildup",
    startSec: 0,
    endSec: 9,
    caption:
      "Every year, millions of unused smartphones pile up in drawers or end up in unmonitored landfills—locking away recoverable copper, cobalt, lithium, and gold.",
    voiceText:
      "Every year, millions of unused smartphones pile up in drawers or end up in unmonitored landfills, locking away recoverable copper, cobalt, lithium, and gold.",
  },
  {
    id: 1,
    title: "How Unmanaged E-Waste Damages Soil, Water & Air",
    chapterLabel: "02. Environmental Damage",
    startSec: 9,
    endSec: 18,
    caption:
      "In informal scrap piles, cracked lithium batteries and circuit boards leach lead, cadmium, and toxic electrolytes into soil and groundwater while open burning releases hazardous fumes.",
    voiceText:
      "In informal scrap piles, cracked lithium batteries and circuit boards leach lead, cadmium, and toxic electrolytes into soil and groundwater while open burning releases hazardous fumes.",
  },
  {
    id: 2,
    title: "How RE-MOBILE Solves It with Doorstep Reverse Logistics",
    chapterLabel: "03. RE-MOBILE Pickup Flow",
    startSec: 18,
    endSec: 27,
    caption:
      "RE-MOBILE brings Amazon-style doorstep pickup to e-waste: confirm data erasure, share your 4-digit Pickup PIN or QR pass with the courier, and track every checkpoint to the OEM hub.",
    voiceText:
      "RE-MOBILE brings doorstep pickup convenience to e-waste. Confirm data erasure, share your 4-digit Pickup PIN or QR pass with the courier, and track every checkpoint to the manufacturer hub.",
  },
  {
    id: 3,
    title: "Certified Refurbishment & Zero-Landfill Material Recovery",
    chapterLabel: "04. Clean Planet Recovery",
    startSec: 27,
    endSec: 36,
    caption:
      "Working handsets are refurbished for a second life and damaged units enter authorized closed-loop recovery—protecting soil and water while issuing your verified Recycling Certificate.",
    voiceText:
      "Working handsets are refurbished for a second life and damaged units enter authorized closed-loop recovery, protecting soil and water while issuing your verified Recycling Certificate.",
  },
];

function formatTime(sec: number): string {
  const clamped = Math.max(0, Math.min(TOTAL_DURATION, Math.floor(sec)));
  const mm = String(Math.floor(clamped / 60)).padStart(2, "0");
  const ss = String(clamped % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

function getSceneForTime(sec: number): SceneDef {
  return (
    SCENES.find((s) => sec >= s.startSec && sec < s.endSec) ??
    SCENES[SCENES.length - 1]
  );
}

export function EwasteExplainerVideo({
  onStartReturn,
}: {
  onStartReturn?: () => void;
}) {
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [showCaptions, setShowCaptions] = useState(true);
  const [voiceEnabled, setVoiceEnabled] = useState(false);

  const lastSpokenSceneRef = useRef<number | null>(null);
  const currentScene = getSceneForTime(currentTime);

  // Playback timer
  useEffect(() => {
    if (!isPlaying) return;
    let lastTick = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const dt = (now - lastTick) / 1000;
      lastTick = now;
      setCurrentTime((prev) => {
        const next = prev + dt;
        if (next >= TOTAL_DURATION) {
          return 0;
        }
        return next;
      });
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying]);

  // Optional Web Speech API narration synchronized to scene transitions
  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      return;
    }
    if (!voiceEnabled || !isPlaying) {
      window.speechSynthesis.cancel();
      if (!voiceEnabled) lastSpokenSceneRef.current = null;
      return;
    }
    if (lastSpokenSceneRef.current !== currentScene.id) {
      lastSpokenSceneRef.current = currentScene.id;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(currentScene.voiceText);
      utterance.rate = 1.02;
      window.speechSynthesis.speak(utterance);
    }
  }, [voiceEnabled, isPlaying, currentScene.id, currentScene.voiceText]);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const jumpToScene = (scene: SceneDef) => {
    lastSpokenSceneRef.current = null;
    setCurrentTime(scene.startSec + 0.05);
    setIsPlaying(true);
  };

  const handleRestart = () => {
    lastSpokenSceneRef.current = null;
    setCurrentTime(0);
    setIsPlaying(true);
  };

  const handleScrub = (e: React.ChangeEvent<HTMLInputElement>) => {
    lastSpokenSceneRef.current = null;
    setCurrentTime(Number(e.target.value));
  };

  return (
    <div className="bg-slate-900 text-white rounded-xl border border-slate-800 overflow-hidden">
      {/* Top Cinema Header */}
      <div className="px-6 py-4 border-b border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-emerald-400">
            Animated Environmental Explainer
          </p>
          <h3 className="font-display text-lg sm:text-xl font-semibold text-white mt-0.5">
            {currentScene.title}
          </h3>
        </div>
        <div className="flex items-center gap-3 text-xs font-mono text-slate-400 tabular-nums">
          <span>{currentScene.chapterLabel}</span>
          <span aria-hidden="true">·</span>
          <span>
            {formatTime(currentTime)} / {formatTime(TOTAL_DURATION)}
          </span>
        </div>
      </div>

      {/* 16:9 Animated SVG Video Stage */}
      <div className="relative aspect-video w-full bg-slate-950 overflow-hidden select-none">
        <AnimatePresence mode="wait">
          {currentScene.id === 0 && (
            <motion.svg
              key="scene-0"
              viewBox="0 0 960 540"
              className="w-full h-full"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45 }}
            >
              <defs>
                <linearGradient id="bg0" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0f172a" />
                  <stop offset="100%" stopColor="#1e293b" />
                </linearGradient>
              </defs>
              <rect width="960" height="540" fill="url(#bg0)" />

              {/* Subtle grid horizon */}
              <line x1="60" y1="420" x2="900" y2="420" stroke="#334155" strokeWidth="2" />

              {/* Left: City Homes with Drawer Storage */}
              <g transform="translate(90, 150)">
                <rect x="0" y="60" width="220" height="210" rx="12" fill="#1e293b" stroke="#475569" strokeWidth="2" />
                <text x="20" y="92" fill="#94a3b8" fontSize="14" fontWeight="600">
                  IDLE HOME STORAGE
                </text>
                {[0, 1, 2].map((drawer) => (
                  <g key={drawer} transform={`translate(20, ${112 + drawer * 48})`}>
                    <rect width="180" height="36" rx="6" fill="#0f172a" stroke="#334155" />
                    <circle cx="90" cy="18" r="4" fill="#64748b" />
                  </g>
                ))}
                {/* Floating phones piling into drawers */}
                {[0, 1, 2, 3].map((p) => (
                  <motion.g
                    key={p}
                    initial={{ y: -40 - p * 18, opacity: 0 }}
                    animate={{ y: [0, -6, 0], opacity: 1 }}
                    transition={{
                      delay: p * 0.35,
                      duration: 2.6,
                      repeat: Infinity,
                      repeatType: "mirror",
                    }}
                    transform={`translate(${45 + p * 36}, ${18 + (p % 2) * 14})`}
                  >
                    <rect width="28" height="48" rx="5" fill="#334155" stroke="#94a3b8" strokeWidth="1.5" />
                    <rect x="4" y="6" width="20" height="32" rx="2" fill="#020617" />
                  </motion.g>
                ))}
              </g>

              {/* Center Arrow Flow */}
              <motion.path
                d="M 350 285 L 510 285"
                stroke="#f59e0b"
                strokeWidth="4"
                strokeDasharray="10 8"
                animate={{ strokeDashoffset: [0, -36] }}
                transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}
              />
              <polygon points="510,275 530,285 510,295" fill="#f59e0b" />
              <text x="440" y="265" textAnchor="middle" fill="#fbbf24" fontSize="13" fontWeight="600">
                UNCOLLECTED PHONES
              </text>

              {/* Right: Informal Landfill Mound & Lost Critical Minerals */}
              <g transform="translate(550, 170)">
                <path
                  d="M 10 250 Q 90 120 175 155 Q 250 110 330 250 Z"
                  fill="#334155"
                  stroke="#475569"
                  strokeWidth="2"
                />
                {/* Discarded phones inside pile */}
                {[
                  { x: 90, y: 185, r: -24 },
                  { x: 165, y: 150, r: 16 },
                  { x: 225, y: 175, r: -12 },
                  { x: 140, y: 205, r: 32 },
                ].map((item, idx) => (
                  <g
                    key={idx}
                    transform={`translate(${item.x}, ${item.y}) rotate(${item.r})`}
                  >
                    <rect width="26" height="44" rx="4" fill="#1e293b" stroke="#f59e0b" strokeWidth="1.5" />
                    <line x1="5" y1="8" x2="21" y2="34" stroke="#ef4444" strokeWidth="1.5" />
                  </g>
                ))}

                {/* Floating critical mineral tags */}
                {[
                  { label: "Copper 16.4g", x: 35, y: 70, c: "#fb923c" },
                  { label: "Cobalt 6.8g", x: 150, y: 40, c: "#38bdf8" },
                  { label: "Gold 34mg", x: 250, y: 82, c: "#facc15" },
                ].map((m, idx) => (
                  <motion.g
                    key={m.label}
                    animate={{ y: [0, -8, 0] }}
                    transition={{
                      delay: idx * 0.4,
                      duration: 2.2,
                      repeat: Infinity,
                    }}
                    transform={`translate(${m.x}, ${m.y})`}
                  >
                    <rect width="98" height="28" rx="6" fill="#0f172a" stroke={m.c} strokeWidth="1.5" />
                    <text x="49" y="18" textAnchor="middle" fill={m.c} fontSize="11" fontWeight="700">
                      {m.label}
                    </text>
                  </motion.g>
                ))}
                <text x="170" y="280" textAnchor="middle" fill="#cbd5e1" fontSize="14" fontWeight="600">
                  INFORMAL SCRAP &amp; LANDFILL
                </text>
              </g>
            </motion.svg>
          )}

          {currentScene.id === 1 && (
            <motion.svg
              key="scene-1"
              viewBox="0 0 960 540"
              className="w-full h-full"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45 }}
            >
              <defs>
                <linearGradient id="skyDanger" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#1e1b2e" />
                  <stop offset="60%" stopColor="#291d28" />
                  <stop offset="100%" stopColor="#1c1917" />
                </linearGradient>
              </defs>
              <rect width="960" height="540" fill="url(#skyDanger)" />

              {/* Toxic Air Smoke Plumes Rising from Open Burning */}
              {[0, 1, 2, 3, 4].map((i) => (
                <motion.circle
                  key={i}
                  cx={620 + (i % 3) * 32}
                  cy={230}
                  r={18 + i * 7}
                  fill="#64748b"
                  initial={{ y: 0, opacity: 0.55, scale: 0.7 }}
                  animate={{ y: -180, opacity: 0, scale: 1.7 }}
                  transition={{
                    delay: i * 0.55,
                    duration: 3.2,
                    repeat: Infinity,
                    ease: "easeOut",
                  }}
                />
              ))}

              {/* Burning Circuit Board Icon */}
              <g transform="translate(560, 215)">
                <rect width="140" height="72" rx="8" fill="#292524" stroke="#ef4444" strokeWidth="2" />
                <text x="70" y="34" textAnchor="middle" fill="#fca5a5" fontSize="12" fontWeight="700">
                  OPEN BURNING
                </text>
                <text x="70" y="52" textAnchor="middle" fill="#fdba74" fontSize="11">
                  Dioxins &amp; Toxic Fumes
                </text>
              </g>

              {/* Ground & Cross-Section Soil Layers */}
              <rect x="0" y="290" width="960" height="65" fill="#44403c" />
              <rect x="0" y="355" width="960" height="75" fill="#292524" />
              {/* Groundwater Aquifer Layer */}
              <rect x="0" y="430" width="960" height="110" fill="#0c4a6e" />
              <motion.path
                d="M 0 450 Q 120 438 240 450 T 480 450 T 720 450 T 960 450"
                fill="none"
                stroke="#38bdf8"
                strokeWidth="3"
                opacity="0.55"
                animate={{ x: [0, -40, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              />

              {/* Cracked Battery & Phone Leaching Heavy Metals */}
              <g transform="translate(185, 165)">
                <rect width="180" height="118" rx="12" fill="#1e293b" stroke="#f59e0b" strokeWidth="2.5" />
                <path d="M 35 20 L 65 55 L 48 68 L 80 105" stroke="#ef4444" strokeWidth="3.5" fill="none" />
                <text x="115" y="48" textAnchor="middle" fill="#fde68a" fontSize="13" fontWeight="700">
                  CRACKED
                </text>
                <text x="115" y="68" textAnchor="middle" fill="#fde68a" fontSize="13" fontWeight="700">
                  BATTERY
                </text>
                <text x="115" y="92" textAnchor="middle" fill="#fca5a5" fontSize="11">
                  Li · Pb · Hg · Cd
                </text>
              </g>

              {/* Animated Toxic Leachate Droplets Flowing Down into Water Table */}
              {[230, 275, 315].map((xPos, idx) => (
                <motion.g
                  key={xPos}
                  initial={{ y: 285, opacity: 0.95 }}
                  animate={{ y: 458, opacity: [0.95, 0.9, 0] }}
                  transition={{
                    delay: idx * 0.65,
                    duration: 2.3,
                    repeat: Infinity,
                    ease: "easeIn",
                  }}
                >
                  <circle cx={xPos} cy={0} r="7" fill="#ef4444" />
                  <circle cx={xPos} cy={0} r="13" fill="#ef4444" opacity="0.25" />
                </motion.g>
              ))}

              {/* Contaminated Water Zone Spread */}
              <motion.ellipse
                cx="275"
                cy="472"
                rx="130"
                ry="28"
                fill="#dc2626"
                opacity="0.35"
                animate={{ rx: [95, 165, 95], opacity: [0.25, 0.48, 0.25] }}
                transition={{ duration: 3, repeat: Infinity }}
              />

              {/* Layer Labels */}
              <text x="740" y="328" fill="#d6d3d1" fontSize="13" fontWeight="600">
                TOPSOIL CONTAMINATION
              </text>
              <text x="740" y="398" fill="#a8a29e" fontSize="13" fontWeight="600">
                HEAVY METAL LEACHING
              </text>
              <text x="740" y="485" fill="#7dd3fc" fontSize="14" fontWeight="700">
                GROUNDWATER AQUIFER AT RISK
              </text>
            </motion.svg>
          )}

          {currentScene.id === 2 && (
            <motion.svg
              key="scene-2"
              viewBox="0 0 960 540"
              className="w-full h-full"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45 }}
            >
              <rect width="960" height="540" fill="#0f172a" />

              {/* Road & Corridor */}
              <rect x="60" y="340" width="840" height="56" rx="28" fill="#1e293b" stroke="#334155" strokeWidth="2" />
              <line x1="95" y1="368" x2="865" y2="368" stroke="#10b981" strokeWidth="3" strokeDasharray="16 12" />

              {/* Stop 1: Customer Home + Data Wipe + PIN */}
              <g transform="translate(80, 145)">
                <rect width="195" height="155" rx="12" fill="#1e293b" stroke="#10b981" strokeWidth="2" />
                <text x="18" y="30" fill="#34d399" fontSize="12" fontWeight="700">
                  01. CUSTOMER DOORSTEP
                </text>
                <text x="18" y="55" fill="#f8fafc" fontSize="14" fontWeight="600">
                  Factory Reset Verified
                </text>
                <rect x="18" y="72" width="159" height="32" rx="6" fill="#064e3b" />
                <text x="97" y="92" textAnchor="middle" fill="#a7f3d0" fontSize="12" fontFamily="monospace" fontWeight="700">
                  PIN 8412 · QR PASS
                </text>
                <text x="18" y="130" fill="#94a3b8" fontSize="11">
                  Slot Confirmed: 13:00–16:00
                </text>
              </g>

              {/* Stop 2: Manufacturer Inspection Hub */}
              <g transform="translate(675, 145)">
                <rect width="205" height="155" rx="12" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" />
                <text x="18" y="30" fill="#7dd3fc" fontSize="12" fontWeight="700">
                  02. OEM INTAKE HUB
                </text>
                <text x="18" y="55" fill="#f8fafc" fontSize="14" fontWeight="600">
                  Bench Inspection &amp; QA
                </text>
                <text x="18" y="82" fill="#cbd5e1" fontSize="12">
                  • Physical Diagnostics
                </text>
                <text x="18" y="102" fill="#cbd5e1" fontSize="12">
                  • Battery &amp; Display Check
                </text>
                <text x="18" y="122" fill="#cbd5e1" fontSize="12">
                  • Refurbish vs Recycle Split
                </text>
              </g>

              {/* Animated RE-MOBILE EV Courier Van Driving Along Route */}
              <motion.g
                initial={{ x: 140 }}
                animate={{ x: [140, 580] }}
                transition={{ duration: 4.5, repeat: Infinity, repeatType: "loop", ease: "easeInOut" }}
                transform="translate(0, 294)"
              >
                <rect x="0" y="0" width="128" height="58" rx="10" fill="#047857" stroke="#34d399" strokeWidth="2" />
                <path d="M 128 18 L 158 18 L 168 38 L 168 58 L 128 58 Z" fill="#065f46" stroke="#34d399" strokeWidth="2" />
                <rect x="134" y="24" width="22" height="14" rx="2" fill="#bae6fd" />
                <text x="64" y="34" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="700">
                  RE-MOBILE EV
                </text>
                <circle cx="32" cy="60" r="11" fill="#0f172a" stroke="#cbd5e1" strokeWidth="3" />
                <circle cx="142" cy="60" r="11" fill="#0f172a" stroke="#cbd5e1" strokeWidth="3" />
              </motion.g>

              {/* Checkpoint Track Indicators */}
              {[
                { x: 150, label: "Picked Up" },
                { x: 375, label: "QR Verified" },
                { x: 590, label: "In Transit" },
                { x: 785, label: "At Hub" },
              ].map((cp, idx) => (
                <g key={cp.label} transform={`translate(${cp.x}, 425)`}>
                  <motion.circle
                    cx="0"
                    cy="0"
                    r="10"
                    fill="#047857"
                    stroke="#34d399"
                    strokeWidth="2"
                    animate={{ scale: [1, 1.22, 1] }}
                    transition={{ delay: idx * 0.6, duration: 1.8, repeat: Infinity }}
                  />
                  <text x="0" y="28" textAnchor="middle" fill="#e2e8f0" fontSize="12" fontWeight="600">
                    {cp.label}
                  </text>
                </g>
              ))}
            </motion.svg>
          )}

          {currentScene.id === 3 && (
            <motion.svg
              key="scene-3"
              viewBox="0 0 960 540"
              className="w-full h-full"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45 }}
            >
              <defs>
                <linearGradient id="cleanSky" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#064e3b" />
                  <stop offset="100%" stopColor="#0f172a" />
                </linearGradient>
              </defs>
              <rect width="960" height="540" fill="url(#cleanSky)" />

              {/* Thriving Green Earth Horizon */}
              <path
                d="M 0 430 Q 240 375 480 410 Q 720 440 960 390 L 960 540 L 0 540 Z"
                fill="#047857"
              />
              {/* Clean Water Stream */}
              <path
                d="M 0 478 Q 260 455 520 482 T 960 470 L 960 540 L 0 540 Z"
                fill="#0369a1"
                opacity="0.7"
              />

              {/* Pathway 1: Certified Refurbishment */}
              <motion.g
                initial={{ y: 12, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.6 }}
                transform="translate(85, 110)"
              >
                <rect width="245" height="190" rx="14" fill="#0f172a" fillOpacity="0.88" stroke="#34d399" strokeWidth="2" />
                <text x="22" y="34" fill="#34d399" fontSize="12" fontWeight="700">
                  PATHWAY A
                </text>
                <text x="22" y="58" fill="#ffffff" fontSize="16" fontWeight="700">
                  Second-Life Refurbish
                </text>
                <text x="22" y="88" fill="#cbd5e1" fontSize="12">
                  • 42-point hardware check
                </text>
                <text x="22" y="110" fill="#cbd5e1" fontSize="12">
                  • Battery &amp; screen renewal
                </text>
                <text x="22" y="132" fill="#cbd5e1" fontSize="12">
                  • Customer reward points
                </text>
                <rect x="22" y="148" width="140" height="26" rx="6" fill="#065f46" />
                <text x="92" y="165" textAnchor="middle" fill="#a7f3d0" fontSize="11" fontWeight="700">
                  ZERO LANDFILL WASTE
                </text>
              </motion.g>

              {/* Pathway 2: Closed-Loop Material Recovery */}
              <motion.g
                initial={{ y: 12, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                transform="translate(360, 110)"
              >
                <rect width="245" height="190" rx="14" fill="#0f172a" fillOpacity="0.88" stroke="#38bdf8" strokeWidth="2" />
                <text x="22" y="34" fill="#7dd3fc" fontSize="12" fontWeight="700">
                  PATHWAY B
                </text>
                <text x="22" y="58" fill="#ffffff" fontSize="16" fontWeight="700">
                  Authorized Recovery
                </text>
                <text x="22" y="88" fill="#cbd5e1" fontSize="12">
                  • Safe Li-ion neutralization
                </text>
                <text x="22" y="110" fill="#cbd5e1" fontSize="12">
                  • Copper, cobalt &amp; gold extraction
                </text>
                <text x="22" y="132" fill="#cbd5e1" fontSize="12">
                  • Soil &amp; groundwater protected
                </text>
                <rect x="22" y="148" width="155" height="26" rx="6" fill="#0c4a6e" />
                <text x="99" y="165" textAnchor="middle" fill="#bae6fd" fontSize="11" fontWeight="700">
                  CERTIFIED RECYCLING
                </text>
              </motion.g>

              {/* Certificate & Rotating Circular Emblem */}
              <motion.g
                initial={{ y: 12, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.35 }}
                transform="translate(635, 110)"
              >
                <rect width="240" height="190" rx="14" fill="#ffffff" />
                <text x="22" y="36" fill="#047857" fontSize="12" fontWeight="700">
                  VERIFIED OUTPUT
                </text>
                <text x="22" y="60" fill="#0f172a" fontSize="16" fontWeight="700">
                  Recycling Certificate
                </text>
                <line x1="22" y1="76" x2="218" y2="76" stroke="#e2e8f0" />
                <text x="22" y="102" fill="#475569" fontSize="12">
                  Chain of Custody: 9/9 Stages
                </text>
                <text x="22" y="124" fill="#475569" fontSize="12">
                  Data Wipe: Attested
                </text>
                <text x="22" y="146" fill="#047857" fontSize="12" fontWeight="700">
                  Status: Completed
                </text>
                <rect x="22" y="158" width="196" height="20" rx="4" fill="#ecfdf5" />
                <text x="120" y="172" textAnchor="middle" fill="#065f46" fontSize="10" fontWeight="700">
                  Return Your Phone. Restore Our Planet.
                </text>
              </motion.g>

              {/* Gentle Swaying Trees */}
              {[130, 480, 820].map((tx, idx) => (
                <motion.g
                  key={tx}
                  animate={{ rotate: [-1.5, 1.5, -1.5] }}
                  transition={{ delay: idx * 0.4, duration: 3.5, repeat: Infinity }}
                  transform={`translate(${tx}, 355)`}
                >
                  <rect x="-4" y="25" width="8" height="32" fill="#78350f" />
                  <circle cx="0" cy="15" r="24" fill="#10b981" />
                </motion.g>
              ))}
            </motion.svg>
          )}
        </AnimatePresence>

        {/* Synchronized Subtitles Overlay */}
        {showCaptions && (
          <div className="absolute inset-x-0 bottom-3 px-4 sm:px-8 flex justify-center pointer-events-none">
            <div className="max-w-3xl bg-slate-950/88 backdrop-blur-sm border border-slate-700/80 rounded-lg px-4 py-2.5 text-center">
              <p className="text-xs sm:text-sm text-slate-100 leading-relaxed">
                {currentScene.caption}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Video Player Controls & Chapter Scrubber */}
      <div className="px-5 py-4 bg-slate-950 border-t border-slate-800 space-y-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            aria-label={isPlaying ? "Pause explainer animation" : "Play explainer animation"}
            className="w-9 h-9 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white flex items-center justify-center shrink-0 transition-colors"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={handleRestart}
            aria-label="Restart animation"
            className="w-9 h-9 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center shrink-0 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <input
            type="range"
            min={0}
            max={TOTAL_DURATION - 0.1}
            step={0.1}
            value={currentTime}
            onChange={handleScrub}
            aria-label="Animation timeline scrubber"
            className="flex-1 accent-emerald-500 cursor-pointer"
          />

          <button
            type="button"
            onClick={() => setShowCaptions((c) => !c)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border whitespace-nowrap ${
              showCaptions
                ? "bg-slate-800 border-emerald-600 text-emerald-400"
                : "bg-slate-900 border-slate-700 text-slate-400"
            }`}
          >
            <Captions className="w-3.5 h-3.5" />
            <span>CC</span>
          </button>

          <button
            type="button"
            onClick={() => setVoiceEnabled((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border whitespace-nowrap ${
              voiceEnabled
                ? "bg-slate-800 border-emerald-600 text-emerald-400"
                : "bg-slate-900 border-slate-700 text-slate-400"
            }`}
          >
            {voiceEnabled ? (
              <Volume2 className="w-3.5 h-3.5" />
            ) : (
              <VolumeX className="w-3.5 h-3.5" />
            )}
            <span className="hidden sm:inline">
              {voiceEnabled ? "Voice On" : "Voice Off"}
            </span>
          </button>
        </div>

        {/* 4 Clickable Scene Chapters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {SCENES.map((scene) => {
            const active = currentScene.id === scene.id;
            return (
              <button
                key={scene.id}
                type="button"
                onClick={() => jumpToScene(scene)}
                className={`p-3 text-left rounded-lg border transition-colors ${
                  active
                    ? "bg-emerald-950/60 border-emerald-500 text-white"
                    : "bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700"
                }`}
              >
                <div className="flex items-center justify-between text-[11px] font-mono tabular-nums">
                  <span className={active ? "text-emerald-400 font-semibold" : "text-slate-500"}>
                    {scene.chapterLabel}
                  </span>
                  <span>{formatTime(scene.startSec)}</span>
                </div>
                <p className="text-xs font-medium mt-1 line-clamp-1">
                  {scene.title}
                </p>
              </button>
            );
          })}
        </div>

        {onStartReturn && (
          <div className="pt-2 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-400">
              Ready to keep old mobile hardware out of landfills and groundwater?
            </p>
            <button
              type="button"
              onClick={onStartReturn}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-emerald-700 hover:bg-emerald-600 rounded-lg whitespace-nowrap"
            >
              <span>Schedule Doorstep Pickup</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
