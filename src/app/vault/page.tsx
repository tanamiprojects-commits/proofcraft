"use client";

import React from "react";
import Link from "next/link";
import { ShieldCheck, Lock, ArrowRight, ArrowLeft } from "lucide-react";
import { useStudioLang } from "@/lib/i18n-engine";
import ZeroKnowledgeVaultOS from "@/components/ZeroKnowledgeVaultOS";

export default function StandaloneVaultPage() {
  const { isHe, dir, t } = useStudioLang();
  const ArrowBack = isHe ? ArrowRight : ArrowLeft;

  return (
    <div dir={dir} style={{ maxWidth: 1060, margin: "0 auto", padding: "12px 0 40px", textAlign: isHe ? "right" : "left" }}>
      <div
        style={{
          padding: "clamp(18px, 3vw, 24px)",
          marginBottom: 16,
          borderRadius: 22,
          background: "radial-gradient(120% 90% at 10% 0%, rgba(52, 211, 153, 0.14) 0%, rgba(15, 23, 42, 0.92) 50%, #07090d 100%)",
          border: "1px solid rgba(148, 163, 184, 0.22)",
          boxShadow: "0 24px 64px -20px rgba(0, 0, 0, 0.85), inset 0 1px 0 0 rgba(255, 255, 255, 0.14)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 6 }}>
            <span className="badge-pill" style={{ background: "rgba(52,211,153,0.16)", color: "#34d399", fontSize: 11, fontWeight: 800 }}>
              <ShieldCheck size={13} /> AES-GCM 256-BIT ZERO-KNOWLEDGE
            </span>
            <span className="badge-pill" style={{ background: "rgba(56,189,248,0.14)", color: "#38bdf8", fontSize: 11, fontWeight: 700 }}>
              <Lock size={12} /> {t("Auto-Lock Guard: 5 Min", "נעילה אוטומטית: 5 דקות")}
            </span>
          </div>
          <h1 style={{ fontSize: 20, fontWeight: 900, color: "#f8fafc", marginBottom: 4 }}>
            {t("Encrypted Local-First Secret & Key Vault", "כספת סודות ומפתחות מוצפנת בדפדפן")}
          </h1>
          <p style={{ fontSize: 12.5, color: "#94a3b8" }}>
            {t("All encryption runs 100% locally in your browser. Zero plaintext secrets ever leave your device.", "כל ההצפנה מתבצעת 100% מקומית בדפדפן שלך. אף מפתח או סיסמה חשופה אינם נשלחים לשרת.")}
          </p>
        </div>
        <Link href="/workspace" className="btn-ghost" style={{ height: 36, fontSize: 12 }}>
          <ArrowBack size={14} /> {t("Back to Studio", "חזרה לסטודיו")}
        </Link>
      </div>

      <ZeroKnowledgeVaultOS standalone />
    </div>
  );
}