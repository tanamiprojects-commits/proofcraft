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
  const [dailyClicks, setDailyClicks] = useState(25);
  const [avgOrder, setAvgOrder] = useState(140);
  const [simOpen, setSimOpen] = useState(false);
  const [postLinkId, setPostLinkId] = useState<string | null>(null);

  const verifiedAccounts = accounts.filter((a) => a.is_verified);
  const totalClicks = clicks.length;
  const pubCount = Object.values(publishedIds).filter(Boolean).length;

  const stepsDone = [
    verifiedAccounts.length > 0,
    links.length > 0,
    pubCount > 0,
    totalClicks > 0,
  ].filter(Boolean).length;
  const progressPct = stepsDone * 25;

  const nextAction =
    verifiedAccounts.length === 0
      ? { title: isHe ? "צעד 1 מתוך 4: חבר רשת שותפים חינמית (מומלץ: AliExpress)" : "Step 1/4: Connect your first free network", cta: isHe ? "חבר רשת עכשיו ←" : "Connect Network →", run: () => onJumpStage(1) }
      : links.length === 0
      ? { title: isHe ? "צעד 2 מתוך 4: הדבק קישור מוצר ראשון וצור קישור חכם" : "Step 2/4: Create your first smart product link", cta: isHe ? "+ צור קישור ראשון" : "+ Create First Link", run: () => onJumpStage(3) }
      : pubCount === 0
      ? { title: isHe ? "צעד 3 מתוך 4: פרסם קישור לפיד הדילים כדי לקבל חשיפה חינם" : "Step 3/4: Publish a deal to the live feed", cta: isHe ? "פרסם לפיד עכשיו" : "Publish to Feed", run: () => onPublishFeed(links[0]) }
      : { title: isHe ? "צעד 4 מתוך 4: העתק פוסט מכירה מוכן ושתף בוואטסאפ או בפייסבוק" : "Step 4/4: Copy a ready-made post and share", cta: isHe ? "פתח מחולל פוסטים" : "Open Post Generator", run: () => setPostLinkId(links[0].id) };

  const estMonthly = Math.round(dailyClicks * 30 * 0.035 * avgOrder * 0.08);

  const exportCsv = () => {
    const rows = [["Title", "Network", "SmartLink", "Clicks", "Published"]];
    links.forEach((lk) => {
      const title = (lk.product_title || lk.slug).replace(/,/g, " ");
      const cnt = clicks.filter((c) => c.link_id === lk.id).length;
      rows.push([title, lk.network_slug, `${originUrl}/go/${lk.slug}`, String(cnt), publishedIds[lk.id] ? "Yes" : "No"]);
    });
    const csv = "\uFEFF" + rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "tanami360-affiliate-portfolio.csv";
    a.click();
  };
  return (
    <section style={{ marginBottom: 22 }}>
      <div style={{ background: "linear-gradient(145deg, rgba(36,129,204,0.16) 0%, rgba(19,26,38,0.98) 60%)", border: "1px solid rgba(56,189,248,0.35)", borderRadius: 22, padding: 20 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 14 }}>
          <div>
            <span style={{ fontSize: 11, fontWeight: 800, color: "#7dd3fc", background: "rgba(56,189,248,0.14)", padding: "4px 10px", borderRadius: 999 }}>
              {isHe ? "המשרד האישי שלי · ניהול הכנסות מקישורים" : "MY CREATOR WORKSPACE"}
            </span>
            <h2 style={{ fontSize: 20, fontWeight: 900, color: "#f8fafc", margin: "6px 0 2px" }}>
              {isHe ? "מרכז השליטה, הרשתות וחנות הדילים שלך" : "Your Networks, Links & Deal Storefront"}
            </h2>
            <p style={{ fontSize: 12.5, color: "#cbd5e1", margin: 0 }}>
              {userEmail ? `${isHe ? "מחובר כ-" : "Signed in as "}${userEmail}` : (isHe ? "בצע כל שלב לפי הסדר — המערכת תנחה אותך אוטומטית." : "Follow each step — the system guides you automatically.")}
            </p>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button type="button" onClick={onOpenGuide} style={{ background: "rgba(252,196,25,0.16)", border: "1px solid rgba(252,196,25,0.45)", color: "#fde047", padding: "8px 12px", borderRadius: 12, fontSize: 12, fontWeight: 800, cursor: "pointer" }}>{isHe ? "מדריך למתחילים" : "Guide"}</button>
            <button type="button" onClick={() => setSimOpen(!simOpen)} style={{ background: "rgba(151,117,250,0.18)", border: "1px solid rgba(151,117,250,0.45)", color: "#e9d5ff", padding: "8px 12px", borderRadius: 12, fontSize: 12, fontWeight: 800, cursor: "pointer" }}>{isHe ? "מחשבון רווחים" : "Earnings Calc"}</button>
            {links.length > 0 && <button type="button" onClick={exportCsv} style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.2)", color: "#f8fafc", padding: "8px 12px", borderRadius: 12, fontSize: 12, fontWeight: 700, cursor: "pointer" }}>{isHe ? "ייצוא CSV" : "Export CSV"}</button>}
            <button type="button" onClick={() => onJumpStage(3)} style={{ background: "#16a34a", border: "none", color: "#fff", padding: "8px 15px", borderRadius: 12, fontSize: 12.5, fontWeight: 800, cursor: "pointer" }}>{isHe ? "+ הוסף קישור" : "+ Add Link"}</button>
          </div>
        </div>

        <div style={{ background: "#0b0f17", border: "1px solid rgba(81,207,102,0.35)", borderRadius: 16, padding: 14, marginBottom: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 8 }}>
            <div style={{ fontSize: 13, fontWeight: 800, color: "#f8fafc" }}>{nextAction.title}</div>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontSize: 12, fontWeight: 900, color: "#51cf66" }}>{progressPct}% {isHe ? "הושלם" : "Complete"}</span>
              <button type="button" onClick={nextAction.run} style={{ background: "#51cf66", color: "#0b0f17", border: "none", padding: "6px 12px", borderRadius: 9, fontSize: 12, fontWeight: 900, cursor: "pointer" }}>{nextAction.cta}</button>
            </div>
          </div>
          <div style={{ height: 7, background: "rgba(255,255,255,0.08)", borderRadius: 999, overflow: "hidden" }}>
            <div style={{ width: `${progressPct}%`, height: "100%", background: "linear-gradient(90deg, #38bdf8, #51cf66)", transition: "width 0.3s ease" }} />
          </div>
        </div>

        {simOpen && (
          <div style={{ background: "#131a26", border: "1px solid rgba(151,117,250,0.45)", borderRadius: 16, padding: 16, marginBottom: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <strong style={{ fontSize: 14, color: "#e9d5ff" }}>{isHe ? "סימולטור הכנסות צפוי מקישורים שיתופיים" : "Affiliate Earnings Simulator"}</strong>
              <span style={{ fontSize: 16, fontWeight: 900, color: "#51cf66" }}>~{estMonthly.toLocaleString()} ₪ / {isHe ? "חודש" : "mo"}</span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 14, fontSize: 12, color: "#cbd5e1" }}>
              <label>
                {isHe ? `כמות הקלקות יומית: ${dailyClicks}` : `Daily clicks: ${dailyClicks}`}
                <input type="range" min={5} max={300} value={dailyClicks} onChange={(e) => setDailyClicks(Number(e.target.value))} style={{ width: "100%", marginTop: 4 }} />
              </label>
              <label>
                {isHe ? `מחיר מוצר ממוצע: ${avgOrder} ₪` : `Avg product price: ₪${avgOrder}`}
                <input type="range" min={30} max={800} step={10} value={avgOrder} onChange={(e) => setAvgOrder(Number(e.target.value))} style={{ width: "100%", marginTop: 4 }} />
              </label>
            </div>
          </div>
        )}

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12, marginBottom: 18 }}>
          {verifiedAccounts.length > 0 ? verifiedAccounts.map((acc) => {
            const net = networks.find((n) => n.slug === acc.network_slug);
            const tag = (acc as unknown as Record<string, string>).affiliate_tag || (acc as unknown as Record<string, string>).tag || acc.network_slug;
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
                <div style={{ fontSize: 12, color: "#cbd5e1" }}>{isHe ? "הירשם בחינם תוך 2 דקות, שמור את ה-ID שלך והתחל להרוויח עמלה." : "Sign up free in 2 mins and save your affiliate ID."}</div>
              </div>
              <button type="button" onClick={() => onJumpStage(1)} style={{ background: "#eab308", color: "#0b0f17", border: "none", padding: "9px 14px", borderRadius: 12, fontWeight: 900, fontSize: 12.5, cursor: "pointer" }}>{isHe ? "בחר רשת ←" : "Pick Network →"}</button>
            </div>
          )}
        </div>
        <div style={{ background: "#131a26", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 18, padding: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
            <div>
              <h3 style={{ fontSize: 15, fontWeight: 900, color: "#f8fafc", margin: 0 }}>{isHe ? "הקישורים וחנות הדילים שלי" : "My Links & Deal Storefront"}</h3>
              <p style={{ fontSize: 12, color: "#94a3b8", margin: "2px 0 0" }}>{isHe ? "לחץ על 'כתוב פוסט' ליד כל מוצר כדי להעתיק נוסח מכירה מוכן לוואטסאפ או לפייסבוק." : "Click 'Write Post' next to any product for ready-to-share copy."}</p>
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
                const isPostOpen = postLinkId === lk.id;
                const waText = isHe ? `🔥 דיל שווה שמצאתי עכשיו: ${title}\nבמחיר משתלם במיוחד! לצפייה והזמנה מהירה:\n${smartUrl}` : `🔥 Hot deal found: ${title}\nCheck it out here:\n${smartUrl}`;
                const fbText = isHe ? `הרבה שאלו איפה מוצאים ${title} במחיר הוגן — בדקתי וריכזתי לכם קישור ישיר להזמנה בטוחה 👇\n${smartUrl}` : `Looking for ${title}? Here is the direct verified deal link 👇\n${smartUrl}`;
                return (
                  <div key={lk.id} style={{ background: "#0b0f17", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 14, padding: 12 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
                      <div style={{ minWidth: 180, flex: 1 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                          <strong style={{ fontSize: 13.5, color: "#f8fafc" }}>{title}</strong>
                          <span style={{ fontSize: 11, background: "rgba(56,189,248,0.14)", color: "#7dd3fc", padding: "2px 8px", borderRadius: 999, fontWeight: 700 }}>{cnt} {isHe ? "הקלקות" : "clicks"}</span>
                          {isPub && <span style={{ fontSize: 11, background: "rgba(81,207,102,0.16)", color: "#51cf66", padding: "2px 8px", borderRadius: 999, fontWeight: 700 }}>{isHe ? "בפיד" : "In Feed"}</span>}
                        </div>
                        <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 3 }}>{smartUrl}</div>
                      </div>
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                        <button type="button" onClick={() => setPostLinkId(isPostOpen ? null : lk.id)} style={{ background: "rgba(56,189,248,0.18)", border: "1px solid rgba(56,189,248,0.45)", color: "#7dd3fc", padding: "6px 10px", borderRadius: 9, fontSize: 11.5, fontWeight: 800, cursor: "pointer" }}>{isHe ? "כתוב פוסט" : "Write Post"}</button>
                        <button type="button" onClick={() => onCopy(smartUrl)} style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.16)", color: "#f8fafc", padding: "6px 10px", borderRadius: 9, fontSize: 11.5, fontWeight: 700, cursor: "pointer" }}>{isHe ? "העתק" : "Copy"}</button>
                        <a href={`/affiliate/deal/${lk.slug}`} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none", background: "rgba(252,196,25,0.15)", border: "1px solid rgba(252,196,25,0.4)", color: "#fde047", padding: "6px 10px", borderRadius: 9, fontSize: 11.5, fontWeight: 700 }}>{isHe ? "דף דיל ↗" : "Deal ↗"}</a>
                        <button type="button" onClick={() => onPublishFeed(lk)} style={{ background: isPub ? "rgba(81,207,102,0.18)" : "#16a34a", border: "none", color: "#fff", padding: "6px 10px", borderRadius: 9, fontSize: 11.5, fontWeight: 800, cursor: "pointer" }}>{isPub ? (isHe ? "הקפץ" : "Boost") : (isHe ? "פרסם" : "Publish")}</button>
                        <button type="button" onClick={() => onOpen360(lk)} style={{ background: "rgba(151,117,250,0.2)", border: "1px solid rgba(151,117,250,0.45)", color: "#e9d5ff", padding: "6px 10px", borderRadius: 9, fontSize: 11.5, fontWeight: 700, cursor: "pointer" }}>360°</button>
                      </div>
                    </div>
                    {isPostOpen && (
                      <div style={{ marginTop: 10, paddingTop: 10, borderTop: "1px solid rgba(255,255,255,0.08)", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 10 }}>
                        <div style={{ background: "#131a26", padding: 10, borderRadius: 10 }}>
                          <div style={{ fontSize: 11, fontWeight: 800, color: "#4ade80", marginBottom: 4 }}>{isHe ? "נוסח לוואטסאפ / טלגרם" : "WhatsApp / Telegram Copy"}</div>
                          <div style={{ fontSize: 11.5, color: "#e2e8f0", whiteSpace: "pre-line", marginBottom: 8 }}>{waText}</div>
                          <button type="button" onClick={() => onCopy(waText)} style={{ background: "#16a34a", border: "none", color: "#fff", padding: "5px 10px", borderRadius: 7, fontSize: 11, fontWeight: 700, cursor: "pointer" }}>{isHe ? "העתק לוואטסאפ" : "Copy WA"}</button>
                        </div>
                        <div style={{ background: "#131a26", padding: 10, borderRadius: 10 }}>
                          <div style={{ fontSize: 11, fontWeight: 800, color: "#60a5fa", marginBottom: 4 }}>{isHe ? "נוסח לפייסבוק / אינסטגרם" : "Facebook / Instagram Copy"}</div>
                          <div style={{ fontSize: 11.5, color: "#e2e8f0", whiteSpace: "pre-line", marginBottom: 8 }}>{fbText}</div>
                          <button type="button" onClick={() => onCopy(fbText)} style={{ background: "#2563eb", border: "none", color: "#fff", padding: "5px 10px", borderRadius: 7, fontSize: 11, fontWeight: 700, cursor: "pointer" }}>{isHe ? "העתק לפייסבוק" : "Copy FB"}</button>
                        </div>
                      </div>
                    )}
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