"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { RefreshCw, CheckCircle2, Home, Briefcase, Link2, Users, Flame, Shield } from "lucide-react";
import { supabase } from "@/lib/supabase";

interface Props {
  isHe: boolean;
  isAdmin?: boolean;
}

export default function UniversalSyncBridge({ isHe, isAdmin = false }: Props) {
  const pathname = usePathname() || "/";
  const [syncedFlash, setSyncedFlash] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const performCloudSync = async () => {
    setSyncing(true);
    try {
      const [{ data: cmsRow }, { data: feedRows }] = await Promise.all([
        supabase.from("site_settings").select("value").eq("key", "platform_pages_cms").maybeSingle(),
        supabase.from("feed_posts").select("*").order("is_pinned", { ascending: false }).order("created_at", { ascending: false }).limit(60),
      ]);
      if (cmsRow?.value && Array.isArray(cmsRow.value)) {
        try { localStorage.setItem("proofcraft_admin_page_cms_v1", JSON.stringify(cmsRow.value)); } catch {}
      }
      if (Array.isArray(feedRows) && feedRows.length > 0) {
        try { localStorage.setItem("proofcraft_cloud_feed_cache_v1", JSON.stringify(feedRows)); } catch {}
      }
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("proofcraft:sync-now"));
      }
      setSyncedFlash(true);
      setTimeout(() => setSyncedFlash(false), 2600);
    } finally {
      setSyncing(false);
    }
  };

  useEffect(() => {
    const onSync = () => {
      setSyncedFlash(true);
      setTimeout(() => setSyncedFlash(false), 2600);
    };
    window.addEventListener("proofcraft:sync-now", onSync);
    return () => window.removeEventListener("proofcraft:sync-now", onSync);
  }, []);

  if (pathname === "/" || pathname === "/auth") return null;

  const navPills = [
    { href: "/", label: isHe ? "ראשי" : "Home", icon: Home },
    { href: "/workspace", label: isHe ? "סטודיו" : "Studio", icon: Briefcase },
    { href: "/affiliate", label: isHe ? "שותפים" : "Affiliate Hub", icon: Link2 },
    { href: "/creators", label: isHe ? "יוצרים" : "Creators", icon: Users },
    { href: "/feed", label: isHe ? "עדכונים ודילים" : "Deals & Updates", icon: Flame },
    ...(isAdmin ? [{ href: "/admin", label: isHe ? "ניהול" : "Admin", icon: Shield }] : []),
  ];

  return (
    <div
      dir={isHe ? "rtl" : "ltr"}
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: 8,
        padding: "8px 12px",
        marginBottom: 14,
        borderRadius: 12,
        background: "#131a26",
        border: "1px solid rgba(151, 117, 250, 0.25)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
        {navPills.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                padding: "5px 10px",
                borderRadius: 8,
                fontSize: 11.5,
                fontWeight: active ? 800 : 600,
                textDecoration: "none",
                background: active ? "rgba(151, 117, 250, 0.18)" : "#0b0f17",
                color: active ? "#9775fa" : "#cbd5e1",
                border: active ? "1px solid rgba(151, 117, 250, 0.45)" : "1px solid transparent",
              }}
            >
              <Icon size={12} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>

      <button
        type="button"
        disabled={syncing}
        onClick={performCloudSync}
        className="btn-ghost"
        style={{
          height: 30,
          padding: "0 10px",
          fontSize: 11.5,
          color: syncedFlash ? "#51cf66" : "#94a3b8",
          borderColor: syncedFlash ? "rgba(81, 207, 102, 0.45)" : undefined,
        }}
      >
        {syncedFlash ? <CheckCircle2 size={13} color="#51cf66" /> : <RefreshCw size={12} />}
        <span>
          {syncing
            ? (isHe ? "מסנכרן..." : "Syncing...")
            : syncedFlash
            ? (isHe ? "סונכרן לענן" : "Cloud Synced")
            : (isHe ? "סנכרון מהיר" : "Quick Sync")}
        </span>
      </button>
    </div>
  );
}