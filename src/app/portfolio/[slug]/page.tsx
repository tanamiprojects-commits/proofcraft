"use client";
import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Award, ExternalLink, Lock, ShieldCheck, Layers } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { getActiveUserProfile, TrackProjectEntry } from "@/lib/cloud-store";
import { BuilderProfile, DEFAULT_PROFILE } from "@/lib/proofcraft-store";
import { getStrategicTrackGuides } from "@/lib/plg-career-strategy";
import { useStudioLang } from "@/lib/i18n-engine";
import StudioVisualArtwork from "@/components/StudioVisualArtwork";
import VerifiedProofsPanel from "@/components/VerifiedProofsPanel";
import PortfolioLiveFeedbackWall from "@/components/feed/PortfolioLiveFeedbackWall";
import ViralShareBar from "@/components/ViralShareBar";
import VerifiedCredentialCard from "@/components/VerifiedCredentialCard";

export default function LivePortfolioPage() {
  const params = useParams();
  const rawSlug = typeof params?.slug === "string" ? params.slug : Array.isArray(params?.slug) ? params.slug[0] : "live";
  const { lang, isHe, dir, t } = useStudioLang();

  const [targetUserId, setTargetUserId] = useState<string | null>(null);
  const [isOwner, setIsOwner] = useState<boolean>(false);
  const [profile, setProfile] = useState<BuilderProfile>(DEFAULT_PROFILE);
  const [trackProjects, setTrackProjects] = useState<Record<string, TrackProjectEntry>>({});
  const [purchasedLevel, setPurchasedLevel] = useState<number>(1);

  const loadPortfolio = useCallback(async () => {
    const activeRes = await getActiveUserProfile();
    const isSelfRoute = !rawSlug || rawSlug === "live" || (activeRes.userId && activeRes.userId === rawSlug);

    if (isSelfRoute) {
      setTargetUserId(activeRes.userId);
      setIsOwner(Boolean(activeRes.userId));
      setProfile(activeRes.profile);
      setTrackProjects(activeRes.trackProjects || {});
      setPurchasedLevel(activeRes.purchasedTrackLevel || 1);
      return;
    }

    setTargetUserId(rawSlug);
    setIsOwner(false);
    const { data: pubProf } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", rawSlug)
      .maybeSingle();

    if (pubProf) {
      setPurchasedLevel(Number(pubProf.purchased_track_level || 1));
      setTrackProjects((pubProf.track_projects as Record<string, TrackProjectEntry>) || {});
      setProfile({
        ...DEFAULT_PROFILE,
        fullName: pubProf.full_name || "Verified AI Builder",
        headline: pubProf.headline || "",
        primaryTools: pubProf.primary_tools || "Next.js, TypeScript, Supabase, Vercel",
        adminVerified: Boolean(pubProf.admin_verified),
      });
    }
  }, [rawSlug]);

  useEffect(() => {
    loadPortfolio();
    const onSync = () => loadPortfolio();
    window.addEventListener("proofcraft:sync-now", onSync);
    return () => window.removeEventListener("proofcraft:sync-now", onSync);
  }, [loadPortfolio]);

  const builtCount = ["1", "2", "3", "4"].filter((k) => Boolean(trackProjects[k]?.url)).length;
  const toolsList = (profile.primaryTools || "Next.js, TypeScript, Supabase, Vercel").split(",").map((s) => s.trim()).filter(Boolean);
  const guides = getStrategicTrackGuides(lang);

  return (
    <div dir={dir} style={{ textAlign: isHe ? "right" : "left" }}>
      <StudioVisualArtwork variant="portfolio" />
      <div className="card-hero" style={{ padding: 22, marginBottom: 20 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 14, marginBottom: 14 }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 4 }}>
              <h1 style={{ fontSize: 22, fontWeight: 900, color: "#f8fafc" }}>
                {profile.fullName || t("Independent AI Systems Builder", "בונה מערכות AI עצמאי")}
              </h1>
              <span className="badge-pill" style={{ fontSize: 11, background: profile.adminVerified ? "rgba(81, 207, 102, 0.16)" : "rgba(151, 117, 250, 0.16)", color: profile.adminVerified ? "#51cf66" : "#9775fa", border: `1px solid ${profile.adminVerified ? "rgba(81, 207, 102, 0.4)" : "rgba(151, 117, 250, 0.35)"}` }}>
                {profile.adminVerified ? <><Award size={12} /> {t("Certified Graduate", "בוגר מוסמך רשמית")}</> : <><ShieldCheck size={12} /> {t("ProofCraft Verified Builder", "בונה מאומת ProofCraft")}</>}
              </span>
            </div>
            <p style={{ fontSize: 14, color: "#cbd5e1", lineHeight: 1.5 }}>
              {profile.headline || t("AI Product Engineer & Business Automation Architect - Backed by Live Execution Proof", "מהנדס מוצרי AI וארכיטקט אוטומציה עסקית - מגובה בהוכחות ביצוע חיות")}
            </p>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            <ViralShareBar title={`${profile.fullName || t("ProofCraft Builder", "בונה ProofCraft")} - ${t("Verified AI & Production Portfolio", "תיק עבודות AI ופינטק מאומת")}`} isHe={isHe} compact />
            {isOwner && (
              <Link href="/workspace" className="btn-ghost" style={{ height: 32, fontSize: 12 }}>
                <Layers size={14} /> {t("Edit in Studio", "עריכה בסטודיו")}
              </Link>
            )}
          </div>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 14 }}>
          {toolsList.map((tl, idx) => (
            <span key={idx} className="badge-pill" style={{ background: "#0b0f17", color: "#cbd5e1", border: "1px solid rgba(255,255,255,0.09)", fontSize: 11 }}>{tl}</span>
          ))}
        </div>

        <div style={{ padding: "10px 14px", borderRadius: 12, background: "#0b0f17", border: "1px solid rgba(255,255,255,0.08)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, fontSize: 12 }}>
          <span style={{ color: "#51cf66", fontWeight: 800 }}>
            {t(`Verified Production Systems Locked in Portfolio: ${builtCount} of 4 Architecture Tiers`, `מערכות ייצור מאומתות שננעלו בתיק: ${builtCount} מתוך 4 רמות ארכיטקטורה`)}
          </span>
          {isOwner && purchasedLevel < 4 && (
            <Link href="/workspace" style={{ color: "#fcc419", fontWeight: 800 }}>
              {t("Complete All 4 Systems (v1.0-v4.0)", "השלם את כל 4 המערכות (v1.0-v4.0)")}
            </Link>
          )}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))", gap: 16, marginBottom: 22 }}>
        {guides.map((guide) => {
          const key = String(guide.level);
          const entry = trackProjects[key];
          const isUnlocked = purchasedLevel >= guide.level;
          return (
            <div key={guide.level} className="card-surface" style={{ padding: 18, display: "flex", flexDirection: "column", justifyContent: "space-between", border: entry?.url ? "1px solid rgba(81, 207, 102, 0.45)" : isUnlocked ? "1px solid rgba(151, 117, 250, 0.3)" : "1px solid rgba(255,255,255,0.08)" }}>
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 8 }}>
                  <span className="badge-pill" style={{ fontSize: 10, background: entry?.url ? "rgba(81, 207, 102, 0.16)" : isUnlocked ? "rgba(151, 117, 250, 0.14)" : "rgba(252, 196, 25, 0.14)", color: entry?.url ? "#51cf66" : isUnlocked ? "#9775fa" : "#fcc419" }}>
                    {entry?.url ? t("Verified Live Deployment", "פריסה חיה מאומתת") : isUnlocked ? t("Unlocked for Submission", "פתוח להגשה") : t(`Tier ${guide.level} Preview`, `תצוגה מקדימה רמה ${guide.level}`)}
                  </span>
                  <span style={{ fontSize: 11, fontWeight: 800, color: "#94a3b8" }}>v{guide.level}.0</span>
                </div>
                <h2 style={{ fontSize: 16, fontWeight: 900, color: "#f8fafc", marginBottom: 4 }}>{entry?.title || guide.name}</h2>
                <p style={{ fontSize: 12, color: "#cbd5e1", lineHeight: 1.55, marginBottom: 12 }}>{entry?.summary || guide.concreteDeliverable}</p>
              </div>
              {entry?.url ? (
                <a href={entry.url} target="_blank" rel="noopener noreferrer" className="btn-primary" style={{ height: 38, fontSize: 12 }}>
                  <span>{t("Open Live Production System", "פתח מערכת חיה בייצור")}</span>
                  <ExternalLink size={14} />
                </a>
              ) : isOwner && isUnlocked ? (
                <Link href="/workspace" className="btn-ghost" style={{ height: 38, fontSize: 12 }}>
                  <span>{t("Submit Production URL in Studio", "הגש קישור ייצור בסטודיו")}</span>
                </Link>
              ) : (
                <Link href="/workspace" className="btn-ghost" style={{ height: 38, fontSize: 12, opacity: 0.85 }}>
                  <Lock size={13} />
                  <span>{t(`Tier ${guide.level} Architecture`, `ארכיטקטורת רמה ${guide.level}`)}</span>
                </Link>
              )}
            </div>
          );
        })}
      </div>

      <VerifiedCredentialCard fullName={profile.fullName} userId={targetUserId} purchasedLevel={purchasedLevel} builtCount={builtCount} adminVerified={profile.adminVerified} isHe={isHe} />
      <PortfolioLiveFeedbackWall isHe={isHe} />
      <VerifiedProofsPanel userId={targetUserId} />
    </div>
  );
}