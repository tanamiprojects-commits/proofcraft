"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Compass, ExternalLink, ArrowLeftRight, TrendingUp, CheckCircle2, Film, Copy, Check, Sparkles
} from "lucide-react";
import { AffClick, AffLink } from "@/lib/affiliate-store";

export default function Affiliate360GrowthGuide({
  links, clicks, originUrl, isHe, onNotify,
}: {
  links: AffLink[]; clicks: AffClick[]; originUrl: string; isHe: boolean; onNotify: (msg: string) => void;
}) {
  const [selectedId, setSelectedId] = useState<string>("");
  const [copied, setCopied] = useState(false);

  const activeLink = links.find((l) => l.id === selectedId) || links.at(0);
  const linkClicks = activeLink ? clicks.filter((c) => c.link_id === activeLink.id).length : 0;
  const smartUrl = activeLink ? `${originUrl || "https://tanami360.com"}/go/${activeLink.slug}` : "";

  const insightText = !activeLink
    ? (isHe ? "צור תחילה קישור שותפים אחד בתחנה 3 כדי לקבל ניתוח צמיחה והמלצות הפצה מותאמות אישית." : "Create your first link in Stage 3 to unlock growth insights.")
    : linkClicks === 0
    ? (isHe ? `הקישור "${activeLink.product_title}" מוכן, אך טרם נרשמו בו לחיצות. הצעד הבא: העתק את הודעת ההשקה למטה או שגר אותו לאולפן המקרן ב-/feed.` : "0 clicks yet — share via WhatsApp or launch in /feed Cinema Studio.")
    : linkClicks < 15
    ? (isHe ? `התחלה טובה! נרשמו ${linkClicks} לחיצות. כדי להכפיל המרות, שתף גם את המלצת השימוש האישית שלך בקבוצת נישה.` : `${linkClicks} clicks recorded — boost conversion with a personal tip.`)
    : (isHe ? `ביצועים חזקים (${linkClicks} לחיצות)! מומלץ להקפיץ קישור זה לשורות הזהב במקרן החוצות בשעות השיא (19:00–23:00).` : `Strong traction (${linkClicks} clicks)! Promote to Gold Spotlight.`);

  const copyQuickPitch = () => {
    if (!activeLink) return;
    const msg = isHe
      ? `🔥 מצאתי דיל מאומת ששווה לבדוק: *${activeLink.product_title}* ${activeLink.price_display ? `(${activeLink.price_display})` : ""}\n👉 לצפייה בהטבה: ${smartUrl}`
      : `🔥 Verified deal worth checking: *${activeLink.product_title}*\n👉 ${smartUrl}`;
    navigator.clipboard?.writeText(msg);
    setCopied(true);
    onNotify(isHe ? "פוסט השיווק הועתק! כעת הדבק אותו בוואטסאפ או בפייסבוק." : "Promo post copied!");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section className="card-surface" style={{ padding: 18, border: "1px solid rgba(56,189,248,0.35)", background: "linear-gradient(145deg, rgba(14,20,36,0.95), rgba(9,12,20,0.98))" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 14 }}>
        <div>
          <span className="badge-pill" style={{ background: "rgba(56,189,248,0.16)", color: "#38bdf8", fontSize: 11, fontWeight: 900 }}>
            <Compass size={12} /> {isHe ? "מפת דרכים 360° · מחוץ לדף ובחזרה לדף" : "360° OFF-PAGE & ON-PAGE PLAYBOOK"}
          </span>
          <h3 style={{ fontSize: 16, fontWeight: 900, color: "#f8fafc", margin: "5px 0 0" }}>
            {isHe ? "מה עושים מחוץ לדף ואיך חוזרים לכאן כדי לייצר תנועה והמרות" : "Step-by-Step Off-Page Actions & Growth Insights"}
          </h3>
        </div>
        <Link href="/feed" className="btn-primary" style={{ width: "auto", height: 34, padding: "0 14px", fontSize: 12, background: "#10b981", color: "#052e16", fontWeight: 900 }}>
          <Film size={13} /> {isHe ? "שגר קישור לאולפן המקרן (/feed)" : "Launch in /feed Studio"}
        </Link>
      </div>

      {/* 4-Step Off-Page & Back-to-Page Flow */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 10, marginBottom: 16 }}>
        {[
          {
            step: "1 · מחוץ לדף", title: isHe ? "הפקת קישור ברשת השותפים" : "Get Network Link",
            desc: isHe ? "היכנס לחשבון שלך באליאקספרס / אמזון / Temu, בחר מוצר מבוקש והעתק את קישור השותפים האישי שלך." : "Copy your tracking URL from the affiliate network.",
          },
          {
            step: "2 · חזרה לדף", title: isHe ? "אימות וקיצור חכם כאן" : "Verify & Shorten Here",
            desc: isHe ? "הדבק את הקישור בתחנה 3 למעלה כדי לקבל כתובת ממותגת (/go/...) עם מעקב לחיצות והגנת תקינות." : "Paste in Stage 3 to get a tracked /go/ link.",
          },
          {
            step: "3 · מחוץ לדף", title: isHe ? "שיתוף חכם בקבוצות וסטורי" : "Share in Niche Channels",
            desc: isHe ? "העתק את הפוסט המוכן למטה ושתף בקבוצות וואטסאפ, טלגרם או פייסבוק רלוונטיות עם ערך אמיתי." : "Post in relevant WhatsApp/Telegram/Facebook groups.",
          },
          {
            step: "4 · חזרה לדף", title: isHe ? "שידור במקרן החוצות (/feed)" : "Broadcast in /feed",
            desc: isHe ? "כנס ל-/feed, צור שקופית עם תמונות, כתוביות וסאונד לקישור שלך וקבל חשיפה אורגנית נוספת." : "Create a motion slide in /feed for extra organic reach.",
          },
        ].map((box, i) => (
          <div key={i} style={{ padding: 12, borderRadius: 12, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.09)" }}>
            <div style={{ fontSize: 10.5, fontWeight: 900, color: i % 2 === 0 ? "#fbbf24" : "#34d399", marginBottom: 4 }}>
              <ArrowLeftRight size={11} style={{ display: "inline", marginInlineEnd: 4 }} />{box.step}
            </div>
            <div style={{ fontSize: 13, fontWeight: 800, color: "#fff", marginBottom: 4 }}>{box.title}</div>
            <p style={{ fontSize: 11.5, color: "#94a3b8", margin: 0, lineHeight: 1.5 }}>{box.desc}</p>
          </div>
        ))}
      </div>

      {/* Per-Link Growth Insights */}
      <div style={{ padding: 14, borderRadius: 14, background: "rgba(16,185,129,0.07)", border: "1px solid rgba(16,185,129,0.28)", display: "grid", gap: 10 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
          <span style={{ fontSize: 12.5, fontWeight: 900, color: "#34d399", display: "flex", alignItems: "center", gap: 5 }}>
            <TrendingUp size={14} /> {isHe ? "תובנות צמיחה והמלצת פעולה לקישור:" : "Per-Link Growth Insight:"}
          </span>
          {links.length > 0 && (
            <select className="field-input" value={activeLink?.id || ""} onChange={(e) => setSelectedId(e.target.value)} style={{ width: "auto", height: 32, fontSize: 12, padding: "0 10px" }}>
              {links.map((l) => <option key={l.id} value={l.id}>{l.product_title}</option>)}
            </select>
          )}
        </div>

        <div style={{ fontSize: 13, color: "#e2e8f0", lineHeight: 1.55, display: "flex", alignItems: "center", gap: 6 }}>
          <CheckCircle2 size={15} color="#34d399" style={{ flexShrink: 0 }} />
          <span>{insightText}</span>
        </div>

        {activeLink && (
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            <button type="button" onClick={copyQuickPitch} className="btn-primary" style={{ width: "auto", height: 34, padding: "0 14px", fontSize: 12, background: "#38bdf8", color: "#090A0F", fontWeight: 900 }}>
              {copied ? <Check size={13} /> : <Copy size={13} />}
              <span>{copied ? (isHe ? "הועתק ללוח!" : "Copied!") : (isHe ? "העתק פוסט הפצה מוכן לקישור זה" : "Copy Quick Promo Post")}</span>
            </button>
            <a href={smartUrl} target="_blank" rel="noopener noreferrer" className="btn-ghost" style={{ height: 34, padding: "0 12px", fontSize: 12 }}>
              <ExternalLink size={13} /><span>{isHe ? "בדוק הפניית קישור (/go)" : "Test Redirect"}</span>
            </a>
            <Link href="/feed" className="btn-ghost" style={{ height: 34, padding: "0 12px", fontSize: 12, color: "#fbbf24" }}>
              <Sparkles size={13} /><span>{isHe ? "הכן שקופית וידאו במקרן" : "Build Video Slide"}</span>
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}