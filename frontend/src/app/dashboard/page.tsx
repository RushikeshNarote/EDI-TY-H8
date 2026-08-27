"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { getDashboardStats } from "@/lib/api";
import { Navbar } from "@/components/Navbar";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { UploadCloud, FileType, CheckCircle, BrainCircuit, Calendar, ArrowRight, Trash2 } from "lucide-react";
import Link from "next/link";

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [chartData, setChartData] = useState<any[]>([]);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    const fetchStats = async () => {
      if (!user) return;
      try {
        const res = await getDashboardStats();
        setStats(res);
        
        // Calculate chart data from recent analyses
        const imageCount = res.recent_analyses.filter((a: any) => a.media_type === "image").length;
        const videoCount = res.recent_analyses.filter((a: any) => a.media_type === "video").length;
        const audioCount = res.recent_analyses.filter((a: any) => a.media_type === "audio").length;
        
        setChartData([
          { name: "Images", count: imageCount },
          { name: "Videos", count: videoCount },
          { name: "Audio", count: audioCount }
        ]);
      } catch (err) {
        console.error("Failed to load dashboard metrics:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [user]);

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

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8 space-y-8">
        {/* Welcome Section */}
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-100">Forensic Workspace Dashboard</h1>
          <p className="text-sm text-zinc-400 mt-1">Review active uploads, forensic status logs, and platform operations.</p>
        </div>

        {loading ? (
          /* Loading Skeletons */
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-28 bg-zinc-900/40 border border-zinc-800 rounded-xl animate-pulse" />
              ))}
            </div>
            <div className="h-72 bg-zinc-900/40 border border-zinc-800 rounded-xl animate-pulse" />
          </div>
        ) : (
          <>
            {/* Metric Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Card 1: Total Uploads */}
              <div className="glass-card p-6 rounded-xl border border-zinc-850 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Total Media Analyzed</p>
                  <p className="text-3xl font-bold text-zinc-100 mt-2">{stats?.total_uploads || 0}</p>
                </div>
                <div className="bg-indigo-500/10 p-3 rounded-lg border border-indigo-500/20 text-indigo-400">
                  <UploadCloud className="w-6 h-6" />
                </div>
              </div>

              {/* Card 2: AI Status */}
              <div className="glass-card p-6 rounded-xl border border-zinc-850 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Active AI Models</p>
                  <p className="text-sm font-semibold text-amber-400 mt-3 flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 rounded-full w-fit">
                    <BrainCircuit className="w-3.5 h-3.5" />
                    Not Configured (Phase 1)
                  </p>
                </div>
                <div className="bg-violet-500/10 p-3 rounded-lg border border-violet-500/20 text-violet-400">
                  <FileType className="w-6 h-6" />
                </div>
              </div>

              {/* Card 3: Forensics Status */}
              <div className="glass-card p-6 rounded-xl border border-zinc-850 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Traditional Signals</p>
                  <p className="text-sm font-semibold text-emerald-400 mt-3 flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-full w-fit">
                    <CheckCircle className="w-3.5 h-3.5" />
                    Forensic Skeletons Ready
                  </p>
                </div>
                <div className="bg-fuchsia-500/10 p-3 rounded-lg border border-fuchsia-500/20 text-fuchsia-400">
                  <CheckCircle className="w-6 h-6" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Media Distribution Chart */}
              <div className="lg:col-span-2 glass-card p-6 rounded-xl border border-zinc-850">
                <h3 className="font-semibold text-zinc-200 text-sm mb-4">Media File Distribution</h3>
                <div className="h-64 w-full">
                  {stats?.total_uploads === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-zinc-500 text-sm">
                      No uploaded assets to graph yet.
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                        <XAxis dataKey="name" stroke="#71717a" fontSize={12} tickLine={false} />
                        <YAxis stroke="#71717a" fontSize={12} tickLine={false} allowDecimals={false} />
                        <Tooltip
                          contentStyle={{ backgroundColor: "#18181b", borderColor: "#27272a", borderRadius: "8px" }}
                          labelStyle={{ color: "#f4f4f5", fontWeight: "bold" }}
                          itemStyle={{ color: "#818cf8" }}
                        />
                        <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={40} />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>

              {/* Quick Actions & Workspace Hub */}
              <div className="glass-card p-6 rounded-xl border border-zinc-850 flex flex-col justify-between">
                <div>
                  <h3 className="font-semibold text-zinc-200 text-sm mb-3">Initialize Analysis</h3>
                  <p className="text-xs text-zinc-400 leading-relaxed mb-6">
                    Upload an Image, Video, or Audio file to extract forensic indicators, inspect structural noise maps, or verify EXIF parameters.
                  </p>
                </div>
                <Link
                  href="/detect"
                  className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm rounded-xl transition flex items-center justify-center gap-2 hover:shadow-[0_4px_15px_rgba(99,102,241,0.3)]"
                >
                  Open Workspace
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Recent Uploads Table */}
            <div className="glass-card p-6 rounded-xl border border-zinc-850">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-zinc-200 text-sm">Recent Uploads</h3>
                {stats?.recent_analyses.length > 0 && (
                  <Link href="/history" className="text-xs text-indigo-400 hover:text-indigo-300 font-medium transition flex items-center gap-1">
                    View Audit Log
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>

              {stats?.recent_analyses.length === 0 ? (
                <div className="text-center py-12 text-zinc-500 text-sm border border-dashed border-zinc-800 rounded-xl">
                  No uploads processed yet. Click &quot;Open Workspace&quot; to begin.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left">
                    <thead>
                      <tr className="border-b border-zinc-850 text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                        <th className="pb-3">Filename</th>
                        <th className="pb-3">Type</th>
                        <th className="pb-3">Analysis Date</th>
                        <th className="pb-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-850/30 text-sm">
                      {stats?.recent_analyses.map((analysis: any) => (
                        <tr key={analysis.id} className="text-zinc-300 hover:bg-zinc-900/10 transition">
                          <td className="py-3.5 font-medium truncate max-w-[200px]" title={analysis.filename}>
                            {analysis.filename}
                          </td>
                          <td className="py-3.5">
                            <span className="capitalize px-2 py-0.5 rounded-md bg-zinc-800 text-zinc-300 text-xs">
                              {analysis.media_type}
                            </span>
                          </td>
                          <td className="py-3.5 text-zinc-400 text-xs flex items-center gap-1.5 mt-1">
                            <Calendar className="w-3.5 h-3.5" />
                            {new Date(analysis.created_at).toLocaleDateString()}
                          </td>
                          <td className="py-3.5 text-right">
                            <Link
                              href={`/analysis/${analysis.id}`}
                              className="inline-flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300 font-medium transition"
                            >
                              Inspect Details
                              <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
