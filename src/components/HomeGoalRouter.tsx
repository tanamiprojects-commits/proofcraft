"use client";

import React from "react";
import { Compass, Link2, Rocket, ShieldCheck, ArrowLeft, ArrowRight } from "lucide-react";
import { useStudioLang } from "@/lib/i18n-engine";

export default function HomeGoalRouter({
  onSelectPath,
}: {
  onSelectPath: (mode: "affiliate_only" | "builder_only", href: string) => void;
}) {
  const { isHe, t } = useStudioLang();
  const ArrowIcon = isHe ? ArrowLeft : ArrowRight;

  const goals = [
    {
      id: "affiliate",
      badge: t("FASTEST START · 0 ₪", "התחלה מהירה · 0 ₪"),
      title: t("Monetize Smart Links & Storefront", "להרוויח מקישורים חכמים וחנות דילים"),
      desc: t("Launch a public deal storefront and generate tracked links in 60 seconds.", "הקמת חנות דילים ציבורית ויצירת קישורים חכמים להפצה ב-60 שניות."),
      color: "#34d399",
      icon: Link2,
      action: () => onSelectPath("affiliate_only", "/affiliate"),
    },
    {
      id: "builder",
      badge: t("TRACK v1.0 · FREE", "מסלול v1.0 · חינם"),
      title: t("Build AI Product & Verified Portfolio", "לבנות מוצר AI ותיק עבודות מאומת"),
      desc: t("Step-by-step guided workspace with live URL verification.", "סביבת עבודה מודרכת צעד-אחר-צעד עם אימות קישור חי ותעודה."),
      color: "#38bdf8",
      icon: Rocket,
      action: () => onSelectPath("builder_only", "/workspace"),
    },
    {
      id: "tools",
      badge: t("INSTANT UTILITY", "כלי עזר מיידי"),
      title: t("AI Context Studio & Encrypted Vault", "אריזת הקשר ל-AI וכספת סודות מוצפנת"),
      desc: t("Format terminal outputs for AI chats and encrypt API keys locally.", "ארגון פלטים לצ'אט חכם ושמירת סיסמאות ומפתחות בהצפנת דפדפן."),
      color: "#a5b4fc",
      icon: ShieldCheck,
      action: () => onSelectPath("builder_only", "/context-studio"),
    },
  ];

  return (
    <section className="card-surface" style={{ padding: 18, marginBottom: 22, borderRadius: 20, border: "1px solid rgba(56,189,248,0.28)", background: "rgba(10,13,20,0.92)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
        <Compass size={16} color="#38bdf8" />
        <span style={{ fontSize: 13, fontWeight: 900, color: "#f8fafc" }}>
          {t("15-Second Quick Start — Choose Your Goal Today:", "נתב התחלה מהירה ב-15 שניות — בחר את המטרה שלך עכשיו:")}
        </span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 10 }}>
        {goals.map((g) => {
          const Icon = g.icon;
          return (
            <button
              key={g.id}
              type="button"
              onClick={g.action}
              style={{
                padding: 14, borderRadius: 14, textAlign: isHe ? "right" : "left", cursor: "pointer",
                background: "rgba(15,23,42,0.8)", border: "1px solid rgba(255,255,255,0.09)",
                display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 8,
              }}
            >
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                  <span style={{ fontSize: 10, fontWeight: 900, color: g.color }}>{g.badge}</span>
                  <Icon size={15} color={g.color} />
                </div>
                <div style={{ fontSize: 14, fontWeight: 800, color: "#f8fafc", marginBottom: 4 }}>{g.title}</div>
                <div style={{ fontSize: 12, color: "#94a3b8", lineHeight: 1.45 }}>{g.desc}</div>
              </div>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 11.5, fontWeight: 800, color: g.color }}>
                {t("Start Now", "התחל עכשיו")} <ArrowIcon size={13} />
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}