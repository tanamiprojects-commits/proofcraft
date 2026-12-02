"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Sparkles, ShieldAlert, Wrench, Megaphone } from "lucide-react";
import { supabase } from "@/lib/supabase";
import type { PlatformPageControlItem } from "@/components/AdminPageControlMatrix";

const LOCAL_CMS_KEY = "proofcraft_admin_page_cms_v1";

export default function PageCmsRuntimeBanner({
  isHe = true,
  isAdmin = false,
  children,
}: {
  isHe?: boolean;
  isAdmin?: boolean;
  children: React.ReactNode;
}) {
  const pathname = usePathname() || "/";
  const [pageCfg, setPageCfg] = useState<PlatformPageControlItem | null>(null);

  const loadPageConfig = async () => {
    const matchRoute = (list: PlatformPageControlItem[]) => {
      const exact = list.find((p) => p.route === pathname);
      if (exact) return exact;
      if (pathname.startsWith("/portfolio/")) return list.find((p) => p.route === "/portfolio/live") || null;
      return null;
    };

    try {
      const raw = localStorage.getItem(LOCAL_CMS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setPageCfg(matchRoute(parsed));
      }
    } catch {}

    const { data } = await supabase
      .from("site_settings")
      .select("value")
      .eq("key", "platform_pages_cms")
      .maybeSingle();

    if (data?.value && Array.isArray(data.value)) {
      try { localStorage.setItem(LOCAL_CMS_KEY, JSON.stringify(data.value)); } catch {}
      setPageCfg(matchRoute(data.value));
    }
  };

  useEffect(() => {
    loadPageConfig();
    const onSync = () => loadPageConfig();
    window.addEventListener("proofcraft:sync-now", onSync);
    window.addEventListener("storage", onSync);
    return () => {
      window.removeEventListener("proofcraft:sync-now", onSync);
      window.removeEventListener("storage", onSync);
    };
  }, [pathname]);

  if (!pageCfg) return <>{children}</>;

  if (pageCfg.status === "maintenance" && !isAdmin) {
    return (
      <div dir={isHe ? "rtl" : "ltr"} style={{ maxWidth: 540, margin: "48px auto", padding: 28, borderRadius: 20, background: "#131a26", border: "1px solid rgba(248, 113, 113, 0.45)", textAlign: "center" }}>
        <Wrench size={34} color="#f87171" style={{ margin: "0 auto 12px" }} />
        <h1 style={{ fontSize: 20, fontWeight: 900, color: "#f8fafc", marginBottom: 8 }}>
          {isHe ? `${pageCfg.nameHe} — בתחזוקה ושדרוג זמני` : `${pageCfg.nameEn} — Scheduled Maintenance`}
        </h1>
        <p style={{ fontSize: 13.5, color: "#cbd5e1", lineHeight: 1.65 }}>
          {isHe
            ? "אנו מבצעים כעת עדכון מערכת בדף זה. הדף ייפתח מחדש בקרוב."
            : "We are performing a scheduled upgrade on this page. Please check back shortly."}
        </p>
      </div>
    );
  }

  const bannerText = isHe ? pageCfg.announcementBannerHe : pageCfg.announcementBannerEn;
  const showStatusStrip = pageCfg.status !== "live" || pageCfg.requireAdminApprovalForActions || Boolean(bannerText?.trim());

  return (
    <>
      {showStatusStrip && (
        <div dir={isHe ? "rtl" : "ltr"} style={{ marginBottom: 14, padding: "10px 14px", borderRadius: 14, background: "#131a26", border: "1px solid rgba(151, 117, 250, 0.35)", display: "flex", flexDirection: "column", gap: 6 }}>
          {bannerText?.trim() && (
            <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, fontWeight: 700, color: "#f8fafc" }}>
              <Megaphone size={15} color="#51cf66" />
              <span>{bannerText}</span>
            </div>
          )}
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", fontSize: 11.5 }}>
            {pageCfg.status === "upgrade_mode" && (
              <span style={{ color: "#9775fa", fontWeight: 800, display: "inline-flex", alignItems: "center", gap: 4 }}>
                <Sparkles size={13} /> {isHe ? "דף זה נמצא בשדרוג מתקדם (vNext)" : "Upgrade Mode Active (vNext)"}
              </span>
            )}
            {pageCfg.status === "maintenance" && isAdmin && (
              <span style={{ color: "#f87171", fontWeight: 800, display: "inline-flex", alignItems: "center", gap: 4 }}>
                <Wrench size={13} /> {isHe ? "מצב תחזוקה פעיל (גלוי לאדמין בלבד)" : "Maintenance Mode Active (Admin Preview)"}
              </span>
            )}
            {(pageCfg.status === "approval_required" || pageCfg.requireAdminApprovalForActions) && (
              <span style={{ color: "#fcc419", fontWeight: 800, display: "inline-flex", alignItems: "center", gap: 4 }}>
                <ShieldAlert size={13} /> {isHe ? "כל פעולה או פרסום חדש בדף זה עוברים אימות ואישור אדמין" : "Admin moderation & approval active for new submissions"}
              </span>
            )}
          </div>
        </div>
      )}
      {children}
    </>
  );
}