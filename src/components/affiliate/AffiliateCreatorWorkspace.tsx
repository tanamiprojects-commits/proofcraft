"use client";
import React, { useState } from "react";
import { AffClick, AffLink, AffNetwork, AffUserAccount } from "@/lib/affiliate-store";

interface Props {
  isHe: boolean;
  userEmail: string;
  networks: AffNetwork[];
  accounts: AffUserAccount[];
  links: AffLink[];
  clicks: AffClick[];
  publishedIds: Record<string, boolean>;
  originUrl: string;
  onJumpStage: (st: 1 | 2 | 3 | 4) => void;
  onNewLinkForNet: (slug: string) => void;
  onCopy: (txt: string) => void;
  onPublishFeed: (lk: AffLink) => void;
  onOpen360: (lk: AffLink) => void;
  onOpenGuide: () => void;
}

export default function AffiliateCreatorWorkspace(props: Props) {
  const { isHe, userEmail, networks, accounts, links, clicks, publishedIds, originUrl, onJumpStage, onNewLinkForNet, onCopy, onPublishFeed, onOpen360, onOpenGuide } = props;
  const [dailyClicks, setDailyClicks] = useState(40);
  const [showSim, setShowSim] = useState(false);

  const verifiedAccounts = accounts.filter((a) => a.is_verified);
  const totalClicks = links.reduce((sum, l) => sum + (Number(l.click_count) || 0), 0) || clicks.length;
  const publishedCount = links.filter((l) => Boolean(publishedIds[l.id])).length;
  const estMonthlyUsd = Math.round(dailyClicks * 30 * 0.04 * 6.5);

  const nextStep = verifiedAccounts.length === 0
    ? { titleHe: "שלב 1 מתוך 4: חבר רשת שותפים ראשונה (ללא עלות)", titleEn: "Step 1/4: Connect your first affiliate network", descHe: "בחר רשת מומלצת למתחילים כמו AliExpress (אישור מיידי תוך 2 דקות) כדי לקבל מזהה שותף שמזכה אותך בעמלות.", descEn: "Pick AliExpress for instant 2-minute approval and get your affiliate tracking ID.", btnHe: "בחר רשת והירשם כעת ←", btnEn: "Pick Network →", action: () => onJumpStage(1) }
    : links.length === 0
    ? { titleHe: "שלב 2 מתוך 4: צור את הקישור השיתופי הראשון שלך", titleEn: "Step 2/4: Create your first affiliate link", descHe: "מצא מוצר מבוקש ברשת שחיברת, העתק את הקישור שלו והדבק אותו כאן כדי ליצור דף דיל וקישור מעקב חכם.", descEn: "Find a trending product in your network and paste its URL here to build a smart deal page.", btnHe: "+ הוסף מוצר ראשון ←", btnEn: "+ Add First Product →", action: () => onJumpStage(3) }
    : publishedCount === 0
    ? { titleHe: "שלב 3 מתוך 4: פרסם את הדיל שלך לפיד הציבורי בחינם", titleEn: "Step 3/4: Publish your deal to the live feed", descHe: "יש לך קישור מוכן! לחץ על 'פרסם בפיד' ליד המוצר למטה כדי לחשוף אותו לגולשים ולהתחיל לצבור הקלקות.", descEn: "Click 'Publish' on your link below so visitors discover your deal immediately.", btnHe: "פרסם את המוצר הראשון עכשיו", btnEn: "Publish First Deal Now", action: () => onPublishFeed(links[0]) }
    : { titleHe: "שלב 4 מתוך 4: הפץ ברשתות והגדל את תיק הנכסים שלך", titleEn: "Step 4/4: Distribute & scale your link portfolio", descHe: "העתק פוסט מכירה מוכן לוואטסאפ/פייסבוק או הוסף מוצרים נוספים לתיק כדי להכפיל את ההקלקות היומיות.", descEn: "Copy ready-made social posts or add more products to grow your daily traffic.", btnHe: "פתח משגר הפצה וקמפיינים ←", btnEn: "Open Campaign Launcher →", action: () => onJumpStage(4) };

  const exportCsv = () => {
    const rows = [["Title", "Network", "Slug", "Clicks", "Published", "SmartURL"]];
    links.forEach((l) => rows.push([`"${(l.product_title || l.slug).replace(/"/g, '""')}"`, l.network_slug, l.slug, String(l.click_count || 0), publishedIds[l.id] ? "Yes" : "No", `${originUrl}/go/${l.slug}`]));
    const blob = new Blob(["\uFEFF" + rows.map((r) => r.join(",")).join("\n")], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "my-affiliate-portfolio.csv";
    a.click();
  };
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12, marginBottom: 18 }}>
          {verifiedAccounts.length > 0 ? verifiedAccounts.map((acc) => {
            const net = networks.find((n) => n.slug === acc.network_slug);
            const tag = (acc as unknown as Record<string, string>).affiliate_tag || (acc as unknown as Record<string, string>).tag || (acc as unknown as Record<string, string>).tracking_id || acc.network_slug;
            return (
              <div key={acc.id} style={{ background: "#131a26", border: "1px solid rgba(81,207,102,0.35)", borderRadius: 16, padding: 14, display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 10 }}>
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6 }}>
                    <strong style={{ fontSize: 14, color: "#f8fafc" }}>{net ? (isHe ? net.name_he : net.name_en) : acc.network_slug}</strong>
                    <span style={{ fontSize: 10.5, fontWeight: 800, background: "rgba(81,207,102,0.16)", color: "#51cf66", padding: "2px 8px", borderRadius: 999 }}>{isHe ? "מחובר" : "Active"}</span>
                  </div>
                  <div style={{ fontSize: 11.5, color: "#94a3b8", marginTop: 4, fontFamily: "monospace" }}>ID: {tag}</div>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <a href={net?.signup_url || "#"} target="_blank" rel="noopener noreferrer" style={{ flex: 1, textAlign: "center", textDecoration: "none", background: "rgba(56,189,248,0.15)", border: "1px solid rgba(56,189,248,0.4)", color: "#7dd3fc", padding: "7px 8px", borderRadius: 10, fontSize: 11.5, fontWeight: 700 }}>{isHe ? "מצא מוצר ↗" : "Find Product ↗"}</a>
                  <button type="button" onClick={() => onNewLinkForNet(acc.network_slug)} style={{ flex: 1, background: "#0284c7", border: "none", color: "#fff", padding: "7px 8px", borderRadius: 10, fontSize: 11.5, fontWeight: 800, cursor: "pointer" }}>{isHe ? "+ הדבק קישור" : "+ Add Link"}</button>
                </div>
              </div>
            );
          }) : (
            <div style={{ gridColumn: "1 / -1", background: "#131a26", border: "1px dashed rgba(252,196,25,0.45)", borderRadius: 16, padding: 14, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
              <div>
                <div style={{ fontSize: 14, fontWeight: 800, color: "#fde047" }}>{isHe ? "עדיין לא חיברת רשת שותפים ראשונה (מומלץ: AliExpress)" : "No affiliate network connected yet"}</div>
                <div style={{ fontSize: 12, color: "#cbd5e1" }}>{isHe ? "הירשם בחינם תוך 2 דקות, שמור את ה-ID שלך והתחל להרוויח עמלה מכל קישור." : "Sign up free in 2 mins and save your affiliate ID."}</div>
              </div>
              <button type="button" onClick={() => onJumpStage(1)} style={{ background: "#eab308", color: "#0b0f17", border: "none", padding: "9px 14px", borderRadius: 12, fontWeight: 900, fontSize: 12.5, cursor: "pointer" }}>{isHe ? "בחר רשת והתחל ←" : "Pick Network →"}</button>
            </div>
          )}
        </div>

        <div style={{ background: "#131a26", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 18, padding: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
            <div>
              <h3 style={{ fontSize: 15, fontWeight: 900, color: "#f8fafc", margin: 0 }}>{isHe ? "הקישורים וחנות הדילים שלי" : "My Links & Deal Storefront"}</h3>
              <p style={{ fontSize: 12, color: "#94a3b8", margin: "2px 0 0" }}>{isHe ? "מעקב הקלקות בזמן אמת, דף דיל ציבורי ופרסום מהיר לפיד." : "Real-time click tracking, public deal page, and feed publishing."}</p>
            </div>
            <button type="button" onClick={() => onJumpStage(3)} style={{ background: "rgba(151,117,250,0.2)", border: "1px solid rgba(151,117,250,0.45)", color: "#e9d5ff", padding: "7px 14px", borderRadius: 10, fontSize: 12, fontWeight: 800, cursor: "pointer" }}>{isHe ? "+ קישור חדש" : "+ New Link"}</button>
          </div>
          {links.length > 0 ? (
            <div style={{ display: "grid", gap: 10 }}>
              {links.slice(0, 8).map((lk) => {
                const cnt = clicks.filter((c) => c.link_id === lk.id).length;
                const isPub = Boolean(publishedIds[lk.id]);
                const smartUrl = `${originUrl}/go/${lk.slug}`;
                const title = lk.product_title || (lk as unknown as Record<string, string>).title || lk.slug;
                return (
                  <div key={lk.id} style={{ background: "#0b0f17", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 14, padding: 12, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
                    <div style={{ minWidth: 180, flex: 1 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                        <strong style={{ fontSize: 13.5, color: "#f8fafc" }}>{title}</strong>
                        <span style={{ fontSize: 11, background: "rgba(56,189,248,0.14)", color: "#7dd3fc", padding: "2px 8px", borderRadius: 999, fontWeight: 700 }}>{cnt} {isHe ? "הקלקות" : "clicks"}</span>
                        {isPub && <span style={{ fontSize: 11, background: "rgba(81,207,102,0.16)", color: "#51cf66", padding: "2px 8px", borderRadius: 999, fontWeight: 700 }}>{isHe ? "בפיד" : "In Feed"}</span>}
                      </div>
                      <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 3 }}>{smartUrl}</div>
                    </div>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      <button type="button" onClick={() => onCopy(smartUrl)} style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.16)", color: "#f8fafc", padding: "6px 10px", borderRadius: 9, fontSize: 11.5, fontWeight: 700, cursor: "pointer" }}>{isHe ? "העתק" : "Copy"}</button>
                      <a href={`/affiliate/deal/${lk.slug}`} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none", background: "rgba(252,196,25,0.15)", border: "1px solid rgba(252,196,25,0.4)", color: "#fde047", padding: "6px 10px", borderRadius: 9, fontSize: 11.5, fontWeight: 700 }}>{isHe ? "דף דיל ↗" : "Deal ↗"}</a>
                      <button type="button" onClick={() => onPublishFeed(lk)} style={{ background: isPub ? "rgba(81,207,102,0.18)" : "#16a34a", border: "none", color: "#fff", padding: "6px 10px", borderRadius: 9, fontSize: 11.5, fontWeight: 800, cursor: "pointer" }}>{isPub ? (isHe ? "הקפץ" : "Boost") : (isHe ? "פרסם" : "Publish")}</button>
                      <button type="button" onClick={() => onOpen360(lk)} style={{ background: "rgba(151,117,250,0.2)", border: "1px solid rgba(151,117,250,0.45)", color: "#e9d5ff", padding: "6px 10px", borderRadius: 9, fontSize: 11.5, fontWeight: 700, cursor: "pointer" }}>360°</button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div style={{ textAlign: "center", padding: "14px 10px", color: "#94a3b8", fontSize: 13 }}>
              {isHe ? "עדיין לא יצרת קישור שיתופי. לחץ על '+ קישור חדש' והדבק קישור מ-AliExpress או Amazon." : "No links yet. Click '+ New Link' to paste your first product link."}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}