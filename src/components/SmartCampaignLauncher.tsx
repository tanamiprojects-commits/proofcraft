"use client";
import React, { useCallback, useEffect, useState } from "react";
import { Rocket, Copy, CheckCircle2, Share2, RefreshCw, ChevronDown, ChevronUp } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useStudioLang } from "@/lib/i18n-engine";

interface Props { userId: string | null; context?: "workspace" | "affiliate"; }
interface TargetOption { id: string; label: string; path: string; badge: string; }

export default function SmartCampaignLauncher({ userId, context = "workspace" }: Props) {
  const { isHe } = useStudioLang();
  const [options, setOptions] = useState<TargetOption[]>([]);
  const [selectedId, setSelectedId] = useState<string>("");
  const [tone, setTone] = useState<"launch" | "value" | "urgent">("launch");
  const [copied, setCopied] = useState<boolean>(false);
  const [syncing, setSyncing] = useState<boolean>(false);
  const [showTechDetails, setShowTechDetails] = useState<boolean>(false);

  const loadTargets = useCallback(async () => {
    setSyncing(true);
    try {
      const dealsList: TargetOption[] = [];
      if (userId) {
        const { data: linksData } = await supabase
          .from("aff_links")
          .select("id, slug, product_title")
          .eq("user_id", userId)
          .order("created_at", { ascending: false })
          .limit(25);
        if (linksData && linksData.length > 0) {
          linksData.forEach((item: { id: string; slug: string; product_title: string }) => {
            dealsList.push({
              id: item.id,
              label: item.product_title || item.slug,
              path: `/go/${item.slug}`,
              badge: isHe ? "דיל" : "Deal",
            });
          });
        }
      }
      const pagesList: TargetOption[] = [
        { id: "store", label: isHe ? "חנות הדילים המלאה שלי" : "My Full Deal Storefront", path: userId ? `/deals/${userId.slice(0, 8)}` : "/feed", badge: isHe ? "חנות" : "Store" },
        { id: "portfolio", label: isHe ? "הפרופיל הציבורי שלי" : "My Public Profile", path: userId ? `/portfolio/${userId.slice(0, 8)}` : "/creators", badge: isHe ? "פרופיל" : "Profile" },
      ];
      const combined = [...dealsList, ...pagesList];
      setOptions(combined);
      setSelectedId((prev) => (combined.some((o) => o.id === prev) ? prev : (combined[0]?.id || "store")));
    } finally { setSyncing(false); }
  }, [userId, isHe]);

  useEffect(() => {
    loadTargets();
    const onSync = () => loadTargets();
    window.addEventListener("proofcraft:sync-now", onSync);
    return () => window.removeEventListener("proofcraft:sync-now", onSync);
  }, [loadTargets]);

  const activeTarget = options.find((o) => o.id === selectedId) || options[0] || { id: "store", label: isHe ? "חנות הדילים המלאה שלי" : "My Full Deal Storefront", path: "/feed", badge: isHe ? "חנות" : "Store" };
  const origin = typeof window !== "undefined" ? window.location.origin : "https://tanami360.com";
  const fullUrl = `${origin}${activeTarget.path}`;

  const buildCopy = () => {
    if (isHe) {
      if (tone === "urgent") return `מבצע לזמן מוגבל! תפסו עכשיו את ${activeTarget.label} במחיר מעולה לפני שייגמר:\n${fullUrl}`;
      if (tone === "value") return `שווה לבדוק וחוסך כסף: ריכזתי עבורכם קישור ישיר ומאומת ל-${activeTarget.label}:\n${fullUrl}`;
      return `המלצה חמה ששווה להכיר! מוזמנים להיכנס ולראות את ${activeTarget.label} בלחיצה:\n${fullUrl}`;
    }
    if (tone === "urgent") return `Limited-time offer! Grab ${activeTarget.label} now before it's gone:\n${fullUrl}`;
    if (tone === "value") return `Smart savings & verified pick: Direct access to ${activeTarget.label}:\n${fullUrl}`;
    return `Top recommendation worth checking out! Explore ${activeTarget.label} in one click:\n${fullUrl}`;
  };

  const campaignText = buildCopy();
  const handleCopy = async () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      await navigator.clipboard.writeText(campaignText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const openShare = (platform: "wa" | "tg" | "fb") => {
    const encodedText = encodeURIComponent(campaignText);
    const encodedUrl = encodeURIComponent(fullUrl);
    const map = { wa: `https://whatsapp.com{encodedText}`, tg: `https://t.me{encodedUrl}&text=${encodedText}`, fb: `https://facebook.com{encodedUrl}` };
    window.open(map[platform], "_blank", "noopener,noreferrer");
  };

  return (
    <div dir={isHe ? "rtl" : "ltr"} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 18 }}>
        <div style={{ background: "rgba(15, 23, 42, 0.7)", padding: 16, borderRadius: 14, border: "1px solid rgba(255,255,255,0.08)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
            <label style={{ fontSize: 13.5, fontWeight: 800, color: "#f8fafc" }}>{isHe ? "1. איזה דיל או עמוד תרצה לפרסם?" : "1. Which deal or page do you want to share?"}</label>
            <button type="button" onClick={loadTargets} disabled={syncing} className="btn-ghost" style={{ height: 28, padding: "0 10px", fontSize: 11.5 }}><RefreshCw size={12} /> <span>{syncing ? (isHe ? "מעדכן..." : "Syncing...") : (isHe ? "רענן רשימה" : "Refresh")}</span></button>
          </div>
          <select value={selectedId} onChange={(e) => setSelectedId(e.target.value)} className="input-dark" style={{ width: "100%", height: 44, fontSize: 13.5 }}>
            {options.map((opt) => (<option key={opt.id} value={opt.id}>{`${opt.badge}: ${opt.label}`}</option>))}
          </select>
        </div>
        <div style={{ background: "rgba(15, 23, 42, 0.7)", padding: 16, borderRadius: 14, border: "1px solid rgba(255,255,255,0.08)" }}>
          <label style={{ display: "block", fontSize: 13.5, fontWeight: 800, color: "#f8fafc", marginBottom: 8 }}>{isHe ? "2. בחר סגנון פנייה לקהל" : "2. Choose your message style"}</label>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {([{ id: "launch", he: "המלצה חמה", en: "Top Pick" }, { id: "value", he: "חיסכון ומחיר משתלם", en: "Best Value" }, { id: "urgent", he: "מבצע לזמן מוגבל", en: "Limited Offer" }] as const).map((item) => (
              <button key={item.id} type="button" onClick={() => setTone(item.id)} className={tone === item.id ? "btn-primary" : "btn-ghost"} style={{ height: 42, padding: "0 14px", fontSize: 13, flex: "1 1 auto" }}>{isHe ? item.he : item.en}</button>
            ))}
          </div>
        </div>
      </div>
      <div style={{ background: "#0b0f17", padding: 18, borderRadius: 14, border: "1px solid rgba(81, 207, 102, 0.35)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 10 }}>
          <span style={{ fontSize: 13.5, fontWeight: 800, color: "#51cf66", display: "flex", alignItems: "center", gap: 6 }}><Rocket size={15} /> {isHe ? "3. הפוסט שלך מוכן להעתקה ושיתוף:" : "3. Your post is ready to copy & share:"}</span>
          <span style={{ fontSize: 12, color: "#94a3b8" }}>{isHe ? "כולל קישור מעקב מאומת" : "Includes verified tracking link"}</span>
        </div>
        <div style={{ background: "rgba(15, 23, 42, 0.9)", padding: 14, borderRadius: 10, border: "1px solid rgba(255,255,255,0.08)", fontSize: 14, color: "#f1f5f9", lineHeight: 1.65, whiteSpace: "pre-line", marginBottom: 14 }}>{campaignText}</div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button type="button" onClick={handleCopy} className="btn-primary" style={{ flex: "2 1 200px", height: 44, fontSize: 14, background: copied ? "#51cf66" : undefined, color: copied ? "#0b0f17" : undefined }}>
            {copied ? <><CheckCircle2 size={16} /> {isHe ? "הפוסט הועתק! הדבק עכשיו" : "Copied! Paste anywhere"}</> : <><Copy size={16} /> {isHe ? "העתק פוסט מלא בלחיצה" : "Copy Full Post"}</>}
          </button>
          <button type="button" onClick={() => openShare("wa")} className="btn-ghost" style={{ flex: "1 1 130px", height: 44, fontSize: 13.5, borderColor: "rgba(37, 211, 102, 0.4)", color: "#4ade80" }}><Share2 size={15} /> {isHe ? "שלח בוואטסאפ" : "WhatsApp"}</button>
          <button type="button" onClick={() => openShare("fb")} className="btn-ghost" style={{ flex: "1 1 130px", height: 44, fontSize: 13.5 }}><Share2 size={15} /> {isHe ? "שתף בפייסבוק" : "Facebook"}</button>
          <button type="button" onClick={() => openShare("tg")} className="btn-ghost" style={{ flex: "1 1 130px", height: 44, fontSize: 13.5 }}><Share2 size={15} /> {isHe ? "שלח בטלגרם" : "Telegram"}</button>
        </div>
        <div style={{ marginTop: 14, paddingTop: 10, borderTop: "1px solid rgba(255,255,255,0.06)" }}>
          <button type="button" onClick={() => setShowTechDetails((v) => !v)} style={{ background: "none", border: "none", color: "#94a3b8", fontSize: 12, cursor: "pointer", display: "flex", alignItems: "center", gap: 4, padding: 0 }}>
            {showTechDetails ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            {isHe ? "פרטי קישור טכניים למתקדמים" : "Technical link details"}
          </button>
          {showTechDetails && (<div dir="ltr" style={{ marginTop: 8, fontSize: 12, color: "#64748b", fontFamily: "monospace", wordBreak: "break-all" }}>Tracking URL: {fullUrl} | Context: {context}</div>)}
        </div>
      </div>
    </div>
  );
}