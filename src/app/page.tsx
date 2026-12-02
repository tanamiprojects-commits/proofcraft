"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight, ArrowLeft, Link2, Wrench, Users,
  CheckCircle2, Lock, Award, Cpu
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useStudioLang } from "@/lib/i18n-engine";
import { getStrategicTrackGuides } from "@/lib/plg-career-strategy";
import FlagshipHomeStage from "@/components/FlagshipHomeStage";
import HomeGoalRouter from "@/components/HomeGoalRouter";
import StandaloneProductGrowthKit from "@/components/StandaloneProductGrowthKit";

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
        <div style={{ padding: "16px 20px", borderRadius: 18, marginBottom: 24, background: "#131a26", border: "1px solid rgba(81, 207, 102, 0.35)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", fontSize: 13.5, color: "#e2e8f0" }}>
            <CheckCircle2 size={18} color="#51cf66" />
            <span>
              {t("Welcome back,", "ברוך שובך,")} <strong>{userName || t("Builder", "יוצר")}</strong> ·{" "}
              {t(`Tier v${tierLevel}.0`, `דרגה v${tierLevel}.0`)} ·{" "}
              <strong>{affLinksCount}</strong> {t("Smart Links", "קישורים חכמים")} ·{" "}
              <span style={{ color: "#fcc419" }}><strong>{boostCredits}</strong> Boost</span>
            </span>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <Link href="/workspace" className="btn-primary" style={{ width: "auto", height: 36, fontSize: 12.5 }}>{t("Resume Studio", "המשך בסטודיו")}</Link>
            <Link href="/portfolio/live" className="btn-ghost" style={{ height: 36, fontSize: 12.5 }}>{t("Public Portfolio", "תיק עבודות חי")}</Link>
          </div>
        </div>
      )}
      {/* 4 Core Stations Grid */}
      <section style={{ marginBottom: 28 }}>
        <div style={{ marginBottom: 16 }}>
          <span style={{ fontSize: 11.5, fontWeight: 800, color: "#9775fa", letterSpacing: "0.05em" }}>
            {t("ECOSYSTEM ARCHITECTURE · 4 CORE STATIONS", "ארכיטקטורת הכלים המשולבת · 4 תחנות הליבה")}
          </span>
          <h2 style={{ fontSize: "clamp(20px, 2.8vw, 28px)", fontWeight: 900, color: "#f8fafc", marginTop: 4 }}>
            {t("Four Precision Tools Working As One Seamless System", "ארבעה כלים מדויקים שעובדים כמערכת אחת חלקה")}
          </h2>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 16 }}>
          <Link href="/context-studio" style={{ textDecoration: "none", padding: 24, borderRadius: 20, background: "linear-gradient(155deg, rgba(151, 117, 250, 0.14) 0%, #131a26 100%)", border: "1px solid rgba(151, 117, 250, 0.35)", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 16 }}>
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                <div style={{ width: 42, height: 42, borderRadius: 12, background: "rgba(151, 117, 250, 0.18)", display: "flex", alignItems: "center", justifyContent: "center", color: "#9775fa" }}><Cpu size={22} /></div>
                <span style={{ fontSize: 11, fontWeight: 800, color: "#9775fa", background: "rgba(151, 117, 250, 0.12)", padding: "4px 10px", borderRadius: 99 }}>{t("STATION 1", "תחנה 1")}</span>
              </div>
              <h3 style={{ fontSize: 18, fontWeight: 900, color: "#f8fafc", marginBottom: 8 }}>{t("AI Context Studio OS", "סטודיו הקשר ופרומפטים ל-AI")}</h3>
              <p style={{ fontSize: 13.5, color: "#cbd5e1", lineHeight: 1.65 }}>{t("Clean terminal logs, auto-mask secrets, and package clean context packets for any AI chat.", "ניקוי פלטי טרמינל, הסתרת סודות אוטומטית ואריזת הקשר מדויקת לכל צ'אט AI.")}</p>
            </div>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 800, color: "#9775fa" }}>{t("Open Context Studio", "כניסה לסטודיו ההקשר")} <ArrowIcon size={15} /></span>
          </Link>

          <Link href="/vault" style={{ textDecoration: "none", padding: 24, borderRadius: 20, background: "linear-gradient(155deg, rgba(252, 196, 25, 0.12) 0%, #131a26 100%)", border: "1px solid rgba(252, 196, 25, 0.32)", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 16 }}>
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                <div style={{ width: 42, height: 42, borderRadius: 12, background: "rgba(252, 196, 25, 0.16)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fcc419" }}><Lock size={22} /></div>
                <span style={{ fontSize: 11, fontWeight: 800, color: "#fcc419", background: "rgba(252, 196, 25, 0.12)", padding: "4px 10px", borderRadius: 99 }}>{t("STATION 2", "תחנה 2")}</span>
              </div>
              <h3 style={{ fontSize: 18, fontWeight: 900, color: "#f8fafc", marginBottom: 8 }}>{t("Zero-Knowledge AES-256 Vault", "כספת סודות מוצפנת AES-256")}</h3>
              <p style={{ fontSize: 13.5, color: "#cbd5e1", lineHeight: 1.65 }}>{t("Client-side browser encryption for API keys, credentials, and one-click .env export without server access.", "הצפנה מלאה בדפדפן לשמירת מפתחות API וסיסמאות ללא גישת שרת, כולל ייצוא .env בלחיצה.")}</p>
            </div>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 800, color: "#fcc419" }}>{t("Open Encrypted Vault", "פתח כספת מוצפנת")} <ArrowIcon size={15} /></span>
          </Link>

          <div onClick={() => choosePathway("affiliate_only", "/affiliate")} style={{ cursor: "pointer", padding: 24, borderRadius: 20, background: "linear-gradient(155deg, rgba(81, 207, 102, 0.13) 0%, #131a26 100%)", border: "1px solid rgba(81, 207, 102, 0.32)", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 16 }}>
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                <div style={{ width: 42, height: 42, borderRadius: 12, background: "rgba(81, 207, 102, 0.16)", display: "flex", alignItems: "center", justifyContent: "center", color: "#51cf66" }}><Link2 size={22} /></div>
                <span style={{ fontSize: 11, fontWeight: 800, color: "#51cf66", background: "rgba(81, 207, 102, 0.12)", padding: "4px 10px", borderRadius: 99 }}>{t("STATION 3", "תחנה 3")}</span>
              </div>
              <h3 style={{ fontSize: 18, fontWeight: 900, color: "#f8fafc", marginBottom: 8 }}>{t("Smart Affiliate 360° & Storefront", "מרכז השותפים 360° וחנות דילים")}</h3>
              <p style={{ fontSize: 13.5, color: "#cbd5e1", lineHeight: 1.65 }}>{t("Compare 5 partner networks, generate tracked short links, and publish ready-to-share social posts.", "השוואת 5 רשתות שותפים, יצירת קישורים חכמים ופרסום הצעות מאומתות עם גילוי נאות.")}</p>
            </div>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 800, color: "#51cf66" }}>{t("Launch Affiliate Hub", "כניסה למרכז השותפים")} <ArrowIcon size={15} /></span>
          </div>

          <div onClick={() => choosePathway("builder_only", "/workspace")} style={{ cursor: "pointer", padding: 24, borderRadius: 20, background: "linear-gradient(155deg, rgba(36, 129, 204, 0.16) 0%, #131a26 100%)", border: "1px solid rgba(36, 129, 204, 0.35)", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 16 }}>
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                <div style={{ width: 42, height: 42, borderRadius: 12, background: "rgba(36, 129, 204, 0.18)", display: "flex", alignItems: "center", justifyContent: "center", color: "#38bdf8" }}><Award size={22} /></div>
                <span style={{ fontSize: 11, fontWeight: 800, color: "#38bdf8", background: "rgba(36, 129, 204, 0.15)", padding: "4px 10px", borderRadius: 99 }}>{t("STATION 4", "תחנה 4")}</span>
              </div>
              <h3 style={{ fontSize: 18, fontWeight: 900, color: "#f8fafc", marginBottom: 8 }}>{t("AI Engineering & Verified Portfolio", "סטודיו הנדסת AI ותיק עבודות מאומת")}</h3>
              <p style={{ fontSize: 13.5, color: "#cbd5e1", lineHeight: 1.65 }}>{t("Guided 3-station studio that turns your ideas into deployed web apps with live cryptographic proof.", "סטודיו מובנה ב-3 תחנות שהופך רעיונות לאפליקציות חיות עם חותמת אימות ותעודה ציבורית.")}</p>
            </div>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 800, color: "#38bdf8" }}>{t("Enter Builder Studio", "כניסה לסטודיו הבנייה")} <ArrowIcon size={15} /></span>
          </div>
        </div>
      </section>
      <StandaloneProductGrowthKit />

      {/* Transparent Progression Tiers */}
      <section style={{ padding: "clamp(20px, 3.5vw, 32px)", borderRadius: 24, background: "#131a26", border: "1px solid rgba(255, 255, 255, 0.08)", marginBottom: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, marginBottom: 18 }}>
          <div>
            <h2 style={{ fontSize: 20, fontWeight: 900, color: "#f8fafc" }}>
              {t("Transparent Progression · Start Free, Upgrade Only By Delta", "מסלולי התקדמות שקופים · התחלה בחינם ושדרוג בהפרש בלבד")}
            </h2>
            <p style={{ fontSize: 13, color: "#94a3b8", marginTop: 4 }}>
              {t("Every previous payment is 100% credited when advancing to higher tiers.", "כל תשלום קודם מזוכה ב-100% אוטומטית בעת מעבר לדרגה מתקדמת יותר.")}
            </p>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <Link href="/toolkit" className="btn-ghost" style={{ height: 36, fontSize: 12 }}>
              <Wrench size={14} /> {t("Core Toolkit", "ארגז כלים")}
            </Link>
            <Link href="/feed" className="btn-ghost" style={{ height: 36, fontSize: 12 }}>
              <Users size={14} /> {t("Live Community", "קהילה ודילים")}
            </Link>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
          {tracks.map((tr) => (
            <Link
              key={tr.level}
              href="/workspace"
              style={{
                textDecoration: "none",
                padding: 18,
                borderRadius: 18,
                background: tr.highlightFlagship ? "linear-gradient(160deg, rgba(252, 196, 25, 0.12), #0b0f17)" : "#0b0f17",
                border: `1px solid ${tr.highlightFlagship ? "rgba(252, 196, 25, 0.4)" : "rgba(255, 255, 255, 0.08)"}`,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: 10,
              }}
            >
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                  <span style={{ fontSize: 10.5, fontWeight: 800, color: tr.highlightFlagship ? "#fcc419" : "#9775fa" }}>{tr.badge}</span>
                  <span className="tabular-nums" style={{ fontSize: 15, fontWeight: 900, color: tr.priceUsd === 0 ? "#51cf66" : "#f8fafc" }}>
                    {tr.priceUsd === 0 ? t("FREE", "חינם") : isHe ? `₪${tr.priceIls}` : `$${tr.priceUsd}`}
                  </span>
                </div>
                <div style={{ fontSize: 15, fontWeight: 900, color: "#f8fafc", marginBottom: 4 }}>{tr.name}</div>
                <div style={{ fontSize: 12.5, color: "#94a3b8", lineHeight: 1.55 }}>{tr.tagline}</div>
              </div>
              <span style={{ fontSize: 12, fontWeight: 800, color: tr.highlightFlagship ? "#fcc419" : "#9775fa", display: "inline-flex", alignItems: "center", gap: 4 }}>
                {tr.priceUsd === 0 ? t("Start Free Now", "התחל בחינם עכשיו") : t("Preview & Reserve", "צפה במסלול")} <ArrowIcon size={13} />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
