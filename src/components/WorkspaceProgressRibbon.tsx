"use client";

import React from "react";
import { CheckCircle2, Circle, Award, Sparkles } from "lucide-react";
import { TrackProjectEntry } from "@/lib/cloud-store";
import { useStudioLang } from "@/lib/i18n-engine";

interface WorkspaceProgressRibbonProps {
  trackProjects: Record<string, TrackProjectEntry>;
  selectedTrack: number;
  onSelectTrack: (trackId: number) => void;
}

const TRACK_META = [
  { id: 1, tag: "v1.0", titleHe: "השקה חינם", titleEn: "Free Launch" },
  { id: 2, tag: "v2.0", titleHe: "SaaS & RLS", titleEn: "SaaS & RLS" },
  { id: 3, tag: "v3.0", titleHe: "Webhooks & API", titleEn: "Webhooks & API" },
  { id: 4, tag: "v4.0", titleHe: "AI Architect", titleEn: "AI Architect" },
];
export default function WorkspaceProgressRibbon({
  trackProjects,
  selectedTrack,
  onSelectTrack,
}: WorkspaceProgressRibbonProps) {
  const { isHe, dir, t } = useStudioLang();

  const completedMap = TRACK_META.map((tr) => {
    const entry = trackProjects?.[String(tr.id)] || trackProjects?.[`track_${tr.id}`];
    const hasTitle = Boolean(entry && typeof entry === "object" && "projectTitle" in entry && String((entry as { projectTitle?: string }).projectTitle || "").trim().length > 1);
    const hasUrl = Boolean(entry && typeof entry === "object" && "liveUrl" in entry && String((entry as { liveUrl?: string }).liveUrl || "").trim().length > 4);
    const isCompleted = Boolean(hasTitle || hasUrl);
    return { ...tr, isCompleted };
  });

  const completedCount = completedMap.filter((x) => x.isCompleted).length;
  const pct = Math.round((completedCount / 4) * 100);

  return (
    <div
      dir={dir}
      style={{
        marginBottom: 18,
        padding: "14px 16px",
        borderRadius: 18,
        background: "linear-gradient(135deg, rgba(15,23,42,0.88), rgba(30,41,59,0.75))",
        border: "1px solid rgba(56, 189, 248, 0.25)",
        boxShadow: "0 10px 30px rgba(2, 6, 23, 0.35)",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, marginBottom: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Award size={18} style={{ color: completedCount === 4 ? "#fbbf24" : "#38bdf8" }} />
          <strong style={{ fontSize: 13.5, color: "#f8fafc" }}>
            {t("Cross-Track Builder Mastery", "מד התקדמות חוצה-מסלולים")}
          </strong>
          <span style={{ fontSize: 11.5, fontWeight: 800, padding: "2px 9px", borderRadius: 999, background: completedCount === 4 ? "rgba(251,191,36,0.18)" : "rgba(56,189,248,0.16)", color: completedCount === 4 ? "#fbbf24" : "#38bdf8" }}>
            {completedCount}/4 ({pct}%)
          </span>
        </div>
        <span style={{ fontSize: 12, color: "#94a3b8", display: "inline-flex", alignItems: "center", gap: 5 }}>
          <Sparkles size={13} style={{ color: "#34d399" }} />
          {completedCount === 4
            ? t("All 4 production tiers unlocked & documented!", "כל 4 רמות הייצור הושלמו ותועדו בהצלחה!")
            : t("Select any tier below to build & verify your deployment", "בחר כל רמה למעבר מהיר והשלמת תיק העבודות")}
        </span>
      </div>

      <div style={{ width: "100%", height: 7, borderRadius: 999, background: "rgba(15,23,42,0.9)", overflow: "hidden", marginBottom: 12 }}>
        <div
          style={{
            width: `${Math.max(6, pct)}%`,
            height: "100%",
            borderRadius: 999,
            background: completedCount === 4 ? "linear-gradient(90deg, #10b981, #fbbf24)" : "linear-gradient(90deg, #0ea5e9, #34d399)",
            transition: "width 0.35s ease",
          }}
        />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 8 }}>
        {completedMap.map((item) => {
          const active = selectedTrack === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTrack(item.id)}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 8,
                padding: "9px 12px",
                borderRadius: 12,
                cursor: "pointer",
                textAlign: isHe ? "right" : "left",
                background: active ? "rgba(56, 189, 248, 0.16)" : "rgba(15, 23, 42, 0.55)",
                border: active ? "1px solid rgba(56, 189, 248, 0.55)" : "1px solid rgba(148, 163, 184, 0.16)",
                color: "#f8fafc",
              }}
            >
              <div>
                <div style={{ fontSize: 10.5, fontWeight: 800, color: item.isCompleted ? "#34d399" : "#94a3b8" }}>{item.tag}</div>
                <div style={{ fontSize: 12.5, fontWeight: 700 }}>{isHe ? item.titleHe : item.titleEn}</div>
              </div>
              {item.isCompleted ? (
                <CheckCircle2 size={16} style={{ color: "#34d399", flexShrink: 0 }} />
              ) : (
                <Circle size={16} style={{ color: "#64748b", flexShrink: 0 }} />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}