"use client";

import React, { useEffect, useState } from "react";
import {
  LayoutGrid, Save, CheckCircle2, Lock, Wrench, Sparkles,
  ExternalLink, Copy, PlusCircle, ShieldAlert
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useStudioLang } from "@/lib/i18n-engine";

export type PageStatusMode = "live" | "approval_required" | "upgrade_mode" | "maintenance";

export interface PlatformPageControlItem {
  route: string;
  nameHe: string;
  nameEn: string;
  customTitleHe: string;
  customTitleEn: string;
  customSubtitleHe: string;
  customSubtitleEn: string;
  announcementBannerHe: string;
  announcementBannerEn: string;
  status: PageStatusMode;
  requireAdminApprovalForActions: boolean;
  upgradeRoadmapNotes: string;
  updatedAt?: string;
}

const DEFAULT_PLATFORM_PAGES: PlatformPageControlItem[] = [
  { route: "/", nameHe: "דף הבית הראשי", nameEn: "Main Home Stage", customTitleHe: "ProofCraft Studio OS & Tanami360", customTitleEn: "ProofCraft Studio OS & Tanami360", customSubtitleHe: "פלטפורמת ההנדסה, אריזת ההקשר, כספת הסודות ומרכז השותפים", customSubtitleEn: "AI Context Studio, AES-256 Vault, Affiliate Hub & Verified Portfolio", announcementBannerHe: "", announcementBannerEn: "", status: "live", requireAdminApprovalForActions: false, upgradeRoadmapNotes: "הוספת מחשבון ROI אינטראקטיבי ליוצרים ועסקים" },
  { route: "/context-studio", nameHe: "סטודיו הקשר ופרומפטים", nameEn: "AI Context Studio OS", customTitleHe: "סטודיו אריזת הקשר לצ׳אט חכם", customTitleEn: "AI Context Packaging Studio", customSubtitleHe: "סינון פלטי טרמינל והסתרת מפתחות אוטומטית לפני שליחה ל-AI", customSubtitleEn: "Clean terminal logs and mask API keys automatically before AI handoff", announcementBannerHe: "", announcementBannerEn: "", status: "live", requireAdminApprovalForActions: false, upgradeRoadmapNotes: "תמיכה בייצוא ישיר ל-Cursor / Claude Projects בלחיצה" },
  { route: "/vault", nameHe: "כספת סודות מוצפנת", nameEn: "Zero-Knowledge AES-256 Vault", customTitleHe: "כספת סודות מוצפנת בדפדפן", customTitleEn: "Browser Zero-Knowledge Vault", customSubtitleHe: "שמירת מפתחות API וייצוא .env מאובטח ללא גישת שרת", customSubtitleEn: "Client-side AES-256 encryption and 1-click .env export", announcementBannerHe: "", announcementBannerEn: "", status: "live", requireAdminApprovalForActions: false, upgradeRoadmapNotes: "הוספת תזכורת רוטציית מפתחות כל 90 יום" },
  { route: "/affiliate", nameHe: "מרכז השותפים 360°", nameEn: "Smart Affiliate 360° Hub", customTitleHe: "מרכז השותפים וחנות הדילים", customTitleEn: "Affiliate Hub & Verified Storefront", customSubtitleHe: "השוואת רשתות שותפים, קישורים חכמים וגילוי נאות אוטומטי", customSubtitleEn: "Compare partner networks, generate tracked links & auto-disclosure", announcementBannerHe: "", announcementBannerEn: "", status: "live", requireAdminApprovalForActions: true, upgradeRoadmapNotes: "חיבור אוטומטי ל-API של Amazon Associates ו-Impact" },
  { route: "/workspace", nameHe: "סטודיו הבנייה (3 תחנות)", nameEn: "Builder Workspace Studio", customTitleHe: "סטודיו בניית מוצרי AI", customTitleEn: "Guided AI Product Studio", customSubtitleHe: "בנייה מודרכת של מוצר חי עם הוכחת ביצוע קריפטוגרפית", customSubtitleEn: "3-station guided product engineering with proof-of-execution", announcementBannerHe: "", announcementBannerEn: "", status: "live", requireAdminApprovalForActions: true, upgradeRoadmapNotes: "חיבור פריסת One-Click ל-Vercel מתוך הסטודיו" },
  { route: "/feed", nameHe: "פיד הקהילה והדילים", nameEn: "Unified Community Feed", customTitleHe: "קיר ההוכחות, הדילים והתובנות", customTitleEn: "Verified Proofs, Deals & Insights Feed", customSubtitleHe: "שיתוף תוצרים מאומתים, דילים נבחרים וממצאי סטודיו", customSubtitleEn: "Community showcase for verified builds, deals & studio packets", announcementBannerHe: "", announcementBannerEn: "", status: "live", requireAdminApprovalForActions: true, upgradeRoadmapNotes: "סינון לפי קטגוריות תעשייה ודירוג אמינות משוקלל" },
  { route: "/method", nameHe: "שיטת 11 השלבים", nameEn: "11-Stage Engineering Method", customTitleHe: "שיטת הפיתוח המדורגת", customTitleEn: "11-Stage Prompt & Build Blueprint", customSubtitleHe: "מפת דרכים מלאה מרעיון ועד מערכת מאובטחת בייצור", customSubtitleEn: "Complete engineering blueprint from idea to production", announcementBannerHe: "", announcementBannerEn: "", status: "live", requireAdminApprovalForActions: false, upgradeRoadmapNotes: "הוספת מעקב התקדמות אישי לכל שלב בשיטה" },
  { route: "/toolkit", nameHe: "ארגז הכלים המרכזי", nameEn: "Core Engineering Toolkit", customTitleHe: "ארגז הכלים ליוצרים", customTitleEn: "Essential Builder Toolkit", customSubtitleHe: "כלים נבחרים לפיתוח, אבטחה, סליקה ואוטומציה", customSubtitleEn: "Curated stack for AI coding, security, payments & automation", announcementBannerHe: "", announcementBannerEn: "", status: "live", requireAdminApprovalForActions: false, upgradeRoadmapNotes: "מחשבון עלויות ענן חודשי מובנה" },
  { route: "/creators", nameHe: "נבחרת היוצרים", nameEn: "Verified Creators Directory", customTitleHe: "אינדקס היוצרים המאומתים", customTitleEn: "Certified Builders Directory", customSubtitleHe: "יוצרים שהשלימו הוכחות ביצוע ותיקי עבודות חיים", customSubtitleEn: "Builders with verified live deployments and public proofs", announcementBannerHe: "", announcementBannerEn: "", status: "live", requireAdminApprovalForActions: true, upgradeRoadmapNotes: "פילטר חיפוש יוצרים זמינים לפרויקטים" },
  { route: "/portfolio/live", nameHe: "תיק עבודות חי", nameEn: "Live Verified Portfolio", customTitleHe: "תעודת אימות ותיק עבודות", customTitleEn: "Public Verified Portfolio", customSubtitleHe: "תצוגה ציבורית מאומתת לשיתוף מול לקוחות ומגייסים", customSubtitleEn: "Shareable cryptographic portfolio for clients & recruiters", announcementBannerHe: "", announcementBannerEn: "", status: "live", requireAdminApprovalForActions: false, upgradeRoadmapNotes: "ייצוא קורות חיים טכנולוגיים PDF בלחיצה" },
  { route: "/legal", nameHe: "מדיניות, תנאים וגילוי נאות", nameEn: "Legal, Privacy & Disclosure", customTitleHe: "תנאי שימוש, פרטיות וגילוי נאות", customTitleEn: "Terms, Privacy & FTC Disclosure", customSubtitleHe: "שקיפות מלאה, מדיניות Zero-Knowledge וגילוי נאות שותפים", customSubtitleEn: "Full transparency, Zero-Knowledge privacy & affiliate compliance", announcementBannerHe: "", announcementBannerEn: "", status: "live", requireAdminApprovalForActions: false, upgradeRoadmapNotes: "עדכון נספח GDPR ו-ISO 27001" },
];

const LOCAL_CMS_KEY = "proofcraft_admin_page_cms_v1";
export default function AdminPageControlMatrix({
  onNotify,
}: {
  onNotify?: (msg: string) => void;
}) {
  const { isHe, dir, t } = useStudioLang();
  const [pages, setPages] = useState<PlatformPageControlItem[]>(DEFAULT_PLATFORM_PAGES);
  const [selectedRoute, setSelectedRoute] = useState<string>("/");
  const [saving, setSaving] = useState(false);
  const [newBlockTitle, setNewBlockTitle] = useState("");
  const [newBlockBody, setNewBlockBody] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(LOCAL_CMS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) setPages(parsed);
      }
    } catch {}

    supabase
      .from("site_settings")
      .select("value")
      .eq("key", "platform_pages_cms")
      .maybeSingle()
      .then(({ data }) => {
        if (data?.value && Array.isArray(data.value) && data.value.length > 0) {
          setPages(data.value);
          try { localStorage.setItem(LOCAL_CMS_KEY, JSON.stringify(data.value)); } catch {}
        }
      });
  }, []);

  const currentPage = pages.find((p) => p.route === selectedRoute) || pages[0];

  const updateCurrentPage = (patch: Partial<PlatformPageControlItem>) => {
    setPages((prev) =>
      prev.map((item) =>
        item.route === currentPage.route
          ? { ...item, ...patch, updatedAt: new Date().toISOString() }
          : item
      )
    );
  };

  const handleAppendContentBlock = () => {
    if (!newBlockTitle.trim() && !newBlockBody.trim()) return;
    const blockText = `${newBlockTitle.trim() ? `[${newBlockTitle.trim()}] ` : ""}${newBlockBody.trim()}`;
    const existing = currentPage.announcementBannerHe.trim();
    const combined = existing ? `${existing} | ${blockText}` : blockText;
    updateCurrentPage({
      announcementBannerHe: combined,
      announcementBannerEn: combined,
    });
    setNewBlockTitle("");
    setNewBlockBody("");
    onNotify?.(t("New content block added to page! Click Save to publish.", "בלוק התוכן החדש נוסף לדף! לחץ על שמור כדי לפרסם."));
  };

  const handleSaveAllPages = async () => {
    setSaving(true);
    try {
      try { localStorage.setItem(LOCAL_CMS_KEY, JSON.stringify(pages)); } catch {}
      const { data: sessData } = await supabase.auth.getSession();
      const token = sessData?.session?.access_token || "";
      const res = await fetch("/api/admin-governance", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          action: "save_pages_cms",
          payload: { pages },
        }),
      });
      if (!res.ok) {
        await supabase.from("site_settings").upsert({ key: "platform_pages_cms", value: pages }, { onConflict: "key" });
      }
      window.dispatchEvent(new Event("proofcraft:sync-now"));
      onNotify?.(t("All page settings & content saved and synced!", "כל הגדרות ותכני הדפים נשמרו וסונכרנו בהצלחה!"));
    } finally {
      setSaving(false);
    }
  };

  const copyUpgradePrompt = () => {
    const promptText = `שדרג את הדף ${currentPage.route} (${currentPage.nameHe}) בפלטפורמת ProofCraft Studio OS & Tanami360.\nכותרת נוכחית: ${currentPage.customTitleHe}\nדרישות שדרוג עתידיות מהאדמין: ${currentPage.upgradeRoadmapNotes || "שיפור UX וביצועים"}\nחובה לשמור על פלטת Fintech Premium (#0b0f17 / #131a26), קידוד UTF-8 without BOM, ובדיקת npm run build.`;
    navigator.clipboard.writeText(promptText);
    onNotify?.(t("Page upgrade prompt copied to clipboard!", "פרומפט השדרוג לדף הועתק ללוח!"));
  };
  const statusBadges: Record<PageStatusMode, { labelHe: string; labelEn: string; color: string }> = {
    live: { labelHe: "פעיל ופתוח לכולם", labelEn: "Live & Public", color: "#51cf66" },
    approval_required: { labelHe: "דורש אישור אדמין לפעולות", labelEn: "Admin Approval Gate", color: "#fcc419" },
    upgrade_mode: { labelHe: "בתהליך שדרוג", labelEn: "Upgrade Mode", color: "#9775fa" },
    maintenance: { labelHe: "תחזוקה זמנית", labelEn: "Maintenance", color: "#f87171" },
  };

  return (
    <div dir={dir} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ padding: 20, borderRadius: 18, background: "#131a26", border: "1px solid rgba(151, 117, 250, 0.35)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
        <div>
          <h2 style={{ fontSize: 17, fontWeight: 900, color: "#f8fafc", display: "flex", alignItems: "center", gap: 8 }}>
            <LayoutGrid size={18} color="#9775fa" />
            {t("No-Code Platform Page Matrix & Upgrade Studio (11 Pages)", "מרכז שליטה, עריכה ללא קוד ושדרוג לכל 11 דפי הפלטפורמה")}
          </h2>
          <p style={{ fontSize: 12.5, color: "#94a3b8", marginTop: 4 }}>
            {t("Edit page titles, add dynamic blocks/banners, enforce admin approvals, and plan future upgrades without touching code.", "ערוך כותרות ותוכן, הוסף בלוקים והודעות לכל דף, קבע חובת אישור אדמין ותכנן שדרוגים עתידיים ללא מגע בקוד.")}
          </p>
        </div>
        <button type="button" disabled={saving} onClick={handleSaveAllPages} style={{ height: 40, padding: "0 18px", borderRadius: 11, background: "#51cf66", border: "none", color: "#0b0f17", fontSize: 13, fontWeight: 900, display: "inline-flex", alignItems: "center", gap: 7, cursor: "pointer" }}>
          <Save size={15} /> {saving ? t("Saving...", "שומר...") : t("Save & Publish All Pages", "שמור ופרסם את כל הדפים")}
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 10 }}>
        {pages.map((pg) => {
          const isSelected = pg.route === currentPage.route;
          const badge = statusBadges[pg.status];
          return (
            <button key={pg.route} type="button" onClick={() => setSelectedRoute(pg.route)} style={{ textAlign: isHe ? "right" : "left", padding: 14, borderRadius: 14, background: isSelected ? "rgba(151, 117, 250, 0.16)" : "#131a26", border: `1px solid ${isSelected ? "#9775fa" : "rgba(255,255,255,0.08)"}`, cursor: "pointer", display: "flex", flexDirection: "column", gap: 6 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6 }}>
                <strong style={{ fontSize: 13.5, color: "#f8fafc" }}>{isHe ? pg.nameHe : pg.nameEn}</strong>
                <span style={{ fontSize: 10, fontWeight: 800, color: badge.color, background: "rgba(255,255,255,0.06)", padding: "2px 8px", borderRadius: 99 }}>{pg.route}</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: badge.color, fontWeight: 700 }}>
                <CheckCircle2 size={12} /> {isHe ? badge.labelHe : badge.labelEn}
              </div>
              {pg.requireAdminApprovalForActions && (
                <div style={{ fontSize: 10.5, color: "#fcc419", display: "flex", alignItems: "center", gap: 4 }}>
                  <ShieldAlert size={11} /> {t("Admin Approval Required", "דורש אישור אדמין")}
                </div>
              )}
            </button>
          );
        })}
      </div>
      <div style={{ padding: 22, borderRadius: 18, background: "#131a26", border: "1px solid rgba(36, 129, 204, 0.35)", display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, borderBottom: "1px solid rgba(255,255,255,0.08)", paddingBottom: 12 }}>
          <div>
            <span style={{ fontSize: 11, fontWeight: 800, color: "#38bdf8" }}>{t("ACTIVE PAGE EDITOR", "עורך שליטה פעיל לדף")} · {currentPage.route}</span>
            <h3 style={{ fontSize: 18, fontWeight: 900, color: "#f8fafc", marginTop: 2 }}>{isHe ? currentPage.nameHe : currentPage.nameEn}</h3>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <a href={currentPage.route} target="_blank" rel="noopener noreferrer" className="btn-ghost" style={{ height: 34, padding: "0 12px", fontSize: 12, display: "inline-flex", alignItems: "center", gap: 5 }}><ExternalLink size={13} /> {t("Open Live Page", "צפה בדף החי")}</a>
            <button type="button" onClick={copyUpgradePrompt} style={{ height: 34, padding: "0 12px", borderRadius: 9, background: "rgba(252,196,25,0.14)", border: "1px solid rgba(252,196,25,0.4)", color: "#fcc419", fontSize: 12, fontWeight: 800, display: "inline-flex", alignItems: "center", gap: 5, cursor: "pointer" }}><Copy size={13} /> {t("Copy AI Upgrade Prompt", "העתק פרומפט שדרוג לדף")}</button>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
          <div>
            <label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#cbd5e1", marginBottom: 6 }}>{t("Page Operational Status", "סטטוס תפעולי של הדף")}</label>
            <select value={currentPage.status} onChange={(e) => updateCurrentPage({ status: e.target.value as PageStatusMode })} className="input-dark" style={{ width: "100%" }}>
              <option value="live">{t("Live & Public (Open)", "פעיל ופתוח לכולם (Live)")}</option>
              <option value="approval_required">{t("Admin Approval Gate", "דורש אישור אדמין לפעולות")}</option>
              <option value="upgrade_mode">{t("Upgrade Mode (vNext)", "מצב שדרוג עתידי")}</option>
              <option value="maintenance">{t("Maintenance Mode", "מצב תחזוקה זמנית")}</option>
            </select>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, padding: 12, borderRadius: 12, background: "#0b0f17", border: "1px solid rgba(255,255,255,0.08)" }}>
            <input type="checkbox" checked={currentPage.requireAdminApprovalForActions} onChange={(e) => updateCurrentPage({ requireAdminApprovalForActions: e.target.checked })} style={{ width: 18, height: 18 }} />
            <div>
              <strong style={{ fontSize: 12.5, color: "#fcc419", display: "block" }}>{t("Require Admin Approval for New User Actions", "חייב אישור אדמין לכל פעולה או פרסום בדף זה")}</strong>
              <span style={{ fontSize: 11, color: "#94a3b8" }}>{t("All new submissions route to Moderation Queue first", "כל הוספת תוכן או קישור תעבור דרך תור האישורים של האדמין")}</span>
            </div>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 12 }}>
          <div>
            <label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#cbd5e1", marginBottom: 5 }}>{t("Page Main Title (Hebrew)", "כותרת ראשית לדף (עברית)")}</label>
            <input value={currentPage.customTitleHe} onChange={(e) => updateCurrentPage({ customTitleHe: e.target.value })} className="input-dark" style={{ width: "100%" }} />
          </div>
          <div>
            <label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#cbd5e1", marginBottom: 5 }}>{t("Page Main Title (English)", "כותרת ראשית לדף (אנגלית)")}</label>
            <input value={currentPage.customTitleEn} onChange={(e) => updateCurrentPage({ customTitleEn: e.target.value })} className="input-dark" style={{ width: "100%" }} />
          </div>
          <div>
            <label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#cbd5e1", marginBottom: 5 }}>{t("Page Description / Subtitle (Hebrew)", "תיאור ותת-כותרת (עברית)")}</label>
            <input value={currentPage.customSubtitleHe} onChange={(e) => updateCurrentPage({ customSubtitleHe: e.target.value })} className="input-dark" style={{ width: "100%" }} />
          </div>
          <div>
            <label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#cbd5e1", marginBottom: 5 }}>{t("Page Description / Subtitle (English)", "תיאור ותת-כותרת (אנגלית)")}</label>
            <input value={currentPage.customSubtitleEn} onChange={(e) => updateCurrentPage({ customSubtitleEn: e.target.value })} className="input-dark" style={{ width: "100%" }} />
          </div>
        </div>

        <div style={{ padding: 14, borderRadius: 14, background: "#0b0f17", border: "1px solid rgba(81, 207, 102, 0.25)", display: "flex", flexDirection: "column", gap: 10 }}>
          <strong style={{ fontSize: 13, color: "#51cf66", display: "flex", alignItems: "center", gap: 6 }}><PlusCircle size={15} /> {t("Add Dynamic Content Block / Notice to This Page (No-Code)", "הוספת בלוק תוכן, הודעה או מבצע ייעודי לדף זה (ללא קוד)")}</strong>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 8 }}>
            <input value={newBlockTitle} onChange={(e) => setNewBlockTitle(e.target.value)} placeholder={t("Block badge / title", "כותרת הבלוק (למשל: עדכון חדש)")} className="input-dark" />
            <input value={newBlockBody} onChange={(e) => setNewBlockBody(e.target.value)} placeholder={t("Content text to display on this page...", "תוכן ההודעה או הבלוק שיוצג בדף...")} className="input-dark" />
            <button type="button" onClick={handleAppendContentBlock} style={{ height: 38, borderRadius: 10, background: "rgba(81,207,102,0.16)", border: "1px solid rgba(81,207,102,0.4)", color: "#51cf66", fontSize: 12.5, fontWeight: 800, cursor: "pointer" }}>+ {t("Add Content Block", "הוסף בלוק לדף")}</button>
          </div>
          <input value={currentPage.announcementBannerHe} onChange={(e) => updateCurrentPage({ announcementBannerHe: e.target.value, announcementBannerEn: e.target.value })} placeholder={t("Active page banner / blocks content...", "תוכן הבלוקים הפעילים בדף זה (ניתן לעריכה חופשית)...")} className="input-dark" style={{ width: "100%" }} />
        </div>

        <div style={{ padding: 14, borderRadius: 14, background: "#0b0f17", border: "1px solid rgba(252, 196, 25, 0.25)" }}>
          <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 800, color: "#fcc419", marginBottom: 6 }}><Sparkles size={15} /> {t("Future Page Upgrade Blueprint & Specs", "מפרט תכנון לשדרוגים עתידיים בדף זה")}</label>
          <textarea value={currentPage.upgradeRoadmapNotes} onChange={(e) => updateCurrentPage({ upgradeRoadmapNotes: e.target.value })} rows={2} placeholder={t("Write future upgrade ideas or specs for this page...", "כתוב כאן רעיונות, פיצ׳רים או דרישות שדרוג עתידיות לדף זה...")} className="input-dark" style={{ width: "100%" }} />
        </div>
      </div>
    </div>
  );
}
