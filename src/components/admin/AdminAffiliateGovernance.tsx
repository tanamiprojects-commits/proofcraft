"use client";

import React, { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useStudioLang } from "@/lib/i18n-engine";
import { Save, RefreshCw, ShieldCheck, Lock, DollarSign, BarChart3, AlertTriangle } from "lucide-react";
import AdminPaywallInsights from "@/components/admin/AdminPaywallInsights";

type Rules = {
  freeLinksLimit: number;
  progressiveUnlockEnabled: boolean;
  proPriceDisplayUsd: number;
  proPriceDisplayIls: number;
  proPromoBanner: string;
  proMonthlyPriceUsd: number;
  proMonthlyPriceIls: number;
};

const DEFAULTS: Rules = {
  freeLinksLimit: 3,
  progressiveUnlockEnabled: true,
  proPriceDisplayUsd: 29,
  proPriceDisplayIls: 99,
  proPromoBanner: "",
  proMonthlyPriceUsd: 9,
  proMonthlyPriceIls: 35,
};

export default function AdminAffiliateGovernance({ onNotify }: { onNotify: (msg: string) => void }) {
  const { isHe, t } = useStudioLang();
  const [rules, setRules] = useState<Rules>(DEFAULTS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [stats, setStats] = useState<any>(null);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await supabase.from("site_settings").select("value").eq("key", "affiliate_governance_rules").maybeSingle();
      if (data?.value) {
        const parsed = typeof data.value === "string" ? JSON.parse(data.value) : data.value;
        setRules({ ...DEFAULTS, ...parsed });
      }
      
      const { data: sess } = await supabase.auth.getSession();
      const token = sess?.session?.access_token || "";
      const res = await fetch("/api/admin-governance", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ action: "get_affiliate_usage_stats", payload: {} }),
      });
      const json = await res.json();
      if (json.ok) setStats(json.stats);

    } catch (e) { console.error(e); }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const save = async () => {
    setSaving(true);
    try {
      const { data: sess } = await supabase.auth.getSession();
      const token = sess?.session?.access_token || "";
      const res = await fetch("/api/admin-governance", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ action: "save_affiliate_rules", payload: rules }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || "Save failed");
      onNotify(t("Affiliate governance rules saved — live for all users.", "חוקי שותפים ומכסות נשמרו — חלים על כל המשתמשים כעת."));
    } catch (e: any) {
      onNotify(t("Save failed: ", "שמירה נכשלה: ") + (e?.message || ""));
    }
    setSaving(false);
  };

  const num = (v: string) => Number(v) || 0;
  const inputStyle: React.CSSProperties = { width: "100%", height: 38, padding: "0 10px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.12)", background: "#0a0b0e", color: "#f8fafc", fontSize: 13 };

  return (
    <div className="card-surface" style={{ padding: 18, border: "1px solid rgba(56,189,248,0.35)", background: "linear-gradient(160deg, rgba(56,189,248,0.08) 0%, #0f172a 60%)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, marginBottom: 14 }}>
        <div>
          <h3 style={{ fontSize: 16, fontWeight: 900, color: "#38bdf8", display: "flex", alignItems: "center", gap: 8 }}>
            <ShieldCheck size={18} /> {t("Affiliate Rules & Quotas (Live)", "חוקי שותפים ומכסות (Live)")}
          </h3>
        </div>
        <button type="button" onClick={load} disabled={loading} className="btn-ghost" style={{ width: "auto", height: 34, padding: "0 12px", fontSize: 12 }}>
          <RefreshCw size={13} /> {t("Refresh", "רענן")}
        </button>
      </div>

      {stats && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 10, marginBottom: 16, padding: 12, borderRadius: 10, background: "rgba(15,23,42,0.6)", border: "1px solid rgba(148,163,184,0.15)" }}>
          <div>
            <div style={{ fontSize: 10.5, color: "#94a3b8", fontWeight: 700 }}>{t("Total Users", "סה״כ משתמשים")}</div>
            <div style={{ fontSize: 22, fontWeight: 900, color: "#f8fafc" }}>{stats.total}</div>
          </div>
          <div>
            <div style={{ fontSize: 10.5, color: "#94a3b8", fontWeight: 700 }}><AlertTriangle size={10} style={{ display: "inline" }} /> {t("Stuck", "תקועים")}</div>
            <div style={{ fontSize: 22, fontWeight: 900, color: "#fbbf24" }}>{stats.stuck}</div>
          </div>
          <div>
            <div style={{ fontSize: 10.5, color: "#94a3b8", fontWeight: 700 }}><BarChart3 size={10} style={{ display: "inline" }} /> {t("Active", "פעילים")}</div>
            <div style={{ fontSize: 22, fontWeight: 900, color: "#51cf66" }}>{stats.active}</div>
          </div>
          <div>
            <div style={{ fontSize: 10.5, color: "#94a3b8", fontWeight: 700 }}>{t("Over Limit", "מעל המכסה")}</div>
            <div style={{ fontSize: 22, fontWeight: 900, color: "#f87171" }}>{stats.over}</div>
          </div>
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
        <div>
          <label style={{ fontSize: 11.5, fontWeight: 700, color: "#cbd5e1", marginBottom: 4, display: "block" }}>
            <Lock size={12} style={{ display: "inline" }} /> {t("Free Links Limit", "מכסת קישורים חינמיים")}
          </label>
          <input type="number" min={1} max={50} value={rules.freeLinksLimit} onChange={(e) => setRules({ ...rules, freeLinksLimit: num(e.target.value) })} style={inputStyle} />
        </div>

        <div>
          <label style={{ fontSize: 11.5, fontWeight: 700, color: "#cbd5e1", marginBottom: 4, display: "block" }}>
            {t("Progressive Unlock", "חשיפה הדרגתית")}
          </label>
          <button type="button" onClick={() => setRules({ ...rules, progressiveUnlockEnabled: !rules.progressiveUnlockEnabled })}
            className={rules.progressiveUnlockEnabled ? "btn-primary" : "btn-ghost"}
            style={{ width: "100%", height: 38, fontSize: 12 }}>
            {rules.progressiveUnlockEnabled ? t("ON", "פעיל") : t("OFF", "כבוי")}
          </button>
        </div>

        <div>
          <label style={{ fontSize: 11.5, fontWeight: 700, color: "#cbd5e1", marginBottom: 4, display: "block" }}>
            <DollarSign size={12} style={{ display: "inline" }} /> {t("Price Display USD", "מחיר Pro בדולר")}
          </label>
          <input type="number" min={0} value={rules.proPriceDisplayUsd} onChange={(e) => setRules({ ...rules, proPriceDisplayUsd: num(e.target.value) })} style={inputStyle} />
        </div>

        <div>
          <label style={{ fontSize: 11.5, fontWeight: 700, color: "#cbd5e1", marginBottom: 4, display: "block" }}>
            <DollarSign size={12} style={{ display: "inline" }} /> {t("Price Display ILS", "מחיר Pro בשקל")}
          </label>
          <input type="number" min={0} value={rules.proPriceDisplayIls} onChange={(e) => setRules({ ...rules, proPriceDisplayIls: num(e.target.value) })} style={inputStyle} />
        </div>

        <div style={{ gridColumn: "1 / -1" }}>
          <label style={{ fontSize: 11.5, fontWeight: 700, color: "#cbd5e1", marginBottom: 4, display: "block" }}>
            {t("Promo Banner", "באנר מבצע")}
          </label>
          <input type="text" value={rules.proPromoBanner} onChange={(e) => setRules({ ...rules, proPromoBanner: e.target.value })}
            placeholder={t("e.g. Save 30%", "לדוגמה: 30% הנחה")} style={inputStyle} />
        </div>
      </div>

      <button type="button" onClick={save} disabled={saving} className="btn-primary" style={{ marginTop: 14, width: "auto", height: 42, padding: "0 22px", background: "#38bdf8", color: "#0a0b0e", fontWeight: 900 }}>
        <Save size={14} /> {saving ? t("Saving...", "שומר...") : t("Save & Apply Live", "שמור והחל מיד")}
      </button>

      {/* פאנל ה-Paywall מוחזר לכאן, בתוך אותו מכל, מתחת לכפתור */}
      <div style={{ marginTop: 28, borderTop: "1px solid rgba(148,163,184,0.15)", paddingTop: 24 }}>
        <AdminPaywallInsights onNotify={onNotify} />
      </div>
    </div>
  );
}