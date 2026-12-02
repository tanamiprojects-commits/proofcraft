"use client";

import React, { useEffect, useState } from "react";
import { Globe, MapPin, Copy, CheckCircle2, ExternalLink, Sparkles, Share2 } from "lucide-react";
import { useStudioLang } from "@/lib/i18n-engine";

interface StandaloneProductSpec {
  id: string;
  route: string;
  nameHe: string;
  nameEn: string;
  badgeHe: string;
  badgeEn: string;
  localPitchHe: string;
  localChannelsHe: string;
  globalPitchEn: string;
  globalChannelsEn: string;
}

const STANDALONE_PRODUCTS: StandaloneProductSpec[] = [
  {
    id: "platform_full",
    route: "/",
    nameHe: "הפלטפורמה המלאה — ProofCraft OS & Tanami360",
    nameEn: "Full Ecosystem — ProofCraft OS & Tanami360",
    badgeHe: "מערכת הפעלה שלמה (4 ב-1)",
    badgeEn: "Complete 4-in-1 OS",
    localPitchHe: "הפסק לעבוד מפוזר: מערכת ישראלית-בינלאומית אחת שמרכזת סטודיו חכם לעבודה עם AI, כספת סודות מוצפנת בדפדפן, מרכז שותפים 360° לניהול קישורים, ותיק עבודות מאומת. התחלה בחינם לגמרי!",
    localChannelsHe: "WhatsApp עסקי · קבוצות Telegram טכנולוגיה · קהילות פייסבוק ולינקדאין ישראל",
    globalPitchEn: "Stop juggling fragmented AI tools: ProofCraft Studio OS unites a Smart AI Context Studio, Zero-Knowledge Browser Vault, 360° Affiliate Link Workspace, and Cryptographically Verified Portfolios in one workspace. Start free today!",
    globalChannelsEn: "X (Twitter) Tech · Product Hunt · Reddit r/SaaS & r/SideProject · LinkedIn Global",
  },
  {
    id: "vault_standalone",
    route: "/vault",
    nameHe: "כספת סודות מוצפנת — Zero-Knowledge AES-256 Vault",
    nameEn: "Standalone Product — Zero-Knowledge AES-256 Vault",
    badgeHe: "אבטחת מידע ו-DevSecOps",
    badgeEn: "Zero-Knowledge Security",
    localPitchHe: "שומר מפתחות API, סיסמאות וקובצי .env בצ׳אטים או בקבצים חשופים? הכר את הכספת המוצפנת של ProofCraft: הצפנת AES-256 מלאה בדפדפן בלי שלשרת יש גישה לסיסמה שלך, כולל ייצוא .env בלחיצה. חינם לשימוש!",
    localChannelsHe: "קהילות מפתחים בישראל · קבוצות סייבר ו-DevOps · לינקדאין ישראל",
    globalPitchEn: "Never paste raw API keys into AI chats again. Our Zero-Knowledge AES-256 Vault encrypts all credentials client-side in your browser with 1-click .env export and zero server visibility. Free forever tier!",
    globalChannelsEn: "Hacker News · Dev.to · X (Twitter) Infosec · Reddit r/webdev",
  },
  {
    id: "context_standalone",
    route: "/context-studio",
    nameHe: "סטודיו הקשר חכם — AI Context Studio OS",
    nameEn: "Standalone Product — AI Context Studio OS",
    badgeHe: "פרודוקטיביות ופיתוח AI",
    badgeEn: "AI Workflow Accelerator",
    localPitchHe: "מתוסכל מצ׳אטים של AI שמאבדים הקשר או מדליפים מפתחות בלוגים? סטודיו ההקשר שלנו מנקה פלטי טרמינל, מסתיר סודות אוטומטית ואורז חבילת הקשר מדויקת לכל AI שתבחר. נסה עכשיו בחינם!",
    localChannelsHe: "קבוצות AI ו-ChatGPT ישראל · קהילות Vibe Coding · טלגרם מפתחים",
    globalPitchEn: "Turn messy terminal logs, stack traces, and source snippets into clean, secret-masked AI Context Packets in seconds. Works seamlessly with Claude, ChatGPT, Gemini, and Cursor.",
    globalChannelsEn: "X (Twitter) AI Builders · Cursor & Claude Communities · Indie Hackers",
  },
  {
    id: "affiliate_standalone",
    route: "/affiliate",
    nameHe: "סביבת עבודה לתיק קישורים שיתופיים — Smart Affiliate 360°",
    nameEn: "Standalone Product — Smart Affiliate 360° Workspace",
    badgeHe: "מוניטיזציה וקישורים חכמים",
    badgeEn: "Affiliate Portfolio OS",
    localPitchHe: "בנה תיק קישורים שיתופיים מקצועי עם סביבת עבודה מלאה: השוואת רשתות (AliExpress, Amazon, Temu, eBay ושוק ישראלי ב-₪), מעקב קליקים חי, בדיקת תקינות קישורים אוטומטית ומחולל פוסטים שיווקיים!",
    localChannelsHe: "קבוצות דילים וצרכנות · משווקי שותפים בישראל · ערוצי טלגרם וואטסאפ",
    globalPitchEn: "Launch a complete Affiliate Link Portfolio & Workspace: compare 5 global partner networks, generate tracked smart links, monitor link health automatically, and create high-converting social posts.",
    globalChannelsEn: "Reddit r/Affiliatemarketing · X (Twitter) Creators · Pinterest & YouTube Creators",
  },
  {
    id: "workspace_standalone",
    route: "/workspace",
    nameHe: "סטודיו הנדסת AI ותיק עבודות מאומת — Builder Studio",
    nameEn: "Standalone Product — Verified AI Portfolio & Studio",
    badgeHe: "קריירה והוכחת ביצוע",
    badgeEn: "Verified Career Proof",
    localPitchHe: "אל תספר ללקוחות ומגייסים שאתה יודע לבנות עם AI — הוכח להם! בנה אפליקציה חיה ב-3 תחנות מובנות וקבל תיק עבודות ציבורי עם תעודה קריפטוגרפית מאומתת שכל לקוח יכול לבדוק.",
    localChannelsHe: "קהילות הייטק ופרילנסרים · לינקדאין ישראל · מכללות וקורסי טכנולוגיה",
    globalPitchEn: "Don't just claim AI skills — prove them with live deployments. Build real production apps in a guided 3-station studio and earn a shareable, cryptographically verified portfolio.",
    globalChannelsEn: "LinkedIn Global · Product Hunt · X (Twitter) BuildInPublic",
  },
];
export default function StandaloneProductGrowthKit() {
  const { isHe, dir, t } = useStudioLang();
  const [selectedId, setSelectedId] = useState<string>("platform_full");
  const [market, setMarket] = useState<"local" | "global">("local");
  const [copiedType, setCopiedType] = useState<"pitch" | "url" | null>(null);

  const product = STANDALONE_PRODUCTS.find((p) => p.id === selectedId) || STANDALONE_PRODUCTS[0];
  const [origin, setOrigin] = useState<string>("https://studio.tanami360.com");
  useEffect(() => {
    if (typeof window !== "undefined" && window.location.origin) {
      setOrigin(window.location.origin);
    }
  }, []);
  const shareUrl = `${origin}${product.route}?product=${product.id}&market=${market}&utm_source=${market === "local" ? "israel_local" : "global_saas"}`;
  const activePitch = market === "local" ? product.localPitchHe : product.globalPitchEn;
  const activeChannels = market === "local" ? product.localChannelsHe : product.globalChannelsEn;

  const copyText = (txt: string, kind: "pitch" | "url") => {
    navigator.clipboard.writeText(txt);
    setCopiedType(kind);
    setTimeout(() => setCopiedType(null), 2400);
  };

  return (
    <section dir={dir} style={{ padding: "clamp(20px, 3.5vw, 28px)", borderRadius: 24, background: "#131a26", border: "1px solid rgba(151, 117, 250, 0.35)", marginBottom: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 16 }}>
        <div>
          <span style={{ fontSize: 11, fontWeight: 800, color: "#9775fa", letterSpacing: "0.05em", display: "inline-flex", alignItems: "center", gap: 5 }}>
            <Sparkles size={13} /> {t("STANDALONE PRODUCT & DUAL-MARKET GROWTH KIT", "ערכת שיווק והפצה עצמאית · מקומי (ישראל) וגלובלי (עולם)")}
          </span>
          <h2 style={{ fontSize: 19.5, fontWeight: 900, color: "#f8fafc", marginTop: 4 }}>
            {t("Market the Full Platform or Any Standalone Product Locally & Globally", "שווק את הפלטפורמה כולה או כל מוצר בנפרד — בשוק המקומי או הגלובלי")}
          </h2>
        </div>

        <div style={{ display: "flex", gap: 6, background: "#0b0f17", padding: 4, borderRadius: 12, border: "1px solid rgba(255,255,255,0.08)" }}>
          <button type="button" onClick={() => setMarket("local")} style={{ height: 34, padding: "0 14px", borderRadius: 9, border: "none", cursor: "pointer", fontSize: 12, fontWeight: 800, display: "inline-flex", alignItems: "center", gap: 6, background: market === "local" ? "#51cf66" : "transparent", color: market === "local" ? "#0b0f17" : "#94a3b8" }}>
            <MapPin size={14} /> {t("Local Market (Israel · ₪)", "שיווק מקומי (ישראל · ₪)")}
          </button>
          <button type="button" onClick={() => setMarket("global")} style={{ height: 34, padding: "0 14px", borderRadius: 9, border: "none", cursor: "pointer", fontSize: 12, fontWeight: 800, display: "inline-flex", alignItems: "center", gap: 6, background: market === "global" ? "#2481cc" : "transparent", color: market === "global" ? "#ffffff" : "#94a3b8" }}>
            <Globe size={14} /> {t("Global Market (World · $)", "שיווק גלובלי (בינלאומי · $)")}
          </button>
        </div>
      </div>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
        {STANDALONE_PRODUCTS.map((item) => {
          const active = item.id === product.id;
          return (
            <button key={item.id} type="button" onClick={() => setSelectedId(item.id)} style={{ padding: "8px 13px", borderRadius: 11, fontSize: 12, fontWeight: active ? 800 : 600, cursor: "pointer", background: active ? "rgba(151, 117, 250, 0.2)" : "#0b0f17", color: active ? "#f8fafc" : "#94a3b8", border: `1px solid ${active ? "#9775fa" : "rgba(255,255,255,0.08)"}` }}>
              {isHe ? item.nameHe.split("—")[0].trim() : item.nameEn.split("—")[0].trim()}
            </button>
          );
        })}
      </div>

      <div style={{ padding: 18, borderRadius: 16, background: "#0b0f17", border: `1px solid ${market === "local" ? "rgba(81, 207, 102, 0.35)" : "rgba(36, 129, 204, 0.4)"}`, display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
          <strong style={{ fontSize: 15, color: "#f8fafc" }}>{isHe ? product.nameHe : product.nameEn}</strong>
          <span style={{ fontSize: 11, fontWeight: 800, color: market === "local" ? "#51cf66" : "#38bdf8", background: "rgba(255,255,255,0.05)", padding: "3px 10px", borderRadius: 99 }}>
            {isHe ? product.badgeHe : product.badgeEn}
          </span>
        </div>

        <div style={{ fontSize: 12, color: "#fcc419", fontWeight: 700 }}>
          {t("Recommended Channels:", "ערוצי הפצה מומלצים:")} <span style={{ color: "#cbd5e1", fontWeight: 500 }}>{activeChannels}</span>
        </div>

        <div dir={market === "local" ? "rtl" : "ltr"} style={{ padding: 12, borderRadius: 12, background: "#131a26", border: "1px solid rgba(255,255,255,0.08)", fontSize: 13, color: "#e2e8f0", lineHeight: 1.65 }}>
          {activePitch}
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", justifyContent: "space-between" }}>
          <code style={{ fontSize: 11.5, color: "#94a3b8", background: "#131a26", padding: "6px 10px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.06)", wordBreak: "break-all" }}>
            {shareUrl}
          </code>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button type="button" onClick={() => copyText(`${activePitch}\n\n${shareUrl}`, "pitch")} style={{ height: 34, padding: "0 13px", borderRadius: 9, border: "none", cursor: "pointer", background: market === "local" ? "#51cf66" : "#2481cc", color: market === "local" ? "#0b0f17" : "#ffffff", fontSize: 12, fontWeight: 900, display: "inline-flex", alignItems: "center", gap: 5 }}>
              {copiedType === "pitch" ? <CheckCircle2 size={14} /> : <Share2 size={14} />}
              {copiedType === "pitch" ? t("Copied Pitch + Link!", "הקופי והקישור הועתקו!") : t("Copy Marketing Post + Link", "העתק פוסט שיווקי + קישור")}
            </button>
            <button type="button" onClick={() => copyText(shareUrl, "url")} className="btn-ghost" style={{ height: 34, padding: "0 12px", fontSize: 12, display: "inline-flex", alignItems: "center", gap: 5 }}>
              {copiedType === "url" ? <CheckCircle2 size={13} color="#51cf66" /> : <Copy size={13} />}
              {t("Copy Standalone Link", "העתק קישור מוצר")}
            </button>
            <a href={product.route} className="btn-ghost" style={{ height: 34, padding: "0 12px", fontSize: 12, display: "inline-flex", alignItems: "center", gap: 5 }}>
              <ExternalLink size={13} /> {t("Open Product", "פתח מוצר")}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
