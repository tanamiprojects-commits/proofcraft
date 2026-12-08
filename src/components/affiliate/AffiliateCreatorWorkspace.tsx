"use client";
import React, { useState } from "react";
import { Store, Link2, ExternalLink, Plus, Eye, CheckCircle2, Compass, Sparkles, Megaphone, Copy, ArrowLeft, ArrowRight, MousePointerClick, ShieldCheck } from "lucide-react";
import { AffClick, AffLink, AffNetwork, AffUserAccount } from "@/lib/affiliate-store";

interface Props {
  isHe: boolean;
  userEmail: string;
  accounts: AffUserAccount[];
  networks: AffNetwork[];
  links: AffLink[];
  clicks: AffClick[];
  publishedIds: Record<string, boolean>;
  activeStage: 1 | 2 | 3 | 4;
  originUrl: string;
  onGoStage: (st: 1 | 2 | 3 | 4) => void;
  onSelectNetworkForLink: (slug: string) => void;
  onInspectLink: (lk: AffLink) => void;
  onPublishLink: (lk: AffLink) => void;
  onNotify: (msg: string) => void;
}

const PORTAL_URLS: Record<string, string> = {
  aliexpress: "https://aliexpress.com",
  amazon: "https://amazon.com",
  temu: "https://temu.com",
  ebay: "https://ebay.com",
  israel_local: "https://wesell.co.il",
};

export default function AffiliateCreatorWorkspace({
  isHe, userEmail, accounts, networks, links, clicks, publishedIds, activeStage, originUrl,
  onGoStage, onSelectNetworkForLink, onInspectLink, onPublishLink, onNotify
}: Props) {
  const [tab, setTab] = useState<"overview" | "networks" | "store" | "guide">("overview");
  const ArrowIcon = isHe ? ArrowLeft : ArrowRight;
  const totalClicks = clicks.length;
  const publishedCount = links.filter((l) => publishedIds[l.id]).length;
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12, marginBottom: 18 }}>
          {verifiedAccounts.length > 0 ? verifiedAccounts.map((acc) => {
            const net = networks.find((n) => n.slug === acc.network_slug);
            const portalUrl = net?.signup_url || "#";
            return (
              <div key={acc.id} style={{ background: "#131a26", border: "1px solid rgba(81,207,102,0.35)", borderRadius: 16, padding: 14, display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 10 }}>
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6 }}>
                    <strong style={{ fontSize: 14, color: "#f8fafc" }}>{net ? (isHe ? net.name_he : net.name_en) : acc.network_slug}</strong>
                    <span style={{ fontSize: 10.5, fontWeight: 800, background: "rgba(81,207,102,0.16)", color: "#51cf66", padding: "2px 8px", borderRadius: 999 }}>{isHe ? "מחובר" : "Active"}</span>
                  </div>
                  <div style={{ fontSize: 11.5, color: "#94a3b8", marginTop: 4, fontFamily: "monospace" }}>ID: {acc.affiliate_tag}</div>
                </div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <a href={portalUrl} target="_blank" rel="noopener noreferrer" style={{ flex: 1, textAlign: "center", textDecoration: "none", background: "rgba(56,189,248,0.15)", border: "1px solid rgba(56,189,248,0.4)", color: "#7dd3fc", padding: "7px 10px", borderRadius: 10, fontSize: 11.5, fontWeight: 700 }}>
                    {isHe ? "מצא מוצר רווחי ↗" : "Find Products ↗"}
                  </a>
                  <button type="button" onClick={() => onNewLinkForNet(acc.network_slug)} style={{ flex: 1, background: "#0284c7", border: "none", color: "#fff", padding: "7px 10px", borderRadius: 10, fontSize: 11.5, fontWeight: 800, cursor: "pointer" }}>
                    {isHe ? "+ הדבק קישור" : "+ Add Link"}
                  </button>
                </div>
              </div>
            );
          }) : (
            <div style={{ gridColumn: "1 / -1", background: "#131a26", border: "1px dashed rgba(252,196,25,0.45)", borderRadius: 16, padding: 16, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
              <div>
                <div style={{ fontSize: 14, fontWeight: 800, color: "#fde047" }}>{isHe ? "עדיין לא חיברת רשת שותפים ראשונה (מומלץ: AliExpress)" : "No affiliate network connected yet"}</div>
                <div style={{ fontSize: 12.5, color: "#cbd5e1", marginTop: 2 }}>{isHe ? "הירשם בחינם תוך 2 דקות, שמור את ה-Tag שלך והתחל להרוויח עמלה מכל קישור." : "Sign up free in 2 mins, save your tag, and earn commissions."}</div>
              </div>
              <button type="button" onClick={() => onJumpStage(1)} style={{ background: "#eab308", color: "#0b0f17", border: "none", padding: "10px 16px", borderRadius: 12, fontWeight: 900, fontSize: 12.5, cursor: "pointer" }}>
                {isHe ? "בחר רשת והתחל ←" : "Pick Network →"}
              </button>
            </div>
          )}
        </div>

        <div style={{ background: "#131a26", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 18, padding: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
            <div>
              <h3 style={{ fontSize: 15, fontWeight: 900, color: "#f8fafc", margin: 0 }}>{isHe ? "הקישורים וחנות הדילים שלי (מעקב ופעולות מהירות)" : "My Links & Deal Storefront"}</h3>
              <p style={{ fontSize: 12, color: "#94a3b8", margin: "2px 0 0" }}>{isHe ? "כל קישור שתיצור מופיע כאן עם קישור מעקב מקוצר, דף דיל ציבורי ופרסום לפיד." : "Every link you create appears here with click tracking, public deal page, and feed publishing."}</p>
            </div>
            <button type="button" onClick={() => onJumpStage(3)} style={{ background: "rgba(151,117,250,0.2)", border: "1px solid rgba(151,117,250,0.45)", color: "#e9d5ff", padding: "7px 14px", borderRadius: 10, fontSize: 12, fontWeight: 800, cursor: "pointer" }}>
              {isHe ? "+ צור קישור שיתופי חדש" : "+ Create New Link"}
            </button>
          </div>
          {links.length > 0 ? (
            <div style={{ display: "grid", gap: 10 }}>
              {links.slice(0, 8).map((lk) => {
                const cnt = clicks.filter((c) => c.link_id === lk.id).length;
                const isPub = Boolean(publishedIds[lk.id]);
                const smartUrl = `${originUrl}/go/${lk.slug}`;
                const dealUrl = `/affiliate/deal/${lk.slug}`;
                return (
                  <div key={lk.id} style={{ background: "#0b0f17", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 14, padding: 12, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
                    <div style={{ minWidth: 200, flex: 1 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                        <strong style={{ fontSize: 13.5, color: "#f8fafc" }}>{lk.title}</strong>
                        <span style={{ fontSize: 11, background: "rgba(56,189,248,0.14)", color: "#7dd3fc", padding: "2px 8px", borderRadius: 999, fontWeight: 700 }}>{cnt} {isHe ? "הקלקות" : "clicks"}</span>
                        {isPub && <span style={{ fontSize: 11, background: "rgba(81,207,102,0.16)", color: "#51cf66", padding: "2px 8px", borderRadius: 999, fontWeight: 700 }}>{isHe ? "מפורסם בפיד" : "In Feed"}</span>}
                      </div>
                      <div style={{ fontSize: 11.5, color: "#94a3b8", marginTop: 3 }}>{smartUrl}</div>
                    </div>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      <button type="button" onClick={() => onCopy(smartUrl)} style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.16)", color: "#f8fafc", padding: "6px 10px", borderRadius: 9, fontSize: 11.5, fontWeight: 700, cursor: "pointer" }}>{isHe ? "העתק קישור" : "Copy"}</button>
                      <a href={dealUrl} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none", background: "rgba(252,196,25,0.15)", border: "1px solid rgba(252,196,25,0.4)", color: "#fde047", padding: "6px 10px", borderRadius: 9, fontSize: 11.5, fontWeight: 700 }}>{isHe ? "דף דיל ↗" : "Deal Page ↗"}</a>
                      <button type="button" onClick={() => onPublishFeed(lk)} style={{ background: isPub ? "rgba(81,207,102,0.18)" : "#16a34a", border: "none", color: "#fff", padding: "6px 11px", borderRadius: 9, fontSize: 11.5, fontWeight: 800, cursor: "pointer" }}>{isPub ? (isHe ? "הקפץ בפיד" : "Boost") : (isHe ? "פרסם בפיד" : "Publish")}</button>
                      <button type="button" onClick={() => onOpen360(lk)} style={{ background: "rgba(151,117,250,0.2)", border: "1px solid rgba(151,117,250,0.45)", color: "#e9d5ff", padding: "6px 10px", borderRadius: 9, fontSize: 11.5, fontWeight: 700, cursor: "pointer" }}>{isHe ? "ניהול 360°" : "360°"}</button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div style={{ textAlign: "center", padding: "16px 10px", color: "#94a3b8", fontSize: 13 }}>
              {isHe ? "עדיין לא יצרת קישור שיתופי. לחץ על '+ צור קישור שיתופי חדש' והדבק קישור מוצר מ-AliExpress או Amazon." : "No links yet. Click '+ Create New Link' to paste your first product link."}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}