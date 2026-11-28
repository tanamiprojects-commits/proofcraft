"use client";

import React, { useState } from "react";
import { Send, MessageCircle, Copy, Eye } from "lucide-react";
import { AffLink } from "@/lib/affiliate-store";

export default function SocialSharePreviewCard({ links, originUrl, isHe, onNotify }: { links: AffLink[]; originUrl: string; isHe: boolean; onNotify: (msg: string) => void }) {
  const [selectedId, setSelectedId] = useState<string>(links[0]?.id || "");
  const [channel, setChannel] = useState<"whatsapp" | "telegram">("whatsapp");

  const activeLink = links.find((l) => l.id === selectedId) || links[0];
  const smartUrl = activeLink ? `${originUrl}/go/${activeLink.slug}` : `${originUrl}/affiliate`;
  const title = activeLink ? activeLink.product_title : (isHe ? "דיל מומלץ ומאומת · Tanami360" : "Verified Smart Deal · Tanami360");
  const summary = activeLink?.product_summary || (isHe ? "נבדק ואומת במערכת ProofCraft & Tanami360 — לחץ לצפייה בהטבה." : "Verified via ProofCraft & Tanami360 — Tap to view live offer.");
  const ogPreviewUrl = `/api/og?title=${encodeURIComponent(title)}&badge=${encodeURIComponent("VERIFIED SMART DEAL")}`;

  const shareText = isHe
    ? `🔥 ${title}\n${summary}\nלצפייה בהטבה המאומתת:\n${smartUrl}`
    : `🔥 ${title}\n${summary}\nCheck verified offer:\n${smartUrl}`;

  const waShareUrl = `https://wa.me{encodeURIComponent(shareText)}`;
  const tgShareUrl = `https://t.me{encodeURIComponent(smartUrl)}&text=${encodeURIComponent(`🔥 ${title} — ${summary}`)}`;

  return (
    <div className="card-surface" style={{ padding: 18, border: "1px solid rgba(56,189,248,0.3)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <Eye size={16} color="#38bdf8" />
          <h3 style={{ fontSize: 15.5, fontWeight: 900, color: "#f8fafc", margin: 0 }}>
            {isHe ? "תצוגה מקדימה חיה לוואטסאפ וטלגרם" : "WhatsApp & Telegram Live Link Preview"}
          </h3>
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          <button type="button" onClick={() => setChannel("whatsapp")} className={channel === "whatsapp" ? "btn-primary" : "btn-ghost"} style={{ width: "auto", height: 32, padding: "0 12px", fontSize: 11.5, background: channel === "whatsapp" ? "#25D366" : undefined, color: channel === "whatsapp" ? "#052e16" : undefined }}>
            <MessageCircle size={13} /> WhatsApp
          </button>
          <button type="button" onClick={() => setChannel("telegram")} className={channel === "telegram" ? "btn-primary" : "btn-ghost"} style={{ width: "auto", height: 32, padding: "0 12px", fontSize: 11.5, background: channel === "telegram" ? "#38bdf8" : undefined, color: channel === "telegram" ? "#0a0b0e" : undefined }}>
            <Send size={13} /> Telegram
          </button>
        </div>
      </div>

      {links.length > 0 && (
        <select value={activeLink?.id || ""} onChange={(e) => setSelectedId(e.target.value)} className="input-dark" style={{ width: "100%", marginBottom: 12, fontSize: 12.5 }}>
          {links.map((lk) => (
            <option key={lk.id} value={lk.id}>{lk.product_title} (/go/{lk.slug})</option>
          ))}
        </select>
      )}

      <div style={{ maxWidth: 440, margin: "0 auto 14px", padding: 12, borderRadius: 14, background: channel === "whatsapp" ? "#0b141a" : "#17212b", border: `1px solid ${channel === "whatsapp" ? "rgba(37,211,102,0.35)" : "rgba(56,189,248,0.35)"}` }}>
        <div style={{ borderRadius: 10, overflow: "hidden", background: channel === "whatsapp" ? "#1f2c34" : "#242f3d", marginBottom: 8, border: "1px solid rgba(255,255,255,0.08)" }}>
          <img src={ogPreviewUrl} alt={title} style={{ width: "100%", height: 150, objectFit: "cover", display: "block" }} />
          <div style={{ padding: "8px 10px" }}>
            <div dir="ltr" style={{ fontSize: 10.5, color: "#94a3b8", textTransform: "uppercase" }}>://tanami360.com</div>
            <div style={{ fontSize: 13, fontWeight: 800, color: "#f8fafc", marginTop: 2 }}>{title}</div>
            <div style={{ fontSize: 11.5, color: "#cbd5e1", marginTop: 2 }}>{summary}</div>
          </div>
        </div>
        <div style={{ fontSize: 12.5, color: "#e2e8f0", whiteSpace: "pre-line", lineHeight: 1.5 }}>{shareText}</div>
      </div>

      <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap" }}>
        <button type="button" onClick={() => { navigator.clipboard?.writeText(shareText); onNotify(isHe ? "הודעת השיתוף הועתקה!" : "Share message copied!"); }} className="btn-ghost" style={{ height: 36, fontSize: 12 }}>
          <Copy size={13} /> {isHe ? "העתק פוסט מוכן" : "Copy Post"}
        </button>
        <a href={waShareUrl} target="_blank" rel="noopener noreferrer" className="btn-primary" style={{ width: "auto", height: 36, padding: "0 14px", fontSize: 12, background: "#25D366", color: "#052e16" }}>
          <MessageCircle size={13} /> {isHe ? "שלח ב-WhatsApp" : "Send on WhatsApp"}
        </a>
        <a href={tgShareUrl} target="_blank" rel="noopener noreferrer" className="btn-primary" style={{ width: "auto", height: 36, padding: "0 14px", fontSize: 12, background: "#38bdf8", color: "#0a0b0e" }}>
          <Send size={13} /> {isHe ? "שתף ב-Telegram" : "Share on Telegram"}
        </a>
      </div>
    </div>
  );
}