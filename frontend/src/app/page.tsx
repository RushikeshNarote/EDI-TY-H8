"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Shield, Eye, Database, FileText, ArrowRight, Activity } from "lucide-react";

export default function LandingPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.push("/dashboard");
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#09090b] flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col justify-center items-center px-6 py-20 relative overflow-hidden">
      {/* Background ambient glowing blobs */}
      <div className="absolute top-1/4 left-1/4 w-[350px] h-[350px] bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-[350px] h-[350px] bg-violet-500/10 rounded-full blur-[100px] pointer-events-none"></div>

      <div className="max-w-4xl text-center z-10 relative">
        {/* Badge */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-800/60 border border-zinc-700/50 text-zinc-300 text-xs font-medium mb-6 uppercase tracking-wider">
          <Activity className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
          Academic Capstone Final Year Project
        </div>

        {/* Hero title */}
        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight mb-6 leading-tight">
          Verify Truth in the{" "}
          <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
            Age of Generative AI
          </span>
        </h1>

        <p className="text-zinc-400 text-base sm:text-lg max-w-2xl mx-auto mb-10 leading-relaxed">
          The AI Media Authenticity Platform is an advanced forensic toolbox performing file analysis, 
          image error level analysis (ELA), and deepfake classification interfaces for images, videos, and audio.
        </p>

        {/* Action buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-20">
          <Link
            href="/login"
            className="w-full sm:w-auto px-8 py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-xl transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_4px_20px_rgba(99,102,241,0.4)] flex items-center justify-center gap-2"
          >
            Access Dashboard
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/register"
            className="w-full sm:w-auto px-8 py-3.5 bg-zinc-900/60 hover:bg-zinc-800/80 text-zinc-200 font-medium rounded-xl border border-zinc-800/80 hover:border-zinc-700 transition flex items-center justify-center"
          >
            Create Account
          </Link>
        </div>

        {/* Features grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
          <div className="glass-card p-6 rounded-2xl">
            <div className="w-10 h-10 bg-indigo-500/10 rounded-lg flex items-center justify-center border border-indigo-500/20 mb-4">
              <Shield className="w-5 h-5 text-indigo-400" />
            </div>
            <h3 className="font-semibold text-zinc-200 text-base mb-2">Traditional Forensics</h3>
            <p className="text-zinc-400 text-sm leading-relaxed">
              Analyze structural integrity with Error Level Analysis (ELA), identify metadata origins, camera parameters, and compression markers.
            </p>
          </div>

          <div className="glass-card p-6 rounded-2xl">
            <div className="w-10 h-10 bg-violet-500/10 rounded-lg flex items-center justify-center border border-violet-500/20 mb-4">
              <Eye className="w-5 h-5 text-violet-400" />
            </div>
            <h3 className="font-semibold text-zinc-200 text-base mb-2">Deepfake Classification</h3>
            <p className="text-zinc-400 text-sm leading-relaxed">
              Configurable ML pipelines designed to run active convolutional networks and transformer classifiers (Phase 3 weights integration).
            </p>
          </div>

          <div className="glass-card p-6 rounded-2xl">
            <div className="w-10 h-10 bg-fuchsia-500/10 rounded-lg flex items-center justify-center border border-fuchsia-500/20 mb-4">
              <FileText className="w-5 h-5 text-fuchsia-400" />
            </div>
            <h3 className="font-semibold text-zinc-200 text-base mb-2">PDF Forensic Reports</h3>
            <p className="text-zinc-400 text-sm leading-relaxed">
              Export comprehensive case documentation, compilation logs, metadata traces, spectrogram mappings, and audit history.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
