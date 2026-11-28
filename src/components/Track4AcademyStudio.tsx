"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Sparkles, Compass, ShieldAlert } from "lucide-react";
import { TRACK4_MODULES, TRACK4_PRESETS, TRACK4_CLOSING_KIT } from "@/lib/track4-academy-data";
import { BuilderProfile } from "@/lib/proofcraft-store";
import { TrackProjectEntry, syncProfileToCloud } from "@/lib/cloud-store";
import { sanitizeExternalUrl } from "@/lib/security-utils";
import { useStudioLang } from "@/lib/i18n-engine";
import { isSampleOrDemoUrl, saveActiveBuilderContext } from "@/lib/builder-context-bridge";
import SpaciousMilestoneCanvas from "./SpaciousMilestoneCanvas";

interface Props {
  userId: string | null;
  profile: BuilderProfile;
  setProfile: React.Dispatch<React.SetStateAction<BuilderProfile>>;
  trackProjects: Record<string, TrackProjectEntry>;
  setTrackProjects: React.Dispatch<React.SetStateAction<Record<string, TrackProjectEntry>>>;
  onNotify: (msg: string) => void;
}

export default function Track4AcademyStudio({ userId, profile, setProfile, trackProjects, setTrackProjects, onNotify }: Props) {
  const { isHe, t } = useStudioLang();
  const [selectedPresetIdx, setSelectedPresetIdx] = useState(0);
  const [liveUrl, setLiveUrl] = useState(trackProjects["4"]?.url || "");
  const preset = TRACK4_PRESETS[selectedPresetIdx] || TRACK4_PRESETS[0];
  const isDemoMode = isSampleOrDemoUrl(liveUrl);

  useEffect(() => {
    saveActiveBuilderContext({
      nicheLabel: preset.label,
      projectTitle: profile.projectTitle || preset.projectTitle,
      projectSummary: profile.headline || preset.projectSummary,
      liveUrl,
    });
  }, [preset, profile.projectTitle, profile.headline, liveUrl]);

  const presets = TRACK4_PRESETS.map((p) => ({
    label: p.label,
    headline: p.headline,
    projectTitle: p.projectTitle,
    projectSummary: p.projectSummary,
  }));

  return (
    <div>
      <div className="card-surface" style={{ padding: "12px 14px", marginBottom: 12, border: "1px solid rgba(251, 191, 36, 0.36)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12.5, color: "#e2e8f0", flexWrap: "wrap" }}>
          <ShieldAlert size={16} color="#fbbf24" />
          <span>
            <strong style={{ color: "#fbbf24" }}>{t("Track 4 Flagship Blueprint (v4.0):", "מפת הדרכים להסמכת הדגל (v4.0):")}</strong>{" "}
            {t("1) Multi-Tenant RBAC · 2) Tenant-Scoped AI Copilot · 3) Complete 4/4 Portfolio Release.", "1) הרשאות RBAC ויומני בקרה · 2) עוזר AI מבודד לארגון · 3) השקת תיק עבודות 4/4 מלא.")}
          </span>
          {liveUrl.trim() && (
            <span className="badge-pill" style={{ fontSize: 10.5, background: isDemoMode ? "rgba(251, 191, 36, 0.16)" : "rgba(52, 211, 153, 0.16)", color: isDemoMode ? "#fbbf24" : "#34d399" }}>
              {isDemoMode ? t("Sandbox Demo Link", "מצב תרגול (Demo)") : t("Verified Flagship v4.0 ✓", "מערכת דגל מאומתת v4.0 ✓")}
            </span>
          )}
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button type="button" onClick={() => { setLiveUrl("https://tanami360.com"); onNotify(t("Sandbox link inserted!", "קישור תרגול הוזן!")); }} className="btn-ghost" style={{ height: 32, fontSize: 11.5, color: "#fbbf24", borderColor: "rgba(251,191,36,0.35)" }}>
            <Sparkles size={13} /> {t("Try Sandbox Link", "קישור תרגול (Demo)")}
          </button>
          <Link href="/method" className="btn-ghost" style={{ height: 32, fontSize: 11.5, color: "#a5b4fc", borderColor: "rgba(129,140,248,0.38)" }}>
            <Compass size={13} /> {t("Open Prompts", "פרומפטים למסלול זה")}
          </Link>
        </div>
      </div>

      <SpaciousMilestoneCanvas
        userId={userId}
        trackNumber={4}
        trackLabel={isHe ? "אדריכל מערכות AI בכיר · v4.0" : "Senior AI Systems Architect · v4.0"}
        accentColor="#fbbf24"
        modules={TRACK4_MODULES}
        presets={presets}
        closingKit={TRACK4_CLOSING_KIT}
        fullName={profile.fullName}
        onNameChange={(name) => setProfile((p) => ({ ...p, fullName: name }))}
        headline={profile.headline || preset.headline}
        primaryTools={profile.primaryTools}
        quickToolsList={["Multi-Tenant RBAC", "Enterprise AI Copilot", "Immutable Audit Logs", "OWASP Hardening", "4/4 Portfolio Credential"]}
        onToggleTool={(tl) => {
          const curr = profile.primaryTools || "";
          if (!curr.toLowerCase().includes(tl.toLowerCase())) {
            setProfile((p) => ({ ...p, primaryTools: curr ? `${curr}, ${tl}` : tl }));
          }
        }}
        selectedPresetIdx={selectedPresetIdx}
        onApplyPreset={(idx) => {
          setSelectedPresetIdx(idx);
          const ch = TRACK4_PRESETS[idx];
          setProfile((p) => ({ ...p, headline: ch.headline, projectTitle: ch.projectTitle, projectProblemSolved: ch.projectSummary }));
          onNotify(t(`Selected ${ch.label} Flagship Enterprise preset!`, `תבנית הדגל נבחרה וסונכרנה: ${ch.label}`));
        }}
        completedStepIds={profile.completedStepIds}
        liveUrlInput={liveUrl}
        onLiveUrlChange={setLiveUrl}
        urlPlaceholder="https://vercel.app"
        onCompleteModule={async (mod, quizChoice, onNext) => {
          if (quizChoice !== mod.correctQuizIdx) return t("Please select the correct engineering scenario answer to verify this milestone.", "אנא בחר את התשובה הנכונה בשאלת ההבנה ההנדסית כדי לאמת אבן דרך זו.");
          if (mod.stepNumber === 3) {
            const check = sanitizeExternalUrl(liveUrl);
            if (!check.valid) return check.error || t("Enter a valid live HTTPS URL for your v4.0 Enterprise AI Platform.", "אנא הזן קישור HTTPS תקין למערכת הדגל החיה v4.0.");
            const nextProj = { ...trackProjects, "4": { title: preset.projectTitle, url: check.cleanUrl, summary: preset.projectSummary, verifiedAt: new Date().toISOString() } };
            setTrackProjects(nextProj);
            const nextCompleted = Array.from(new Set([...profile.completedStepIds, mod.id, "step-9", "step-10"]));
            const nextProf = { ...profile, headline: preset.headline, projectTitle: preset.projectTitle, projectLiveUrl: check.cleanUrl, projectProblemSolved: preset.projectSummary, completedStepIds: nextCompleted };
            setProfile(nextProf);
            await syncProfileToCloud(userId, nextProf, { track_projects: nextProj });
            onNotify(t("Flagship Project #4 (v4.0 Enterprise AI Architect) locked — 4/4 Portfolio Complete!", "פרויקט הדגל #4 (אדריכל מערכות AI בכיר v4.0) ננעל — תיק עבודות 4/4 הושלם!"));
            onNext();
            return null;
          }
          const nextCompleted = Array.from(new Set([...profile.completedStepIds, mod.id]));
          const nextProf = { ...profile, headline: preset.headline, completedStepIds: nextCompleted };
          setProfile(nextProf);
          await syncProfileToCloud(userId, nextProf);
          onNotify(t(`${mod.badgeUnlocked} badge added to your profile!`, `התג "${mod.badgeUnlocked}" נוסף לפרופיל שלך!`));
          onNext();
          return null;
        }}
        onNotify={onNotify}
      />
    </div>
  );
}