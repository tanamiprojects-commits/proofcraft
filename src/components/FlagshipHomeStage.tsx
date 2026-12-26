"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Sparkles, ShieldCheck, ArrowRight, ArrowLeft, CheckCircle2,
  TrendingUp, Lock, Layers, Cpu, Zap, ExternalLink
} from "lucide-react";
import { useStudioLang } from "@/lib/i18n-engine";
import { saveActiveBuilderContext } from "@/lib/builder-context-bridge";
import LiveSocialProofStrip from "@/components/LiveSocialProofStrip";

const DEMO_SPECIALTIES = [
  { id: "ai-agent", labelHe: "SmartForm AI — מילוי מסמכים חכם", labelEn: "SmartForm AI Engine", url: "https://tanami360.com" },
  { id: "saas-crm", labelHe: "Tanami360 OS — משרד אחורי ו-CRM", labelEn: "Tanami360 BackOffice OS", url: "https://tanami360.com" },
  { id: "landing-funnel", labelHe: "אולר הכלים החינמי של Tanami360", labelEn: "Tanami360 Free Tools Suite", url: "https://tanami360.com" },
];

export default function FlagshipHomeStage({ userName }: { userName?: string }) {
  const { isHe, dir, t } = useStudioLang();
  const ArrowIcon = isHe ? ArrowLeft : ArrowRight;

  const [mode, setMode] = useState<"builder" | "affiliate">("builder");
  const [previewName, setPreviewName] = useState(userName || "");
  const [specIdx, setSpecIdx] = useState(0);
  const [monthlyClicks, setMonthlyClicks] = useState(1200);

  const activeSpec = DEMO_SPECIALTIES[specIdx] || DEMO_SPECIALTIES[0];
  const displayBuilder = previewName.trim() || t("Your Name Here", "השם שלך כאן");
  const estEarningsIls = Math.round(monthlyClicks * 0.045 * 85);
  const estEarningsUsd = Math.round(estEarningsIls / 3.65);

  const handleLaunchBuilder = () => {
    saveActiveBuilderContext({
      nicheLabel: isHe ? activeSpec.labelHe : activeSpec.labelEn,
      projectTitle: isHe ? activeSpec.labelHe : activeSpec.labelEn,
      projectSummary: isHe ? "פרויקט מאומת שנבנה בסטודיו ProofCraft" : "Verified product built in ProofCraft Studio",
      liveUrl: activeSpec.url,
    });
  };
  return (
    <section
      dir={dir}
      style={{
        position: "relative",
        overflow: "hidden",
        borderRadius: 28,
        padding: "clamp(22px, 4vw, 42px)",
        marginBottom: 28,
        background: "radial-gradient(120% 90% at 10% 0%, rgba(56, 189, 248, 0.16) 0%, rgba(15, 23, 42, 0.92) 48%, #07090d 100%)",
        border: "1px solid rgba(148, 163, 184, 0.22)",
        boxShadow: "0 30px 80px -20px rgba(0, 0, 0, 0.85), inset 0 1px 0 0 rgba(255, 255, 255, 0.14)",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, marginBottom: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "6px 14px", borderRadius: 999, background: "rgba(56, 189, 248, 0.14)", border: "1px solid rgba(56, 189, 248, 0.35)", color: "#7dd3fc", fontSize: 11.5, fontWeight: 800 }}>
            <Sparkles size={13} /> {t("PROOF-OF-EXECUTION STUDIO OS", "סביבת העבודה להנדסת AI ושותפים")}
          </span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "6px 14px", borderRadius: 999, background: "rgba(52, 211, 153, 0.12)", border: "1px solid rgba(52, 211, 153, 0.3)", color: "#6ee7b7", fontSize: 11.5, fontWeight: 700 }}>
            <ShieldCheck size={13} /> {t("100% Free Start · Zero Coding Needed", "התחלה בחינם · ללא צורך בידע קודם")}
          </span>
        </div>

        <div style={{ display: "inline-flex", padding: 4, borderRadius: 14, background: "rgba(2, 6, 23, 0.75)", border: "1px solid rgba(255, 255, 255, 0.1)" }}>
          <button
            type="button"
            onClick={() => setMode("builder")}
            style={{
              padding: "8px 16px", borderRadius: 10, border: "none", cursor: "pointer", fontSize: 12.5, fontWeight: 800, transition: "all 0.2s",
              background: mode === "builder" ? "linear-gradient(135deg, #0ea5e9, #2563eb)" : "transparent",
              color: mode === "builder" ? "#ffffff" : "#94a3b8",
            }}
          >
            <Cpu size={14} style={{ display: "inline", marginInlineEnd: 6, verticalAlign: "-2px" }} />
            {t("AI Product Studio", "סטודיו בניית מוצרי AI")}
          </button>
          <button
            type="button"
            onClick={() => setMode("affiliate")}
            style={{
              padding: "8px 16px", borderRadius: 10, border: "none", cursor: "pointer", fontSize: 12.5, fontWeight: 800, transition: "all 0.2s",
              background: mode === "affiliate" ? "linear-gradient(135deg, #10b981, #059669)" : "transparent",
              color: mode === "affiliate" ? "#ffffff" : "#94a3b8",
            }}
          >
            <TrendingUp size={14} style={{ display: "inline", marginInlineEnd: 6, verticalAlign: "-2px" }} />
            {t("Affiliate 360° Hub", "מרכז השותפים 360°")}
          </button>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 28, alignItems: "center" }}>
        <div>
          <h1 style={{ fontSize: "clamp(26px, 3.8vw, 42px)", fontWeight: 900, lineHeight: 1.18, marginBottom: 14, background: "linear-gradient(135deg, #ffffff 0%, #cbd5e1 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            {mode === "builder"
              ? t("Turn Ideas Into Verified AI Products & Live Portfolios.", "הפוך רעיונות למוצרי AI אמיתיים ולתיק עבודות מאומת.")
              : t("Launch Smart Affiliate Campaigns With Real-Time Analytics.", "הפעל קמפיינים חכמים לשותפים עם מעקב ביצועים בזמן אמת.")}
          </h1>
          <p style={{ fontSize: 15, color: "#cbd5e1", lineHeight: 1.7, marginBottom: 22 }}>
            {mode === "builder"
              ? t("Test it right here: type your name and select a product blueprint to preview your live verified builder credential before launching the studio.", "נסה זאת כאן עכשיו: הקלד את שמך ובחר תבנית מוצר כדי לראות בזמן אמת איך נראית תעודת ההסמכה המאומתת שלך לפני הכניסה לסטודיו.")
              : t("Test your reach right here: adjust the monthly traffic slider to see estimated partner earnings and ready-to-share promotional copy.", "בדוק את הפוטנציאל כאן עכשיו: הזז את מחוון החשיפה החודשית וראה מיד את צפי ההכנסות ואת המודעה המוכנה לשיתוף.")}
          </p>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            {mode === "builder" ? (
              <Link href="/workspace" onClick={handleLaunchBuilder} className="btn-primary" style={{ width: "auto", height: 46, padding: "0 22px", fontSize: 14, borderRadius: 14, boxShadow: "0 10px 25px -5px rgba(56, 189, 248, 0.45)" }}>
                {t("Launch AI Studio Free", "התחל לבנות בסטודיו (חינם)")} <ArrowIcon size={16} />
              </Link>
            ) : (
              <Link href="/affiliate" className="btn-primary" style={{ width: "auto", height: 46, padding: "0 22px", fontSize: 14, borderRadius: 14, background: "linear-gradient(135deg, #10b981, #059669)", boxShadow: "0 10px 25px -5px rgba(16, 185, 129, 0.45)" }}>
                {t("Open Affiliate Hub Free", "פתח את מרכז השותפים (חינם)")} <ArrowIcon size={16} />
              </Link>
            )}
            <Link href="/context-studio" className="btn-ghost" style={{ height: 46, padding: "0 18px", fontSize: 13.5, borderRadius: 14 }}>
              <Layers size={15} /> {t("Floating Context Studio", "סטודיו הקשר צף")}
            </Link>
          </div>
        </div>
        <div
          style={{
            padding: 22,
            borderRadius: 22,
            background: "linear-gradient(160deg, rgba(15, 23, 42, 0.95) 0%, rgba(2, 6, 23, 0.98) 100%)",
            border: mode === "builder" ? "1px solid rgba(56, 189, 248, 0.38)" : "1px solid rgba(52, 211, 153, 0.38)",
            boxShadow: "0 20px 50px -12px rgba(0, 0, 0, 0.7), inset 0 1px 0 rgba(255,255,255,0.1)",
          }}
        >
          {mode === "builder" ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 11, fontWeight: 800, color: "#38bdf8" }}>{t("LIVE CREDENTIAL PREVIEW", "תצוגה חיה · תעודת יוצר מאומתת")}</span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 11, color: "#34d399", fontWeight: 700 }}><CheckCircle2 size={13} /> {t("Verified Architecture", "אימות פעיל")}</span>
              </div>
              <input type="text" value={previewName} onChange={(e) => setPreviewName(e.target.value)} placeholder={t("Type your full name to preview...", "הקלד את שמך המלא לתצוגה חיה...")} className="input-dark" style={{ height: 40, fontSize: 13 }} />
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {DEMO_SPECIALTIES.map((sp, i) => (
                  <button key={sp.id} type="button" onClick={() => setSpecIdx(i)} style={{ padding: "6px 11px", borderRadius: 999, fontSize: 11.5, fontWeight: 700, cursor: "pointer", background: specIdx === i ? "rgba(56, 189, 248, 0.2)" : "rgba(255,255,255,0.04)", color: specIdx === i ? "#7dd3fc" : "#94a3b8", border: `1px solid ${specIdx === i ? "#38bdf8" : "rgba(255,255,255,0.08)"}` }}>
                    {isHe ? sp.labelHe : sp.labelEn}
                  </button>
                ))}
              </div>
              <div style={{ padding: 16, borderRadius: 16, background: "rgba(56, 189, 248, 0.06)", border: "1px solid rgba(56, 189, 248, 0.22)" }}>
                <div style={{ fontSize: 11, color: "#94a3b8", marginBottom: 4 }}>{t("CERTIFIED AI BUILDER · v1.0", "בונה מערכות AI מוסמך · v1.0")}</div>
                <div style={{ fontSize: 18, fontWeight: 900, color: "#f8fafc", marginBottom: 4 }}>{displayBuilder}</div>
                <div style={{ fontSize: 13, color: "#38bdf8", fontWeight: 700, marginBottom: 8 }}>{isHe ? activeSpec.labelHe : activeSpec.labelEn}</div>
                <div dir="ltr" style={{ fontSize: 11.5, color: "#6ee7b7", display: "flex", alignItems: "center", gap: 6 }}><ExternalLink size={12} /> {activeSpec.url}</div>
              </div>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 11, fontWeight: 800, color: "#34d399" }}>{t("LIVE CAMPAIGN SIMULATOR", "סימולטור קמפיין שותפים חי")}</span>
                <span style={{ fontSize: 11, color: "#fbbf24", fontWeight: 700 }}><Zap size={12} style={{ display: "inline", verticalAlign: "-2px" }} /> {t("5 Global & Local Networks", "5 רשתות שותפים")}</span>
              </div>
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, color: "#cbd5e1", marginBottom: 6 }}>
                  <span>{t("Monthly Audience / Clicks:", "חשיפה / הקלקות בחודש:")}</span>
                  <strong className="tabular-nums" style={{ color: "#34d399" }}>{monthlyClicks.toLocaleString()}</strong>
                </div>
                <input type="range" min={200} max={15000} step={200} value={monthlyClicks} onChange={(e) => setMonthlyClicks(Number(e.target.value))} style={{ width: "100%", accentColor: "#10b981", cursor: "pointer" }} />
              </div>
              <div style={{ padding: 16, borderRadius: 16, background: "rgba(16, 185, 129, 0.08)", border: "1px solid rgba(52, 211, 153, 0.25)" }}>
                <div style={{ fontSize: 11, color: "#94a3b8", marginBottom: 4 }}>{t("ESTIMATED MONTHLY COMMISSION", "פוטנציאל עמלות חודשי משוער")}</div>
                <div className="tabular-nums" style={{ fontSize: 26, fontWeight: 900, color: "#34d399", marginBottom: 4 }}>{isHe ? `₪${estEarningsIls.toLocaleString()} / חודש` : `$${estEarningsUsd.toLocaleString()} / mo`}</div>
                <div style={{ fontSize: 12, color: "#cbd5e1" }}>{t("Includes automatic disclosure & WhatsApp/Social post generator.", "כולל גילוי נאות אוטומטי ומחולל מודעות לוואטסאפ ולרשתות חברתיות.")}</div>
              </div>
            </div>
          )}
        </div>
      </div>
      <LiveSocialProofStrip />
    </section>
  );
}