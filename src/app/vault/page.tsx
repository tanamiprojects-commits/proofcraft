"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ShieldCheck, Lock, ArrowRight, ArrowLeft, HelpCircle, Terminal, KeyRound } from "lucide-react";
import { useStudioLang } from "@/lib/i18n-engine";
import ZeroKnowledgeVaultOS from "@/components/ZeroKnowledgeVaultOS";

export default function StandaloneVaultPage() {
  const { isHe, dir, t } = useStudioLang();
  const ArrowBack = isHe ? ArrowRight : ArrowLeft;
  const [guideOpen, setGuideOpen] = useState(false);

  return (
    <div dir={dir} style={{ maxWidth: 1060, margin: "0 auto", padding: "16px 12px 48px", textAlign: isHe ? "right" : "left", background: "#0b0f17", minHeight: "100vh", color: "#f8fafc" }}>
      <div
        style={{
          padding: "clamp(18px, 3vw, 26px)",
          marginBottom: 18,
          borderRadius: 22,
          background: "radial-gradient(120% 90% at 10% 0%, rgba(81, 207, 102, 0.14) 0%, rgba(19, 26, 38, 0.96) 52%, #0b0f17 100%)",
          border: "1px solid rgba(81, 207, 102, 0.28)",
          boxShadow: "0 24px 64px -20px rgba(0, 0, 0, 0.85)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 14,
        }}
      >
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "4px 10px", borderRadius: 999, background: "rgba(81,207,102,0.16)", border: "1px solid rgba(81,207,102,0.35)", color: "#51cf66", fontSize: 11, fontWeight: 800 }}>
              <ShieldCheck size={13} /> AES-GCM 256-BIT ZERO-KNOWLEDGE
            </span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "4px 10px", borderRadius: 999, background: "rgba(36,129,204,0.16)", border: "1px solid rgba(36,129,204,0.35)", color: "#60a5fa", fontSize: 11, fontWeight: 700 }}>
              <Lock size={12} /> {t("Auto-Lock Guard: 5 Min", "נעילה אוטומטית: 5 דקות")}
            </span>
          </div>
          <h1 style={{ fontSize: 21, fontWeight: 900, color: "#f8fafc", margin: "0 0 6px" }}>
            {t("Encrypted Local-First Secret & Key Vault", "כספת סודות ומפתחות מוצפנת בדפדפן (Zero-Knowledge Vault)")}
          </h1>
          <p style={{ fontSize: 13, color: "#94a3b8", margin: 0, maxWidth: 680, lineHeight: 1.5 }}>
            {t("All encryption runs 100% locally in your browser. Zero plaintext secrets ever leave your device.", "כל ההצפנה מתבצעת 100% מקומית בדפדפן שלך. אף מפתח API או סיסמה חשופה אינם נשלחים לשרת לעולם.")}
          </p>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <button type="button" onClick={() => setGuideOpen(!guideOpen)} style={{ height: 36, padding: "0 12px", borderRadius: 10, background: "rgba(151,117,250,0.14)", border: "1px solid rgba(151,117,250,0.38)", color: "#c4b5fd", fontSize: 12, fontWeight: 700, display: "inline-flex", alignItems: "center", gap: 6, cursor: "pointer" }}>
            <HelpCircle size={14} /> {t(guideOpen ? "Hide Guide" : "How Vault Works", guideOpen ? "סגור הסבר" : "איך הכספת מגנה עליך?")}
          </button>
          <Link href="/context-studio" style={{ height: 36, padding: "0 12px", borderRadius: 10, background: "rgba(36,129,204,0.14)", border: "1px solid rgba(36,129,204,0.38)", color: "#60a5fa", fontSize: 12, fontWeight: 700, display: "inline-flex", alignItems: "center", gap: 6, textDecoration: "none" }}>
            <Terminal size={14} /> {t("Context Studio", "סטודיו הקשר")}
          </Link>
          <Link href="/workspace" style={{ height: 36, padding: "0 12px", borderRadius: 10, background: "#131a26", border: "1px solid rgba(255,255,255,0.14)", color: "#e2e8f0", fontSize: 12, fontWeight: 700, display: "inline-flex", alignItems: "center", gap: 6, textDecoration: "none" }}>
            <ArrowBack size={14} /> {t("Back to Studio", "חזרה לסביבת העבודה")}
          </Link>
        </div>
      </div>

      {guideOpen && (
        <div style={{ padding: 16, marginBottom: 18, borderRadius: 16, background: "#131a26", border: "1px solid rgba(81,207,102,0.3)", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
          <div style={{ padding: 14, borderRadius: 12, background: "#0b0f17" }}>
            <div style={{ fontSize: 13, fontWeight: 900, color: "#51cf66", marginBottom: 4, display: "flex", alignItems: "center", gap: 6 }}><KeyRound size={14} /> {t("1. Master Key or PIN", "1. מפתח ראשי או קוד PIN")}</div>
            <p style={{ fontSize: 12, color: "#cbd5e1", margin: 0, lineHeight: 1.5 }}>{t("Create or unlock your vault locally. Even platform admins cannot read your keys.", "צור או פתח את הכספת מקומית. אפילו מנהלי המערכת אינם יכולים לקרוא את המפתחות שלך.")}</p>
          </div>
          <div style={{ padding: 14, borderRadius: 12, background: "#0b0f17" }}>
            <div style={{ fontSize: 13, fontWeight: 900, color: "#2481cc", marginBottom: 4 }}>{t("2. Organize Sub-Vaults", "2. תתי-כספות לכל פרויקט")}</div>
            <p style={{ fontSize: 12, color: "#cbd5e1", margin: 0, lineHeight: 1.5 }}>{t("Separate API keys for Supabase, Stripe, Vercel, and affiliate networks cleanly.", "הפרד מפתחות API עבור Supabase, Stripe, Vercel ורשתות שותפים בצורה מסודרת.")}</p>
          </div>
          <div style={{ padding: 14, borderRadius: 12, background: "#0b0f17" }}>
            <div style={{ fontSize: 13, fontWeight: 900, color: "#fcc419", marginBottom: 4 }}>{t("3. Safe Context Handoff", "3. עבודה בטוחה מול צ׳אט AI")}</div>
            <p style={{ fontSize: 12, color: "#cbd5e1", margin: 0, lineHeight: 1.5 }}>{t("Keep secrets here while Context Studio automatically masks them in logs.", "שמור כאן מפתחות רגישים בזמן ש-Context Studio מסתיר אותם אוטומטית מפלטי הטרמינל.")}</p>
          </div>
        </div>
      )}

      <ZeroKnowledgeVaultOS standalone />
    </div>
  );
}