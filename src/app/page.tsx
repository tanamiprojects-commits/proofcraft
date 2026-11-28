"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight, ArrowLeft, ShieldCheck, Layers, Sparkles, Compass, Link2,
  BookOpen, Wrench, Users, CheckCircle2, Lock, Award
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useStudioLang } from "@/lib/i18n-engine";
import { getStrategicTrackGuides } from "@/lib/plg-career-strategy";
import FlagshipHomeStage from "@/components/FlagshipHomeStage";
import HomeGoalRouter from "@/components/HomeGoalRouter";

export default function HomePage() {
  const router = useRouter();
  const { isHe, dir, t } = useStudioLang();
  const tracks = getStrategicTrackGuides(isHe ? "he" : "en");
  const ArrowIcon = isHe ? ArrowLeft : ArrowRight;

  const [userId, setUserId] = useState<string | null>(null);
  const [userName, setUserName] = useState<string>("");
  const [tierLevel, setTierLevel] = useState<number>(1);
  const [affLinksCount, setAffLinksCount] = useState<number>(0);
  const [boostCredits, setBoostCredits] = useState<number>(10);

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      const u = data.session?.user;
      if (!u) return;
      setUserId(u.id);
      const [{ data: prof }, { count }] = await Promise.all([
        supabase.from("profiles").select("full_name, purchased_track_level, affiliate_boost_credits").eq("id", u.id).single(),
        supabase.from("aff_links").select("*", { count: "exact", head: true }).eq("user_id", u.id),
      ]);
      setUserName(prof?.full_name || u.user_metadata?.full_name || (u.email ? u.email.split("@")[0] : ""));
      setTierLevel(prof?.purchased_track_level || 1);
      setBoostCredits(Number(prof?.affiliate_boost_credits ?? 10));
      setAffLinksCount(count || 0);
    });
  }, []);

  const choosePathway = async (mode: "affiliate_only" | "builder_only", targetHref: string) => {
    localStorage.setItem("pc_focus_mode", mode);
    window.dispatchEvent(new CustomEvent("pc-focus-change", { detail: mode }));
    if (userId) {
      await supabase.from("profiles").update({ focus_mode: mode }).eq("id", userId);
    }
    router.push(targetHref);
  };
  return (
    <div dir={dir} style={{ textAlign: isHe ? "right" : "left" }}>
      <FlagshipHomeStage userName={userName} />
      <HomeGoalRouter onSelectPath={choosePathway} />

      {userId && (
        <div style={{ padding: "14px 20px", borderRadius: 18, marginBottom: 24, background: "rgba(52, 211, 153, 0.08)", border: "1px solid rgba(52, 211, 153, 0.28)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", fontSize: 13.5, color: "#e2e8f0" }}>
            <CheckCircle2 size={18} color="#34d399" />
            <span>
              {t("Welcome back,", "ברוך שובך,")} <strong>{userName || t("Builder", "יוצר")}</strong> ·{" "}
              {t(`Tier v${tierLevel}.0`, `דרגה v${tierLevel}.0`)} ·{" "}
              <strong>{affLinksCount}</strong> {t("Smart Links", "קישורים חכמים")} ·{" "}
              <span style={{ color: "#fbbf24" }}><strong>{boostCredits}</strong> Boost</span>
            </span>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <Link href="/workspace" className="btn-primary" style={{ width: "auto", height: 36, fontSize: 12.5 }}>{t("Resume Studio", "המשך בסטודיו")}</Link>
            <Link href="/portfolio/live" className="btn-ghost" style={{ height: 36, fontSize: 12.5 }}>{t("Public Portfolio", "תיק עבודות חי")}</Link>
          </div>
        </div>
      )}

      {/* Editorial Bento Grid — 4 Core Pillars */}
      <section style={{ marginBottom: 28 }}>
        <div style={{ marginBottom: 16 }}>
          <span style={{ fontSize: 11.5, fontWeight: 800, color: "#38bdf8", letterSpacing: "0.05em" }}>{t("ECOSYSTEM ARCHITECTURE", "ארכיטקטורת הכלים המשולבת")}</span>
          <h2 style={{ fontSize: "clamp(20px, 2.8vw, 28px)", fontWeight: 900, color: "#f8fafc", marginTop: 4 }}>
            {t("Four Precision Tools Working As One Seamless System", "ארבעה כלים מדויקים שעובדים כמערכת אחת חלקה")}
          </h2>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 16 }}>
          <div onClick={() => choosePathway("builder_only", "/workspace")} style={{ cursor: "pointer", padding: 26, borderRadius: 22, background: "linear-gradient(155deg, rgba(14, 165, 233, 0.14) 0%, #0b0e14 100%)", border: "1px solid rgba(56, 189, 248, 0.3)", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 16 }}>
            <div>
              <div style={{ width: 42, height: 42, borderRadius: 12, background: "rgba(56, 189, 248, 0.16)", display: "flex", alignItems: "center", justifyContent: "center", color: "#38bdf8", marginBottom: 14 }}><Award size={22} /></div>
              <h3 style={{ fontSize: 18, fontWeight: 900, color: "#f8fafc", marginBottom: 8 }}>{t("AI Engineering & Verified Portfolio", "סטודיו הנדסת AI ותיק עבודות מאומת")}</h3>
              <p style={{ fontSize: 13.5, color: "#cbd5e1", lineHeight: 1.65 }}>{t("Guided 3-station studio that turns your ideas into deployed web apps with live cryptographic proof.", "סטודיו מובנה ב-3 תחנות שהופך רעיונות לאפליקציות חיות עם חותמת אימות ותעודה ציבורית.")}</p>
            </div>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 800, color: "#38bdf8" }}>{t("Enter Builder Studio", "כניסה לסטודיו הבנייה")} <ArrowIcon size={15} /></span>
          </div>

          <div onClick={() => choosePathway("affiliate_only", "/affiliate")} style={{ cursor: "pointer", padding: 26, borderRadius: 22, background: "linear-gradient(155deg, rgba(16, 185, 129, 0.14) 0%, #0b0e14 100%)", border: "1px solid rgba(52, 211, 153, 0.3)", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 16 }}>
            <div>
              <div style={{ width: 42, height: 42, borderRadius: 12, background: "rgba(52, 211, 153, 0.16)", display: "flex", alignItems: "center", justifyContent: "center", color: "#34d399", marginBottom: 14 }}><Link2 size={22} /></div>
              <h3 style={{ fontSize: 18, fontWeight: 900, color: "#f8fafc", marginBottom: 8 }}>{t("Smart Affiliate 360° & Storefront", "מרכז השותפים 360° וחנות דילים")}</h3>
              <p style={{ fontSize: 13.5, color: "#cbd5e1", lineHeight: 1.65 }}>{t("Compare 5 partner networks, generate tracked short links, and publish ready-to-share social posts.", "השוואת 5 רשתות שותפים, יצירת קישורים חכמים ופרסום הצעות מאומתות עם גילוי נאות.")}</p>
            </div>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 800, color: "#34d399" }}>{t("Launch Affiliate Hub", "כניסה למרכז השותפים")} <ArrowIcon size={15} /></span>
          </div>
          <Link href="/vault" style={{ textDecoration: "none", padding: 26, borderRadius: 22, background: "linear-gradient(155deg, rgba(251, 191, 36, 0.12) 0%, #0b0e14 100%)", border: "1px solid rgba(251, 191, 36, 0.28)", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 16 }}>
            <div>
              <div style={{ width: 42, height: 42, borderRadius: 12, background: "rgba(251, 191, 36, 0.16)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fbbf24", marginBottom: 14 }}><Lock size={22} /></div>
              <h3 style={{ fontSize: 18, fontWeight: 900, color: "#f8fafc", marginBottom: 8 }}>{t("Zero-Knowledge AES-256 Vault", "כספת סודות מוצפנת AES-256")}</h3>
              <p style={{ fontSize: 13.5, color: "#cbd5e1", lineHeight: 1.65 }}>{t("Client-side browser encryption for API keys, credentials, and one-click .env export without server access.", "הצפנה מלאה בדפדפן לשמירת מפתחות API וסיסמאות ללא גישת שרת, כולל ייצוא .env בלחיצה.")}</p>
            </div>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 800, color: "#fbbf24" }}>{t("Open Encrypted Vault", "פתח כספת מוצפנת")} <ArrowIcon size={15} /></span>
          </Link>

          <Link href="/method" style={{ textDecoration: "none", padding: 26, borderRadius: 22, background: "linear-gradient(155deg, rgba(129, 140, 248, 0.14) 0%, #0b0e14 100%)", border: "1px solid rgba(129, 140, 248, 0.3)", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 16 }}>
            <div>
              <div style={{ width: 42, height: 42, borderRadius: 12, background: "rgba(129, 140, 248, 0.16)", display: "flex", alignItems: "center", justifyContent: "center", color: "#a5b4fc", marginBottom: 14 }}><Compass size={22} /></div>
              <h3 style={{ fontSize: 18, fontWeight: 900, color: "#f8fafc", marginBottom: 8 }}>{t("11-Stage Prompt Vault & Context OS", "כספת הפרומפטים וסטודיו ההקשר")}</h3>
              <p style={{ fontSize: 13.5, color: "#cbd5e1", lineHeight: 1.65 }}>{t("Copy battle-tested engineering prompts synced automatically with your active workspace project.", "העתקת פרומפטים הנדסיים מוכנים המסונכרנים אוטומטית עם הפרויקט הפעיל שלך בסטודיו.")}</p>
            </div>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 800, color: "#a5b4fc" }}>{t("Explore Prompt Vault", "לכספת הפרומפטים")} <ArrowIcon size={15} /></span>
          </Link>
        </div>
      </section>

      {/* Transparent Progression Tiers */}
      <section style={{ padding: "clamp(20px, 3.5vw, 32px)", borderRadius: 24, background: "#090c12", border: "1px solid rgba(255, 255, 255, 0.08)", marginBottom: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, marginBottom: 18 }}>
          <div>
            <h2 style={{ fontSize: 20, fontWeight: 900, color: "#f8fafc" }}>{t("Transparent Progression · Start Free, Upgrade Only By Delta", "מסלולי התקדמות שקופים · התחלה בחינם ושדרוג בהפרש בלבד")}</h2>
            <p style={{ fontSize: 13, color: "#94a3b8", marginTop: 4 }}>{t("Every previous payment is 100% credited when advancing to higher tiers.", "כל תשלום קודם מזוכה ב-100% אוטומטית בעת מעבר לדרגה מתקדמת יותר.")}</p>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <Link href="/toolkit" className="btn-ghost" style={{ height: 36, fontSize: 12 }}><Wrench size={14} /> {t("Core Toolkit", "ארגז כלים")}</Link>
            <Link href="/feed" className="btn-ghost" style={{ height: 36, fontSize: 12 }}><Users size={14} /> {t("Live Community", "קהילה ודילים")}</Link>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
          {tracks.map((tr) => (
            <Link key={tr.level} href="/workspace" style={{ textDecoration: "none", padding: 18, borderRadius: 18, background: tr.highlightFlagship ? "linear-gradient(160deg, rgba(251, 191, 36, 0.12), #05070a)" : "#05070a", border: `1px solid ${tr.highlightFlagship ? "rgba(251, 191, 36, 0.4)" : "rgba(255, 255, 255, 0.08)"}`, display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 10 }}>
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                  <span style={{ fontSize: 10.5, fontWeight: 800, color: tr.highlightFlagship ? "#fbbf24" : "#38bdf8" }}>{tr.badge}</span>
                  <span className="tabular-nums" style={{ fontSize: 15, fontWeight: 900, color: tr.priceUsd === 0 ? "#34d399" : "#f8fafc" }}>{tr.priceUsd === 0 ? t("FREE", "חינם") : isHe ? `₪${tr.priceIls}` : `$${tr.priceUsd}`}</span>
                </div>
                <div style={{ fontSize: 15, fontWeight: 900, color: "#f8fafc", marginBottom: 4 }}>{tr.name}</div>
                <div style={{ fontSize: 12.5, color: "#94a3b8", lineHeight: 1.55 }}>{tr.tagline}</div>
              </div>
              <span style={{ fontSize: 12, fontWeight: 800, color: tr.highlightFlagship ? "#fbbf24" : "#38bdf8", display: "inline-flex", alignItems: "center", gap: 4 }}>
                {tr.priceUsd === 0 ? t("Start Free Now", "התחל בחינם עכשיו") : t("Preview & Reserve", "צפה במסלול")} <ArrowIcon size={13} />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}