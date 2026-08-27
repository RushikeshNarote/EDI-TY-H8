"use client";

import React, { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { uploadMedia } from "@/lib/api";
import { Navbar } from "@/components/Navbar";
import { Image, Video, Music, UploadCloud, AlertCircle, FileCheck, Loader2 } from "lucide-react";

type MediaType = "image" | "video" | "audio";

export default function WorkspacePage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<MediaType>("image");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [user, authLoading, router]);

  const handleTabChange = (tab: MediaType) => {
    setActiveTab(tab);
    setSelectedFile(null);
    setProgress(0);
    setErrorMsg(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const validateAndSetFile = (file: File) => {
    setErrorMsg(null);
    const fileType = file.type;

    if (activeTab === "image") {
      if (!fileType.startsWith("image/")) {
        setErrorMsg("Please select a valid image file (PNG, JPG, JPEG).");
        return;
      }
    } else if (activeTab === "video") {
      if (!fileType.startsWith("video/")) {
        setErrorMsg("Please select a valid video file (MP4, MKV, AVI).");
        return;
      }
    } else if (activeTab === "audio") {
      if (!fileType.startsWith("audio/") && !file.name.endsWith(".mp3") && !file.name.endsWith(".wav")) {
        setErrorMsg("Please select a valid audio file (MP3, WAV).");
        return;
      }
    }

    setSelectedFile(file);
  };

  const triggerFileInput = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleUploadSubmit = async () => {
    if (!selectedFile) return;

    setIsProcessing(true);
    setProgress(0);
    setErrorMsg(null);

    try {
      const result = await uploadMedia(activeTab, selectedFile, (percent) => {
        setProgress(percent);
      });
      
      // Auto redirect to dynamic report page once processing contract completes
      router.push(`/analysis/${result.id}`);
    } catch (err: any) {
      console.error("Upload error:", err);
      setErrorMsg(err.message || "An error occurred during forensic upload.");
      setIsProcessing(false);
    }
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-screen bg-[#09090b] flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#09090b] flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-4xl w-full mx-auto px-6 py-8 space-y-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-100">Forensic Media Workspace</h1>
          <p className="text-sm text-zinc-400 mt-1">Upload digital assets to inspect meta layers and verify content authenticity.</p>
        </div>

        {/* Tab Selection */}
        <div className="flex bg-zinc-900/60 p-1.5 rounded-xl border border-zinc-800/80 w-fit">
          <button
            onClick={() => handleTabChange("image")}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm transition font-medium ${
              activeTab === "image"
                ? "bg-indigo-600 text-white shadow-lg"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
            disabled={isProcessing}
          >
            <Image className="w-4 h-4" />
            Image Check
          </button>
          <button
            onClick={() => handleTabChange("video")}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm transition font-medium ${
              activeTab === "video"
                ? "bg-indigo-600 text-white shadow-lg"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
            disabled={isProcessing}
          >
            <Video className="w-4 h-4" />
            Video Check
          </button>
          <button
            onClick={() => handleTabChange("audio")}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm transition font-medium ${
              activeTab === "audio"
                ? "bg-indigo-600 text-white shadow-lg"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
            disabled={isProcessing}
          >
            <Music className="w-4 h-4" />
            Audio Check
          </button>
        </div>

        {/* Upload Container */}
        <div className="space-y-6">
          {errorMsg && (
            <div className="flex items-center gap-2.5 p-3.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
              <AlertCircle className="w-4.5 h-4.5 flex-shrink-0" />
              <p>{errorMsg}</p>
            </div>
          )}

          {/* Drag & Drop Box */}
          <div
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={!isProcessing ? triggerFileInput : undefined}
            className={`border-2 border-dashed rounded-2xl p-12 text-center flex flex-col items-center justify-center cursor-pointer transition relative overflow-hidden ${
              dragActive
                ? "border-indigo-500 bg-indigo-500/5"
                : "border-zinc-800 bg-zinc-900/10 hover:border-zinc-700/80 hover:bg-zinc-900/20"
            } ${isProcessing ? "cursor-not-allowed" : ""}`}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
              accept={
                activeTab === "image"
                  ? "image/*"
                  : activeTab === "video"
                  ? "video/*"
                  : "audio/*,.mp3,.wav"
              }
              disabled={isProcessing}
            />

            {selectedFile ? (
              <div className="space-y-4">
                <div className="bg-indigo-500/15 p-4 rounded-full w-fit mx-auto border border-indigo-500/20 text-indigo-400">
                  <FileCheck className="w-8 h-8" />
                </div>
                <div>
                  <p className="font-semibold text-zinc-200 text-base">{selectedFile.name}</p>
                  <p className="text-xs text-zinc-500 mt-1">
                    {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB • Ready for inspection
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="bg-zinc-800/50 p-4 rounded-full w-fit mx-auto border border-zinc-750 text-zinc-400">
                  <UploadCloud className="w-8 h-8" />
                </div>
                <div>
                  <p className="font-semibold text-zinc-300 text-sm">
                    Drag and drop file here, or <span className="text-indigo-400 hover:text-indigo-300 font-semibold">browse local disk</span>
                  </p>
                  <p className="text-xs text-zinc-500 mt-2">
                    {activeTab === "image"
                      ? "Supports PNG, JPG, JPEG up to 10MB"
                      : activeTab === "video"
                      ? "Supports MP4, AVI, MKV up to 50MB"
                      : "Supports MP3, WAV up to 20MB"}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Action Trigger / Progress Bar */}
          {selectedFile && (
            <div className="glass-card p-5 rounded-xl border border-zinc-850 space-y-4">
              {isProcessing ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    <span className="flex items-center gap-1.5">
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-400" />
                      {progress < 100 ? "Uploading media file..." : "Forensic engine compiling reports..."}
                    </span>
                    <span>{progress}%</span>
                  </div>
                  <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-500 rounded-full transition-all duration-300"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-4">
                  <button
                    onClick={() => setSelectedFile(null)}
                    className="px-5 py-2.5 bg-zinc-950/60 hover:bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-zinc-200 font-medium text-sm rounded-xl transition"
                  >
                    Clear Selection
                  </button>
                  <button
                    onClick={handleUploadSubmit}
                    className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm rounded-xl transition hover:shadow-[0_4px_15px_rgba(99,102,241,0.3)]"
                  >
                    Analyze Media File
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
