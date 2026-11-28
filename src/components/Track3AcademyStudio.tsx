"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Sparkles, Rocket, Compass, Webhook } from "lucide-react";
import { TRACK3_MODULES, TRACK3_PRESETS, TRACK3_CLOSING_KIT } from "@/lib/track3-academy-data";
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

export default function Track3AcademyStudio({ userId, profile, setProfile, trackProjects, setTrackProjects, onNotify }: Props) {
  const { isHe, t } = useStudioLang();
  const [selectedPresetIdx, setSelectedPresetIdx] = useState(0);
  const [liveUrl, setLiveUrl] = useState(trackProjects["3"]?.url || "");
  const preset = TRACK3_PRESETS[selectedPresetIdx] || TRACK3_PRESETS;
  const isDemoMode = isSampleOrDemoUrl(liveUrl);

  useEffect(() => {
    saveActiveBuilderContext({
      nicheLabel: preset.label,
      projectTitle: profile.projectTitle || preset.projectTitle,
      projectSummary: profile.headline || preset.projectSummary,
      liveUrl,
    });
  }, [preset, profile.projectTitle, profile.headline, liveUrl]);

  const presets = TRACK3_PRESETS.map((p) => ({
    label: p.label,
    headline: p.headline,
    projectTitle: p.projectTitle,
    projectSummary: p.projectSummary,
  }));

  return (
    <div>
      <div className="card-surface" style={{ padding: "12px 14px", marginBottom: 12, border: "1px solid rgba(129, 140, 248, 0.34)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12.5, color: "#e2e8f0", flexWrap: "wrap" }}>
          <Webhook size={16} color="#818cf8" />
          <span>
            <strong style={{ color: "#a5b4fc" }}>{t("Track 3 Blueprint:", "מפת דרכים למסלול 3 (Webhooks ו-API):")}</strong>{" "}
            {t("1) HMAC Signature · 2) Idempotent Fulfillment · 3) Live Production API v3.0.", "1) אימות חתימת HMAC · 2) מניעת כפילויות (Idempotency) · 3) פריסת שרת חיה v3.0.")}
          </span>
          {liveUrl.trim() && (
            <span className="badge-pill" style={{ fontSize: 10.5, background: isDemoMode ? "rgba(251, 191, 36, 0.16)" : "rgba(129, 140, 248, 0.16)", color: isDemoMode ? "#fbbf24" : "#a5b4fc" }}>
              {isDemoMode ? t("Sandbox Demo Link", "מצב תרגול (Demo)") : t("Verified Live System v3.0 ✓", "מערכת שרת חיה מאומתת ✓")}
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
        trackNumber={3}
        trackLabel={isHe ? "אדריכל מערכות ו-Webhooks · v3.0" : "Systems & Webhooks Architect · v3.0"}
        accentColor="#818cf8"
        modules={TRACK3_MODULES}
        presets={presets}
        closingKit={TRACK3_CLOSING_KIT}
        fullName={profile.fullName}
        onNameChange={(name) => setProfile((p) => ({ ...p, fullName: name }))}
        headline={profile.headline || preset.headline}
        primaryTools={profile.primaryTools}
        quickToolsList={["HMAC-SHA256 Webhooks", "Server Route Handlers", "Stripe / Billing APIs", "Idempotency Keys", "Edge Rate Limiting"]}
        onToggleTool={(tl) => {
          const curr = profile.primaryTools || "";
          if (!curr.toLowerCase().includes(tl.toLowerCase())) {
            setProfile((p) => ({ ...p, primaryTools: curr ? `${curr}, ${tl}` : tl }));
          }
        }}
        selectedPresetIdx={selectedPresetIdx}
        onApplyPreset={(idx) => {
          setSelectedPresetIdx(idx);
          const ch = TRACK3_PRESETS[idx];
          setProfile((p) => ({ ...p, headline: ch.headline, projectTitle: ch.projectTitle, projectProblemSolved: ch.projectSummary }));
          onNotify(t(`Selected ${ch.label} automation preset!`, `תבנית אוטומציה נבחרה וסונכרנה: ${ch.label}`));
        }}
        completedStepIds={profile.completedStepIds}
        liveUrlInput={liveUrl}
        onLiveUrlChange={setLiveUrl}
        urlPlaceholder="https://vercel.app"
        onCompleteModule={async (mod, quizChoice, onNext) => {
          if (quizChoice !== mod.correctQuizIdx) return t("Please select the correct engineering scenario answer to verify this milestone.", "אנא בחר את התשובה הנכונה בשאלת ההבנה ההנדסית כדי לאמת אבן דרך זו.");
          if (mod.stepNumber === 3) {
            const check = sanitizeExternalUrl(liveUrl);
            if (!check.valid) return check.error || t("Enter a valid live HTTPS URL for your v3.0 Automation & Billing system.", "אנא הזן קישור HTTPS תקין למערכת החיה v3.0.");
            const nextProj = { ...trackProjects, "3": { title: preset.projectTitle, url: check.cleanUrl, summary: preset.projectSummary, verifiedAt: new Date().toISOString() } };
            setTrackProjects(nextProj);
            const nextCompleted = Array.from(new Set([...profile.completedStepIds, mod.id, "step-8"]));
            const nextProf = { ...profile, headline: preset.headline, projectTitle: preset.projectTitle, projectLiveUrl: check.cleanUrl, projectProblemSolved: preset.projectSummary, completedStepIds: nextCompleted };
            setProfile(nextProf);
            await syncProfileToCloud(userId, nextProf, { track_projects: nextProj });
            onNotify(t("Project #3 (v3.0 Verified Webhooks & APIs) locked into your Verified Portfolio!", "פרויקט #3 (מערכת Webhooks ו-API v3.0) ננעל בתיק העבודות המאומת שלך!"));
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