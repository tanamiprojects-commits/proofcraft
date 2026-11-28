"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Sparkles, Info, Rocket, Compass, Database } from "lucide-react";
import { getTrack2Modules, getTrack2Presets, getTrack2ClosingKit } from "@/lib/track2-academy-data";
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

export default function Track2AcademyStudio({ userId, profile, setProfile, trackProjects, setTrackProjects, onNotify }: Props) {
  const { isHe, t } = useStudioLang();
  const [selectedPresetIdx, setSelectedPresetIdx] = useState(0);
  const [liveUrl, setLiveUrl] = useState(trackProjects["2"]?.url || "");
  const [showDeployGuide, setShowDeployGuide] = useState(false);

  const presetList = getTrack2Presets(isHe);
  const moduleList = getTrack2Modules(isHe);
  const closingKit = getTrack2ClosingKit(isHe);
  const preset = presetList[selectedPresetIdx] || presetList[0];
  const isDemoMode = isSampleOrDemoUrl(liveUrl);

  useEffect(() => {
    saveActiveBuilderContext({
      nicheLabel: preset.label,
      projectTitle: profile.projectTitle || preset.projectTitle,
      projectSummary: profile.headline || preset.projectSummary,
      liveUrl,
    });
  }, [preset, profile.projectTitle, profile.headline, liveUrl]);

  const presets = presetList.map((p) => ({
    label: p.label,
    headline: p.headline,
    projectTitle: p.projectTitle,
    projectSummary: p.projectSummary,
  }));

  const fillDemoUrl = () => {
    const demo = "https://tanami360.com";
    setLiveUrl(demo);
    onNotify(t("Sandbox SaaS demo link inserted! Replace with your own Vercel URL anytime for full verification.", "קישור תרגול (Sandbox) הוזן! תוכל להחליף אותו בכל רגע בקישור משלך לאימות מלא."));
  };
  return (
    <div>
      {/* Track 2 Cloud SaaS & RLS Guided Strip + Sandbox vs Verified Indicator */}
      <div className="card-surface" style={{ padding: "12px 14px", marginBottom: 12, border: "1px solid rgba(56, 189, 248, 0.34)", display: "flex", flexDirection: "column", gap: 10 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12.5, color: "#e2e8f0", flexWrap: "wrap" }}>
            <Database size={16} color="#38bdf8" />
            <span>
              <strong style={{ color: "#38bdf8" }}>{t("Track 2 Blueprint (3 Milestones):", "מפת הדרכים למסלול 2 (3 אבני דרך):")}</strong>{" "}
              {t("1) PostgreSQL Schema · 2) Row-Level Security (RLS) · 3) Live Cloud SaaS URL.", "1) סכמת PostgreSQL · 2) מדיניות אבטחת שורות (RLS) · 3) פריסת ענן חיה v2.0.")}
            </span>
            {liveUrl.trim() && (
              <span className="badge-pill" style={{ fontSize: 10.5, background: isDemoMode ? "rgba(251, 191, 36, 0.16)" : "rgba(56, 189, 248, 0.16)", color: isDemoMode ? "#fbbf24" : "#38bdf8" }}>
                {isDemoMode ? t("Sandbox Demo Link", "מצב תרגול (Demo)") : t("Verified Live Cloud SaaS ✓", "מערכת ענן חיה מאומתת ✓")}
              </span>
            )}
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button type="button" onClick={() => setShowDeployGuide((v) => !v)} className="btn-ghost" style={{ height: 32, fontSize: 11.5, color: "#38bdf8", borderColor: "rgba(56,189,248,0.35)" }}>
              <Rocket size={13} /> {t("Cloud Env & RLS Guide", "מדריך חיבור Supabase ו-Vercel")}
            </button>
            <button type="button" onClick={fillDemoUrl} className="btn-ghost" style={{ height: 32, fontSize: 11.5, color: "#fbbf24", borderColor: "rgba(251,191,36,0.35)" }}>
              <Sparkles size={13} /> {t("Try Sandbox Link", "קישור תרגול (Demo)")}
            </button>
            <Link href="/method" className="btn-ghost" style={{ height: 32, fontSize: 11.5, color: "#a5b4fc", borderColor: "rgba(129,140,248,0.38)" }}>
              <Compass size={13} /> {t("Open Prompts for This SaaS", "פרומפטים לפרויקט זה")}
            </Link>
          </div>
        </div>

        {showDeployGuide && (
          <div style={{ padding: 12, borderRadius: 10, background: "#0a0b0e", border: "1px solid rgba(56,189,248,0.28)", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 10, fontSize: 12, color: "#cbd5e1" }}>
            <div><strong style={{ color: "#38bdf8" }}>1. Supabase SQL & RLS:</strong> {t("Run CREATE TABLE with user_id UUID and enable Row-Level Security policies.", "הרץ טבלה עם עמודת user_id והפעל חוקי RLS להגנה על נתוני כל משתמש.")}</div>
            <div><strong style={{ color: "#34d399" }}>2. Vercel Env Vars:</strong> {t("Add NEXT_PUBLIC_SUPABASE_URL & ANON_KEY in Vercel settings (never in Git).", "הגדר מפתחות Supabase בהגדרות Vercel (לעולם לא בקוד ב-GitHub).")}</div>
            <div><strong style={{ color: "#fbbf24" }}>3. Verify v2.0 URL:</strong> {t("Paste your live production URL below to lock Project #2 in your Portfolio.", "הדבק כאן את כתובת הייצור החיה כדי לנעול את פרויקט #2 בתיק העבודות.")}</div>
          </div>
        )}
      </div>

      <SpaciousMilestoneCanvas
        userId={userId}
        trackNumber={2}
        trackLabel={isHe ? "בונה מערכות AI Full-Stack · v2.0" : "Full-Stack AI Builder · v2.0"}
        accentColor="#38bdf8"
        modules={moduleList}
        presets={presets}
        closingKit={closingKit}
        fullName={profile.fullName}
        onNameChange={(name) => setProfile((p) => ({ ...p, fullName: name }))}
        headline={profile.headline || preset.headline}
        primaryTools={profile.primaryTools}
        quickToolsList={["Supabase PostgreSQL", "Row Level Security (RLS)", "Supabase Auth", "CRUD Cloud Sync", "CSV Export"]}
        onToggleTool={(tl) => {
          const curr = profile.primaryTools || "";
          if (!curr.toLowerCase().includes(tl.toLowerCase())) {
            setProfile((p) => ({ ...p, primaryTools: curr ? `${curr}, ${tl}` : tl }));
          }
        }}
        selectedPresetIdx={selectedPresetIdx}
        onApplyPreset={(idx) => {
          setSelectedPresetIdx(idx);
          const ch = presetList[idx] || presetList;
          setProfile((p) => ({ ...p, headline: ch.headline, projectTitle: ch.projectTitle, projectProblemSolved: ch.projectSummary }));
          onNotify(t(`SaaS architecture preset applied: ${ch.label}`, `תבנית ארכיטקטורה הוחלה וסונכרנה לכספת הפרומפטים: ${ch.label}`));
        }}
        completedStepIds={profile.completedStepIds}
        liveUrlInput={liveUrl}
        onLiveUrlChange={setLiveUrl}
        urlPlaceholder="https://vercel.app"
        onCompleteModule={async (mod, quizChoice, onNext) => {
          if (quizChoice !== mod.correctQuizIdx) {
            return t("Please select the correct engineering scenario answer to verify this milestone.", "אנא בחר את התשובה הנכונה בשאלת ההבנה ההנדסית כדי לאמת אבן דרך זו.");
          }
          if (mod.stepNumber === 1 && !(profile.fullName || "").trim()) {
            return t("Please enter your full name before locking Milestone #1.", "אנא הזן את שמך המלא לפני נעילת אבן דרך #1.");
          }
          if (mod.stepNumber === 3) {
            const check = sanitizeExternalUrl(liveUrl);
            if (!check.valid) return check.error || t("Enter a valid live HTTPS URL for your v2.0 Cloud SaaS deployment.", "אנא הזן קישור HTTPS תקין למערכת הענן החיה v2.0.");
            const demoFlag = isSampleOrDemoUrl(check.cleanUrl);
            const summaryPrefix = demoFlag ? (isHe ? "[מצב תרגול] " : "[Sandbox Demo] ") : "";
            const nextProj = { ...trackProjects, "2": { title: preset.projectTitle, url: check.cleanUrl, summary: `${summaryPrefix}${preset.projectSummary}`, verifiedAt: new Date().toISOString() } };
            setTrackProjects(nextProj);
            const nextCompleted = Array.from(new Set([...profile.completedStepIds, mod.id, "step-6", "step-7"]));
            const nextProf = { ...profile, headline: preset.headline, projectTitle: preset.projectTitle, projectLiveUrl: check.cleanUrl, projectProblemSolved: preset.projectSummary, completedStepIds: nextCompleted };
            setProfile(nextProf);
            await syncProfileToCloud(userId, nextProf, { track_projects: nextProj });
            onNotify(demoFlag
              ? t("Sandbox SaaS demo locked! Replace with your own live URL anytime.", "פרויקט תרגול (Sandbox) ננעל! תוכל להחליף לקישור אמיתי משלך בכל עת.")
              : t("Project #2 (v2.0 Cloud SaaS) locked into your Verified Portfolio!", "פרויקט #2 (מערכת ענן v2.0) ננעל בהצלחה בתיק העבודות המאומת שלך!")
            );
            onNext();
            return null;
          }
          const nextCompleted = Array.from(new Set([...profile.completedStepIds, mod.id]));
          const nextProf = { ...profile, headline: profile.headline || preset.headline, completedStepIds: nextCompleted };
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