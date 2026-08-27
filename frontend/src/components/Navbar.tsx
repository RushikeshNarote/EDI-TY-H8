"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { getSystemStatus } from "@/lib/api";
import { Shield, LayoutDashboard, UploadCloud, History, LogOut, Database } from "lucide-react";

export const Navbar: React.FC = () => {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [dbStatus, setDbStatus] = useState<string>("checking");

  useEffect(() => {
    const checkDb = async () => {
      try {
        const res = await getSystemStatus();
        setDbStatus(res.database_status);
      } catch (err) {
        setDbStatus("offline");
      }
    };
    checkDb();
    const interval = setInterval(checkDb, 15000); // Check database health every 15s
    return () => clearInterval(interval);
  }, []);

  if (!user) return null;

  return (
    <nav className="glass-panel border-b border-zinc-800/50 sticky top-0 z-50 px-6 py-4 flex items-center justify-between">
      {/* Platform Title */}
      <Link href="/dashboard" className="flex items-center gap-2.5 group">
        <div className="bg-indigo-500/10 p-2 rounded-lg border border-indigo-500/20 group-hover:border-indigo-500/40 transition">
          <Shield className="w-5 h-5 text-indigo-400" />
        </div>
        <span className="font-semibold text-lg tracking-wide bg-gradient-to-r from-zinc-100 to-zinc-400 bg-clip-text text-transparent">
          AI Media Authenticity
        </span>
      </Link>

      {/* Nav Links */}
      <div className="hidden md:flex items-center gap-1">
        <Link
          href="/dashboard"
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition ${
            pathname === "/dashboard"
              ? "bg-zinc-800 text-zinc-100 font-medium"
              : "text-zinc-400 hover:text-zinc-200"
          }`}
        >
          <LayoutDashboard className="w-4 h-4" />
          Dashboard
        </Link>
        <Link
          href="/detect"
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition ${
            pathname === "/detect"
              ? "bg-zinc-800 text-zinc-100 font-medium"
              : "text-zinc-400 hover:text-zinc-200"
          }`}
        >
          <UploadCloud className="w-4 h-4" />
          Workspace
        </Link>
        <Link
          href="/history"
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition ${
            pathname === "/history"
              ? "bg-zinc-800 text-zinc-100 font-medium"
              : "text-zinc-400 hover:text-zinc-200"
          }`}
        >
          <History className="w-4 h-4" />
          History
        </Link>
      </div>

      {/* Profile & Controls */}
      <div className="flex items-center gap-4">
        {/* MongoDB connection indicator */}
        <div
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-medium cursor-help transition ${
            dbStatus === "online"
              ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
              : dbStatus === "offline"
              ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
              : "bg-zinc-800/50 text-zinc-400 border-zinc-700/30"
          }`}
          title={
            dbStatus === "online"
              ? "MongoDB is connected and active"
              : dbStatus === "offline"
              ? "MongoDB is offline. Backend is running in transient dev mode."
              : "Connecting to database..."
          }
        >
          <Database className="w-3.5 h-3.5" />
          <span className="capitalize">{dbStatus}</span>
        </div>

        <div className="flex items-center gap-3 border-l border-zinc-800 pl-4">
          <div className="text-right hidden sm:block">
            <p className="text-xs text-zinc-400">Authenticated user</p>
            <p className="text-sm font-medium text-zinc-200">{user.username}</p>
          </div>
          <button
            onClick={logout}
            className="p-2 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/50 rounded-lg transition"
            title="Log Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </nav>
  );
};
