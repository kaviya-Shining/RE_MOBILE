import React, { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Info,
  Link2,
  Loader2,
  ShieldAlert,
  Sparkles,
  Upload,
  Wrench,
} from "lucide-react";
import { useReMobile } from "../../context/ReMobileContext";
import { SAMPLE_DEVICE_IMAGES } from "../../data/seedData";
import { fileToCompressedDataUrl, urlToDataUrl } from "../../utils/imageUtils";
import type { AIEvaluationResult } from "../../types/remobile";

const SAMPLE_PRESETS = [
  {
    id: "cracked",
    label: "Cracked Screen Sample",
    model: "iPhone 14 Pro",
    notes: "Hairline fracture across lower display glass",
    url: SAMPLE_DEVICE_IMAGES.cracked,
  },
  {
    id: "mint",
    label: "Excellent Condition Sample",
    model: "iPhone 13",
    notes: "Clean display and intact housing",
    url: SAMPLE_DEVICE_IMAGES.mint,
  },
  {
    id: "scuffed",
    label: "Rear Scratches Sample",
    model: "Xiaomi 13 Pro",
    notes: "Visible scratches on rear glass and camera frame",
    url: SAMPLE_DEVICE_IMAGES.scuffed,
  },
];

export function AIEvaluationDashboard() {
  const { returns, attachAIEvaluationToReturn, setActiveView } = useReMobile();

  const [previewUrl, setPreviewUrl] = useState<string>(
    SAMPLE_DEVICE_IMAGES.cracked
  );
  const [deviceModel, setDeviceModel] = useState("iPhone 14 Pro");
  const [customerNotes, setCustomerNotes] = useState(
    "Hairline fracture across lower display glass"
  );
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<AIEvaluationResult | null>(null);
  const [attachTargetId, setAttachTargetId] = useState<string>(
    returns[0]?.id ?? ""
  );
  const [attachedNotice, setAttachedNotice] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    setResult(null);
    try {
      const { dataUrl } = await fileToCompressedDataUrl(file);
      setPreviewUrl(dataUrl);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to load image file."
      );
    }
    e.target.value = "";
  };

  const handleSelectSample = (sample: (typeof SAMPLE_PRESETS)[number]) => {
    setPreviewUrl(sample.url);
    setDeviceModel(sample.model);
    setCustomerNotes(sample.notes);
    setErrorMsg(null);
    setResult(null);
    setAttachedNotice(null);
  };

  const runEvaluation = async () => {
    if (!previewUrl) return;
    setLoading(true);
    setErrorMsg(null);
    setAttachedNotice(null);

    try {
      const { dataUrl, mimeType } = await urlToDataUrl(previewUrl);
      const response = await fetch("/api/evaluate-device", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: dataUrl,
          mimeType,
          deviceModel: deviceModel.trim(),
          customerNotes: customerNotes.trim(),
        }),
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(
          payload?.error || `Evaluation request failed (${response.status}).`
        );
      }

      const evalData: AIEvaluationResult = {
        ...payload.evaluation,
        evaluatedAt: new Date().toISOString(),
        imageUsed: previewUrl,
      };
      setResult(evalData);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Unable to complete AI physical evaluation."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleAttachToReturn = () => {
    if (!result || !attachTargetId) return;
    attachAIEvaluationToReturn(attachTargetId, result);
    setAttachedNotice(
      `Preliminary evaluation attached to return ${attachTargetId}.`
    );
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span>Computer Vision Triage</span>
            <span aria-hidden="true">·</span>
            <span>Preliminary Condition Estimation</span>
          </div>
          <h2 className="text-2xl font-semibold text-slate-900 mt-0.5">
            AI Mobile Condition Detection
          </h2>
        </div>
        <button
          type="button"
          onClick={() => setActiveView("customer")}
          className="px-4 py-2 text-xs font-medium text-slate-700 border border-slate-200 hover:bg-slate-50 rounded-lg whitespace-nowrap shrink-0"
        >
          Back to Customer Returns
        </button>
      </div>

      {/* Preliminary Estimation Notice */}
      <div className="px-4 py-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950 flex items-start gap-2.5">
        <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
        <p>
          <strong>Preliminary Estimation Notice:</strong> Image-based analysis
          estimates visible physical wear across 6 surface categories (Cracked
          screen, Broken display, Visible scratches, Damaged body, Missing
          components, Physical deformation). It is not a definitive hardware
          diagnosis—final condition and reward points are confirmed through
          physical bench inspection.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              01. Upload Phone Photograph
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Upload a photo or select a calibrated test image below.
            </p>
          </div>

          <div className="aspect-[4/3] rounded-xl border border-slate-200 bg-slate-100 overflow-hidden relative">
            <img
              src={previewUrl}
              alt="Phone selected for AI physical damage inspection"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer transition-colors whitespace-nowrap">
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Custom Image</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>

            <div className="flex flex-wrap gap-1.5">
              {SAMPLE_PRESETS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => handleSelectSample(s)}
                  className={`px-2.5 py-1.5 text-[11px] font-medium rounded-md border transition-colors whitespace-nowrap ${
                    previewUrl === s.url
                      ? "bg-emerald-50 border-emerald-600 text-emerald-800"
                      : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3 pt-2 border-t border-slate-100">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Device Model (Optional)
              </label>
              <input
                type="text"
                value={deviceModel}
                onChange={(e) => setDeviceModel(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Customer Notes
              </label>
              <textarea
                rows={2}
                value={customerNotes}
                onChange={(e) => setCustomerNotes(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={runEvaluation}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium text-white bg-emerald-700 hover:bg-emerald-800 disabled:bg-emerald-400 rounded-lg transition-colors whitespace-nowrap"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Analyzing Physical Damage...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Analyze Condition (Preliminary)</span>
              </>
            )}
          </button>
        </div>

        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-200 pb-4">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                02. Preliminary Damage Matrix &amp; Condition Estimate
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Classified as Excellent, Good, Fair, or Poor
              </p>
            </div>
            <Cpu className="w-5 h-5 text-slate-400" />
          </div>

          {errorMsg && (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-900 flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Evaluation Error</p>
                <p className="text-xs mt-1">{errorMsg}</p>
              </div>
            </div>
          )}

          {!result && !loading && !errorMsg && (
            <div className="py-12 text-center space-y-2">
              <Sparkles className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-sm font-medium text-slate-700">
                Ready for Preliminary Visual Assessment
              </p>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Click &ldquo;Analyze Condition (Preliminary)&rdquo; to inspect all
                6 damage categories and generate inspection guidance.
              </p>
            </div>
          )}

          {loading && (
            <div className="space-y-4 py-6">
              <div className="h-20 bg-slate-100 rounded-xl animate-pulse" />
              <div className="h-32 bg-slate-100 rounded-xl animate-pulse" />
              <div className="h-24 bg-slate-100 rounded-xl animate-pulse" />
            </div>
          )}

          {result && !loading && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
                <div>
                  <p className="text-xs text-slate-500">Preliminary Condition</p>
                  <p className="text-base font-semibold text-slate-900 mt-0.5">
                    {result.conditionGrade}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Visual Score</p>
                  <p className="text-base font-semibold text-emerald-700 font-mono tabular-nums mt-0.5">
                    {result.conditionScore} / 100
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Est. Reward</p>
                  <p className="text-base font-semibold text-slate-900 font-mono tabular-nums mt-0.5">
                    {result.estimatedRewardPoints} pts
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Est. CO₂e Saved</p>
                  <p className="text-base font-semibold text-emerald-700 font-mono tabular-nums mt-0.5">
                    {result.estimatedCarbonSavedKg.toFixed(1)} kg
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-700">
                    Suggested Disposition Path
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                    <Wrench className="w-3.5 h-3.5" />
                    <span>{result.recommendedAction}</span>
                  </span>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {result.inspectorSummary}
                </p>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-slate-700 mb-3">
                  6-Category Physical Damage Check
                </h4>
                <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                  {result.detectedDamages.map((d, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 flex items-start justify-between gap-4 bg-white"
                    >
                      <div className="space-y-0.5">
                        <p className="text-xs font-semibold text-slate-900">
                          {d.category}
                        </p>
                        <p className="text-xs text-slate-600">{d.description}</p>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-medium whitespace-nowrap shrink-0 ${
                          !d.detected || d.severity === "None"
                            ? "text-emerald-700"
                            : d.severity === "Minor"
                            ? "text-amber-700"
                            : "text-rose-700"
                        }`}
                      >
                        {!d.detected || d.severity === "None" ? (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        ) : (
                          <AlertTriangle className="w-3.5 h-3.5" />
                        )}
                        <span>
                          {d.detected ? `Detected (${d.severity})` : "Clear"}
                        </span>
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-slate-700 mb-2.5">
                  Physical Inspection Verification Checklist
                </h4>
                <ul className="space-y-2 text-xs text-slate-700">
                  {result.repairRecommendations.map((step, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span className="font-mono text-emerald-700 font-semibold tabular-nums">
                        0{i + 1}.
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {returns.length > 0 && (
                <div className="pt-4 border-t border-slate-200 space-y-3">
                  <label className="block text-xs font-semibold text-slate-700">
                    Attach Preliminary Estimate to Return Request
                  </label>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <select
                      value={attachTargetId}
                      onChange={(e) => setAttachTargetId(e.target.value)}
                      className="flex-1 px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                    >
                      {returns.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.id} — {r.brand} {r.model} ({r.customerName})
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={handleAttachToReturn}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg whitespace-nowrap shrink-0"
                    >
                      <Link2 className="w-3.5 h-3.5" />
                      <span>Attach Estimate</span>
                    </button>
                  </div>
                  {attachedNotice && (
                    <p className="text-xs text-emerald-700 font-medium">
                      {attachedNotice}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
