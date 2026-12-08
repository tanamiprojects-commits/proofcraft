"use client";

import React, { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useStudioLang } from "@/lib/i18n-engine";
import { BarChart3, Crown, RefreshCw, AlertTriangle, Clock, Trash2 } from "lucide-react";

type Insights = {
  total: number;
  windowStart: string | null;
  topReasons: { reason: string; count: number }[];
  topUsers: { user_id: string; count: number; name?: string; is_pro?: boolean }[];
  stageBreakdown: { stage: string; count: number }[];
  recent: { id: number; reason: string; stage: number | null; user_id: string | null; created_at: string }[];
};

const REASON_LABELS: Record<string, { he: string; en: string; color: string }> = {
  stage_locked: { he: "שלב נעול", en: "Locked Stage", color: "#fbbf24" },
  link_quota: { he: "מכסת קישורים", en: "Link Quota", color: "#f87171" },
  link_quota_reactive: { he: "חריגת מכסה", en: "Quota Overflow", color: "#fb923c" },
  clone_quota: { he: "שכפול A/B", en: "A/B Clone", color: "#c084fc" },
  prompt_pro: { he: "פרומפט Pro", en: "Pro Prompt", color: "#38bdf8" },
  qr_pro: { he: "QR Pro", en: "QR Pro", color: "#60a5fa" },
  manual_upgrade: { he: "שדרוג ידני", en: "Manual Upgrade", color: "#51cf66" },
};

export default function AdminPaywallInsights({ onNotify }: { onNotify: (msg: string) => void }) {
  const { isHe, t } = useStudioLang();
  const [insights, setInsights] = useState<Insights | null>(null);
  const [loading, setLoading] = useState(true);
  const [missingTable, setMissingTable] = useState(false);
  const [busyVip, setBusyVip] = useState<string | null>(null);
  const [busyPrune, setBusyPrune] = useState(false);

  const load = async () => {
    setLoading(true);
    setMissingTable(false);
    try {
      const { data: sess } = await supabase.auth.getSession();
      const token = sess?.session?.access_token || "";
      const res = await fetch("/api/admin-governance", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ action: "get_paywall_insights", payload: {} }),
      });
      const json = await res.json();
      if (json?.ok === false) {
        const msg = String(json?.error || "");
        if (msg.includes("paywall_events") || msg.includes("relation") || msg.includes("does not exist")) {
          setMissingTable(true);
        }
      } else if (json?.ok) {
        setInsights(json.insights);
      }
    } catch {}
    setLoading(false);
  };

  useEffect(() => {
    load();
    let channel: any = null;
    try {
      channel = supabase
        .channel("admin-paywall-live")
        .on("postgres_changes" as any,
          { event: "INSERT", schema: "public", table: "paywall_events" } as any,
          () => { load(); })
        .subscribe();
    } catch {}
    return () => { try { if (channel) supabase.removeChannel(channel); } catch {} };
  }, []);

  const prune = async () => {
    setBusyPrune(true);
    try {
      const { data: sess } = await supabase.auth.getSession();
      const token = sess?.session?.access_token || "";
      const res = await fetch("/api/admin-governance", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ action: "prune_paywall_events", payload: { retentionDays: 30 } }),
      });
      const json = await res.json();
      if (!res.ok || json?.ok === false) throw new Error(json?.error || "Prune failed");
      onNotify(t(`Pruned ${json.deleted} events older than ${json.retentionDays} days.`, `נמחקו ${json.deleted} אירועים מעל ${json.retentionDays} יום.`));
      load();
    } catch (e: any) {
      onNotify(t("Prune failed: ", "מחיקה נכשלה: ") + (e?.message || ""));
    }
    setBusyPrune(false);
  };

  const promoteVip = async (userId: string) => {
    setBusyVip(userId);
    try {
      const { data: sess } = await supabase.auth.getSession();
      const token = sess?.session?.access_token || "";
      const res = await fetch("/api/admin-governance", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ action: "toggle_affiliate_vip", payload: { userId, next: true, label: userId.slice(0, 8) } }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || "VIP grant failed");
      onNotify(t("VIP granted successfully.", "הוענקה גישת VIP בהצלחה."));
      load();
    } catch (e: any) {
      onNotify(t("VIP grant failed: ", "הענקת VIP נכשלה: ") + (e?.message || ""));
    }
    setBusyVip(null);
  };

  const reasonLabel = (r: string) => {
    const m = REASON_LABELS[r] || { he: r, en: r, color: "#94a3b8" };
    return { text: isHe ? m.he : m.en, color: m.color };
  };

  if (missingTable) {
    return (
      <div className="card-surface" style={{ padding: 18, border: "1px solid rgba(251,191,36,0.4)", background: "rgba(251,191,36,0.06)" }}>
        <div style={{ fontSize: 14, fontWeight: 900, color: "#fbbf24", display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
          <AlertTriangle size={16} /> {t("Paywall Events table not set up yet", "טבלת אירועי Paywall טרם הוגדרה")}
        </div>
        <p style={{ fontSize: 12.5, color: "#cbd5e1", lineHeight: 1.6 }}>
          {t("Run supabase/migrations/20261208_paywall_events.sql in Supabase SQL Editor to enable this panel.", "הרץ את supabase/migrations/20261208_paywall_events.sql ב-Supabase SQL Editor כדי להפעיל את הפאנל.")}
        </p>
      </div>
    );
  }

  if (!insights) {
    return (
      <div className="card-surface" style={{ padding: 18, opacity: 0.7 }}>
        <div style={{ fontSize: 13, color: "#94a3b8" }}>{loading ? t("Loading paywall insights...", "טוען תובנות Paywall...") : t("Waiting for insights...", "ממתין לתובנות...")}</div>
      </div>
    );
  }

  const maxCount = Math.max(1, ...insights.topReasons.map(r => r.count));

  return (
    <div className="card-surface" style={{ padding: 18, border: "1px solid rgba(248,113,113,0.3)", background: "linear-gradient(160deg, rgba(248,113,113,0.06) 0%, #0f172a 60%)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, marginBottom: 14 }}>
        <div>
          <h3 style={{ fontSize: 15, fontWeight: 900, color: "#f87171", display: "flex", alignItems: "center", gap: 8 }}>
            <BarChart3 size={16} /> {t("Paywall Events — Live Insights", "אירועי Paywall — תובנות חיות")}
          </h3>
          <p style={{ fontSize: 11.5, color: "#94a3b8", marginTop: 3 }}>
            {t(`Last ${insights.total} events (rolling window)`, `${insights.total} אירועים אחרונים (חלון מתגלגל)`)}
          </p>
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          <button type="button" onClick={prune} disabled={busyPrune} className="btn-ghost" style={{ width: "auto", height: 30, padding: "0 10px", fontSize: 11, color: "#f87171" }}>
            <Trash2 size={12} /> {busyPrune ? "..." : t("Prune >30d", "מחק מעל 30 יום")}
          </button>
          <button type="button" onClick={load} disabled={loading} className="btn-ghost" style={{ width: "auto", height: 30, padding: "0 10px", fontSize: 11 }}>
            <RefreshCw size={12} /> {loading ? t("Loading...", "טוען...") : t("Refresh", "רענן")}
          </button>
        </div>
      </div>

      {insights.total === 0 ? (
        <div style={{ padding: 16, textAlign: "center", color: "#64748b", fontSize: 12.5 }}>
          {t("No paywall events yet. Once users hit quotas, events appear here in real-time.", "אין אירועי Paywall עדיין. ברגע שמשתמשים יחסמו במכסה — האירועים יופיעו כאן בזמן אמת.")}
        </div>
      ) : (
        <>
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 11.5, fontWeight: 800, color: "#cbd5e1", marginBottom: 8 }}>
              {t("Top Trigger Reasons", "סיבות דחיפה מובילות")}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {insights.topReasons.map((r) => {
                const lbl = reasonLabel(r.reason);
                const pct = Math.round((r.count / maxCount) * 100);
                return (
                  <div key={r.reason} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ width: 110, fontSize: 11, fontWeight: 700, color: lbl.color, flexShrink: 0 }}>{lbl.text}</div>
                    <div style={{ flex: 1, height: 20, borderRadius: 4, background: "rgba(15,23,42,0.8)", position: "relative", overflow: "hidden" }}>
                      <div style={{ width: `${pct}%`, height: "100%", background: `linear-gradient(90deg, ${lbl.color}55, ${lbl.color}cc)`, borderRadius: 4, transition: "width 0.5s ease" }} />
                    </div>
                    <div className="tabular-nums" style={{ width: 34, fontSize: 11.5, fontWeight: 900, color: lbl.color, textAlign: isHe ? "left" : "right" }}>{r.count}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {insights.topUsers.length > 0 && (
            <div style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 11.5, fontWeight: 800, color: "#cbd5e1", marginBottom: 8 }}>
                <Crown size={12} style={{ display: "inline" }} /> {t("Top Friction Users", "משתמשים עם חיכוך גבוה")}
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                {insights.topUsers.map((u) => (
                  <div key={u.user_id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "6px 10px", borderRadius: 6, background: "rgba(15,23,42,0.6)", fontSize: 11.5 }}>
                    <span style={{ color: "#cbd5e1", fontFamily: "monospace", direction: "ltr" }}>
                      {u.name || u.user_id.slice(0, 12) + "…"}
                    </span>
                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <span className="tabular-nums" style={{ color: "#f87171", fontWeight: 800 }}>{u.count}</span>
                      {u.is_pro ? (
                        <span style={{ fontSize: 10, fontWeight: 800, color: "#51cf66", padding: "2px 6px", borderRadius: 4, background: "rgba(81,207,102,0.15)" }}>{t("PRO", "PRO")}</span>
                      ) : (
                        <button type="button" onClick={() => promoteVip(u.user_id)} disabled={busyVip === u.user_id} className="btn-primary" style={{ width: "auto", height: 24, padding: "0 8px", fontSize: 10.5, background: "#fbbf24", color: "#0b0f17" }}>
                          {busyVip === u.user_id ? "..." : t("Grant VIP", "הענק VIP")}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div>
            <div style={{ fontSize: 11.5, fontWeight: 800, color: "#cbd5e1", marginBottom: 6 }}>
              <Clock size={12} style={{ display: "inline" }} /> {t("Recent Events", "אירועים אחרונים")}
            </div>
            <div style={{ maxHeight: 180, overflowY: "auto", display: "flex", flexDirection: "column", gap: 3 }}>
              {insights.recent.map((e) => {
                const lbl = reasonLabel(e.reason);
                return (
                  <div key={e.id} style={{ display: "flex", justifyContent: "space-between", fontSize: 11, padding: "4px 8px", borderRadius: 4, background: "rgba(10,11,14,0.5)" }}>
                    <span style={{ color: lbl.color, fontWeight: 700 }}>{lbl.text}</span>
                    {e.stage && <span style={{ color: "#64748b" }}>{t("Stage ", "שלב ")}{e.stage}</span>}
                    <span style={{ color: "#475569", direction: "ltr" }}>{new Date(e.created_at).toLocaleTimeString()}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}