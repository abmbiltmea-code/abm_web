"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ChevronsLeft,
  ChevronsRight,
  ExternalLink,
  Loader2,
  LogOut,
  UserRound,
} from "lucide-react";
import AdminNavbar from "@/app/components/admin/AdminNavbar/Index";
import AdminSearch from "@/app/components/admin/common/AdminSearch";
import { ADMIN_BASE } from "@/lib/adminNav";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "abm-admin-sidebar-collapsed";

const readCollapsed = () => {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
};

const writeCollapsed = (value: boolean) => {
  try {
    window.localStorage.setItem(STORAGE_KEY, value ? "1" : "0");
  } catch {
    /* storage unavailable: preference just isn't remembered */
  }
};

export default function AdminSidebar({ username }: { username: string | null }) {
  const [collapsed, setCollapsed] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  // Restore the saved preference after mount (avoids a hydration mismatch).
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCollapsed(readCollapsed());
  }, []);

  const toggle = () => {
    setCollapsed((prev) => {
      writeCollapsed(!prev);
      return !prev;
    });
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      const res = await fetch("/api/admin/logout", { method: "POST" });
      const data = await res.json();
      if (data.success) {
        window.location.href = `${ADMIN_BASE}/login`;
        return;
      }
    } catch {
      // network error: stay on the page
    }
    setLoggingOut(false);
  };

  const displayName = username || "Admin";

  return (
    <aside
      className={cn(
        "abm-admin-sidebar relative z-[45] flex h-screen shrink-0 flex-col shadow-[8px_0_30px_-12px_rgba(0,0,0,0.55)] transition-[width] duration-300 ease-out",
        collapsed ? "w-[84px]" : "w-[272px]",
      )}
    >
      {/* Collapse toggle */}
      <button
        type="button"
        onClick={toggle}
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        aria-expanded={!collapsed}
        className="absolute -right-3 top-9 z-40 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-[#262626] text-white/70 shadow-md transition-all hover:scale-110 hover:bg-primary hover:text-white"
      >
        {collapsed ? (
          <ChevronsRight className="h-3.5 w-3.5" />
        ) : (
          <ChevronsLeft className="h-3.5 w-3.5" />
        )}
      </button>

      {/* Brand */}
      <div className="relative border-b border-white/10">
        <Link
          href={ADMIN_BASE}
          className={cn(
            "relative flex flex-col items-center gap-2.5 pb-5 pt-7",
            collapsed ? "px-3" : "px-6",
          )}
        >
          {collapsed ? (
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#ff4b52] via-primary to-[#9e1016] text-[14px] font-semibold tracking-tight text-white shadow-[0_8px_18px_-8px_rgba(227,30,38,0.8)]">
              ABM
            </span>
          ) : (
            <>
              <Image
                src="/assets/images/logos/header-logo.png"
                alt="ABM"
                width={150}
                height={60}
                priority
                className="h-auto w-[132px] brightness-0 invert"
              />
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.06] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-white/60 ring-1 ring-white/15">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                Admin Console
              </span>
            </>
          )}
        </Link>

        {/* View website + search */}
        <div
          className={cn("relative flex flex-col gap-2 pb-4", collapsed ? "px-3" : "px-4")}
        >
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            title="View website"
            className={cn(
              "group flex h-10 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] text-[13px] font-medium text-white/75 transition-all hover:border-primary/60 hover:bg-white/[0.08] hover:text-white",
              collapsed ? "px-0" : "px-3",
            )}
          >
            <ExternalLink className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-px group-hover:translate-x-px" />
            {!collapsed && "View website"}
          </a>
          <AdminSearch collapsed={collapsed} />
        </div>
      </div>

      {/* Navigation */}
      <nav
        aria-label="Admin"
        className="abm-admin-sidebar-scroll relative flex flex-1 flex-col gap-0.5 overflow-y-auto overflow-x-hidden px-3 py-4"
      >
        <AdminNavbar collapsed={collapsed} />
      </nav>

      {/* Profile + logout */}
      <div className="relative border-t border-white/10 p-3">
        <div
          className={cn(
            "flex items-center gap-3 rounded-xl bg-white/[0.05] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] ring-1 ring-white/10",
            collapsed ? "flex-col p-2" : "p-2.5",
          )}
        >
          <span
            title={collapsed ? displayName : undefined}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-secondary ring-2 ring-white/15"
          >
            <UserRound className="h-[18px] w-[18px]" strokeWidth={1.75} />
          </span>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold text-white">
                {displayName}
              </p>
              <p className="flex items-center gap-1.5 text-[11px] text-white/55">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Administrator
              </p>
            </div>
          )}
          <button
            type="button"
            onClick={handleLogout}
            data-unsaved-guard
            disabled={loggingOut}
            aria-label="Log out"
            title="Log out"
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-white/55 transition-colors hover:bg-red-500/15 hover:text-red-300 disabled:cursor-wait"
          >
            {loggingOut ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <LogOut className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>
    </aside>
  );
}
