"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { getAnalysisDetail } from "@/lib/api";
import { Navbar } from "@/components/Navbar";
import { 
  ShieldAlert, Calendar, ArrowLeft, Loader2, AlertCircle, Sparkles, Binary, Info
} from "lucide-react";

type TabType = "ai" | "forensic" | "metadata" | "explainability";

export default function AnalysisDetailPage() {
  const { user, loading: authLoading } = useAuth();
  const { id } = useParams();
  const router = useRouter();

  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabType>("ai");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    const fetchReport = async () => {
      if (!id || !user) return;
      try {
        const data = await getAnalysisDetail(id as string);
        setReport(data);
      } catch (err: any) {
        console.error("Failed to load report:", err);
        setErrorMsg(err.response?.data?.detail || "Forensic report not found or access denied.");
      } finally {
        setLoading(false);
      }
    };

    fetchReport();
  }, [id, user]);

  if (authLoading || !user) {
    return (
      <div className="min-h-screen bg-[#09090b] flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  const getMediaUrl = (url: string) => {
    if (url.startsWith("/static/")) {
      const backendUrl = process.env.NEXT_PUBLIC_API_URL 
        ? process.env.NEXT_PUBLIC_API_URL.replace("/api", "")
        : "http://localhost:8000";
      return `${backendUrl}${url}`;
    }
    return url;
  };

  return (
    <div className="min-h-screen bg-[#09090b] flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-6 py-8 space-y-6">
        {/* Back Button */}
        <button
          onClick={() => router.push("/history")}
          className="inline-flex items-center gap-2 text-zinc-400 hover:text-zinc-200 text-sm font-medium transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Audit Log
        </button>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
            <p className="text-zinc-400 text-sm">Compiling forensic details...</p>
          </div>
        ) : errorMsg ? (
          <div className="flex items-center gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <p className="text-sm font-medium">{errorMsg}</p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Report Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-850 pb-6">
              <div>
                <span className="text-xs font-semibold text-indigo-400 uppercase tracking-widest">
                  Forensic Laboratory Report
                </span>
                <h1 className="text-2xl font-bold text-zinc-100 mt-1 truncate max-w-xl" title={report.filename}>
                  Case Reference: {report.filename}
                </h1>
                <p className="text-xs text-zinc-500 mt-1 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  Report Generated: {new Date(report.created_at).toLocaleString()}
                </p>
              </div>
              <div className="flex items-center gap-2 bg-zinc-900 border border-zinc-800 px-3.5 py-1.5 rounded-xl text-zinc-300 text-xs font-semibold w-fit">
                <Binary className="w-4 h-4 text-indigo-400" />
                Case ID: {report.id}
              </div>
            </div>

            {/* Content Section */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Media Preview Column */}
              <div className="md:col-span-1 space-y-4">
                <div className="glass-card p-4 rounded-xl border border-zinc-850">
                  <h3 className="text-xs font-semibold text-zinc-450 uppercase tracking-wider mb-3">Media Source Preview</h3>
                  
                  <div className="aspect-square bg-zinc-950 rounded-lg overflow-hidden border border-zinc-900 flex items-center justify-center relative">
                    {report.media_type === "image" && (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={getMediaUrl(report.media_url)}
                        alt="forensic source preview"
                        className="object-contain w-full h-full max-h-[300px]"
                      />
                    )}
                    {report.media_type === "video" && (
                      <video
                        src={getMediaUrl(report.media_url)}
                        controls
                        className="w-full h-full object-contain"
                      />
                    )}
                    {report.media_type === "audio" && (
                      <div className="p-4 w-full flex flex-col items-center justify-center gap-3">
                        <div className="bg-indigo-500/10 p-4 rounded-full border border-indigo-500/20 text-indigo-400">
                          <Loader2 className="w-6 h-6 animate-pulse" />
                        </div>
                        <audio src={getMediaUrl(report.media_url)} controls className="w-full mt-2" />
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Forensic Details Column */}
              <div className="md:col-span-2 space-y-6">
                {/* Custom Forensic Tab Buttons */}
                <div className="flex border-b border-zinc-850 text-sm gap-1">
                  <button
                    onClick={() => setActiveTab("ai")}
                    className={`pb-3 px-4 font-semibold border-b-2 transition ${
                      activeTab === "ai"
                        ? "border-indigo-500 text-indigo-400"
                        : "border-transparent text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    AI Classification
                  </button>
                  <button
                    onClick={() => setActiveTab("forensic")}
                    className={`pb-3 px-4 font-semibold border-b-2 transition ${
                      activeTab === "forensic"
                        ? "border-indigo-500 text-indigo-400"
                        : "border-transparent text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    Forensic Analysis
                  </button>
                  <button
                    onClick={() => setActiveTab("metadata")}
                    className={`pb-3 px-4 font-semibold border-b-2 transition ${
                      activeTab === "metadata"
                        ? "border-indigo-500 text-indigo-400"
                        : "border-transparent text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    Metadata Analysis
                  </button>
                  <button
                    onClick={() => setActiveTab("explainability")}
                    className={`pb-3 px-4 font-semibold border-b-2 transition ${
                      activeTab === "explainability"
                        ? "border-indigo-500 text-indigo-400"
                        : "border-transparent text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    Explainability
                  </button>
                </div>

                {/* Tab Contents */}
                <div className="glass-card p-6 rounded-xl border border-zinc-850">
                  {/* TAB 1: AI Classification */}
                  {activeTab === "ai" && (
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <div className="bg-amber-500/10 p-2.5 rounded-lg border border-amber-500/20 text-amber-400">
                          <ShieldAlert className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="font-bold text-zinc-200 text-base">
                            Deepfake AI model not configured
                          </h4>
                          <p className="text-xs text-zinc-400">
                            Model pipeline: {report.ai_classification.classifier_name || "Unassigned"}
                          </p>
                        </div>
                      </div>

                      <div className="bg-zinc-900/50 rounded-lg border border-zinc-800 p-4 mt-2">
                        <p className="text-sm text-zinc-350 leading-relaxed">
                          Scientific classification weights are not loaded. The platform strictly reports this state rather than generating mock confidence levels. Deepfake classification parameters will be integrated in Phase 3.
                        </p>
                      </div>

                      <div className="flex items-center gap-2 text-xs text-zinc-500 mt-6 bg-zinc-950 p-3 rounded-lg border border-zinc-900">
                        <Info className="w-4 h-4 text-zinc-400 flex-shrink-0" />
                        To connect trained classification weights, place model assets inside `ai_models/weights/`.
                      </div>
                    </div>
                  )}

                  {/* TAB 2: Forensic Analysis */}
                  {activeTab === "forensic" && (
                    <div className="space-y-4">
                      <h4 className="font-semibold text-zinc-200 text-sm">Physical Forensic Signals</h4>
                      <p className="text-xs text-zinc-450 leading-relaxed mb-4">
                        Structural anomaly checkers estimate pixel compression variance, localized lighting directions, and sensor noise pattern irregularities.
                      </p>

                      <div className="bg-zinc-900/50 rounded-lg border border-zinc-800 p-4 border-dashed">
                        <p className="text-sm text-zinc-400 text-center py-6 leading-relaxed">
                          Traditional Forensic Signals (Error Level Analysis ELA, Noise variance plots, texture anomalies) are scheduled for deployment in Phase 2.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* TAB 3: Metadata Analysis */}
                  {activeTab === "metadata" && (
                    <div className="space-y-4">
                      <h4 className="font-semibold text-zinc-200 text-sm">File Attributes & EXIF Records</h4>
                      <p className="text-xs text-zinc-450 leading-relaxed mb-4">
                        Exposes file packaging layers, encoding definitions, and device parameters embedded in the media payload.
                      </p>

                      <div className="border border-zinc-850 rounded-lg overflow-hidden">
                        <table className="w-full border-collapse text-left text-xs">
                          <thead>
                            <tr className="border-b border-zinc-800 bg-zinc-900/20 font-semibold text-zinc-400 uppercase tracking-wider">
                              <th className="p-3">Parameter</th>
                              <th className="p-3">Trace Log Value</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-zinc-850/30 text-zinc-350">
                            {Object.entries(report.metadata_analysis.metadata).map(([key, val]) => (
                              <tr key={key} className="hover:bg-zinc-900/5 transition">
                                <td className="p-3 font-semibold capitalize text-zinc-400">{key.replace(/_/g, " ")}</td>
                                <td className="p-3 font-mono">{String(val)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* TAB 4: Explainability */}
                  {activeTab === "explainability" && (
                    <div className="space-y-4">
                      <div className="flex items-center gap-2.5 mb-2">
                        <Sparkles className="w-5 h-5 text-indigo-400" />
                        <h4 className="font-semibold text-zinc-200 text-sm">Grad-CAM Explainable AI Overlay</h4>
                      </div>

                      <div className="bg-zinc-900/50 rounded-lg border border-zinc-800 p-4 border-dashed">
                        <p className="text-sm text-zinc-400 text-center py-8 leading-relaxed">
                          Grad-CAM activation heatmaps are disabled since model classification weights are not loaded. 
                          Grad-CAM maps will hook into the active convolutional classifier in Phase 4.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
