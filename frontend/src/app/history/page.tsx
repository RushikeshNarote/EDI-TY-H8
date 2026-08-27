"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { getAnalysisHistory, deleteAnalysis } from "@/lib/api";
import { Navbar } from "@/components/Navbar";
import { Search, Filter, Calendar, FileText, Trash2, ArrowRight, AlertCircle, Loader2 } from "lucide-react";
import Link from "next/link";

export default function HistoryPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<string>("all");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [user, authLoading, router]);

  const fetchHistory = async () => {
    if (!user) return;
    try {
      const data = await getAnalysisHistory();
      setHistory(data);
    } catch (err) {
      console.error("Failed to load history list:", err);
      setErrorMsg("Failed to retrieve forensic history log.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [user]);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to permanently delete this forensic report? This deletes the file from local storage.")) return;
    
    setIsDeleting(id);
    try {
      await deleteAnalysis(id);
      setHistory((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      console.error("Delete failed:", err);
      alert("Failed to delete record. Please try again.");
    } finally {
      setIsDeleting(null);
    }
  };

  // Filter and search computation
  const filteredHistory = history.filter((item) => {
    const matchesSearch = item.filename.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === "all" || item.media_type === filterType;
    return matchesSearch && matchesType;
  });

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
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-100">Forensic Audit History</h1>
          <p className="text-sm text-zinc-400 mt-1">Review the historical case log of all uploaded and analyzed assets.</p>
        </div>

        {errorMsg && (
          <div className="flex items-center gap-2.5 p-3.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
            <AlertCircle className="w-4.5 h-4.5 flex-shrink-0" />
            <p>{errorMsg}</p>
          </div>
        )}

        {/* Filters and Controls */}
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
          {/* Search Input */}
          <div className="relative w-full sm:max-w-md">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-zinc-500">
              <Search className="w-4.5 h-4.5" />
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by filename..."
              className="w-full bg-zinc-900/60 border border-zinc-800 focus:border-indigo-500/80 focus:ring-1 focus:ring-indigo-500/80 rounded-xl py-2.5 pl-11 pr-4 text-sm text-zinc-100 placeholder-zinc-500 outline-none transition"
            />
          </div>

          {/* Type Filter dropdown */}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <span className="text-zinc-450 text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 whitespace-nowrap">
              <Filter className="w-3.5 h-3.5" />
              Filter by
            </span>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="w-full sm:w-40 bg-zinc-900/60 border border-zinc-800 text-zinc-300 text-sm rounded-xl py-2.5 px-3 focus:border-indigo-500 outline-none transition cursor-pointer"
            >
              <option value="all">All Media</option>
              <option value="image">Images Only</option>
              <option value="video">Videos Only</option>
              <option value="audio">Audio Only</option>
            </select>
          </div>
        </div>

        {/* History Log Table */}
        {loading ? (
          <div className="space-y-4 animate-pulse">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-16 bg-zinc-900/40 border border-zinc-800 rounded-xl" />
            ))}
          </div>
        ) : filteredHistory.length === 0 ? (
          <div className="text-center py-20 text-zinc-500 text-sm border border-dashed border-zinc-800 rounded-2xl">
            {history.length === 0
              ? "No cases processed yet. Go to Workspace to start."
              : "No search results match your criteria."}
          </div>
        ) : (
          <div className="glass-card rounded-2xl border border-zinc-850 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-zinc-800 bg-zinc-900/10 text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                    <th className="p-4">Filename</th>
                    <th className="p-4">Media Type</th>
                    <th className="p-4">Inspection Date</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-850/30 text-sm text-zinc-300">
                  {filteredHistory.map((item) => (
                    <tr key={item.id} className="hover:bg-zinc-900/10 transition">
                      <td className="p-4 font-medium truncate max-w-[250px]" title={item.filename}>
                        <div className="flex items-center gap-3">
                          <div className="bg-zinc-800 p-2 rounded-lg text-zinc-400">
                            <FileText className="w-4 h-4" />
                          </div>
                          <span className="truncate">{item.filename}</span>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className="capitalize px-2.5 py-0.5 rounded-md bg-zinc-800 text-zinc-300 text-xs font-medium">
                          {item.media_type}
                        </span>
                      </td>
                      <td className="p-4 text-zinc-400 text-xs">
                        <span className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5" />
                          {new Date(item.created_at).toLocaleString()}
                        </span>
                      </td>
                      <td className="p-4">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          {item.status}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-3">
                          <Link
                            href={`/analysis/${item.id}`}
                            className="inline-flex items-center gap-1 px-3 py-1.5 bg-indigo-500/10 border border-indigo-500/20 hover:border-indigo-500/40 text-indigo-400 hover:text-indigo-300 text-xs font-semibold rounded-lg transition"
                          >
                            Inspect Details
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                          <button
                            onClick={() => handleDelete(item.id)}
                            disabled={isDeleting === item.id}
                            className="p-1.5 bg-red-500/10 border border-red-500/20 hover:border-red-500/40 text-red-400 hover:text-red-300 rounded-lg transition disabled:opacity-50"
                            title="Delete Case File"
                          >
                            {isDeleting === item.id ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Trash2 className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
