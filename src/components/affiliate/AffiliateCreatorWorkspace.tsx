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
  const [payoutOpen, setPayoutOpen] = useState(false);
  const [nichesOpen, setNichesOpen] = useState(false);
  const [demoMode, setDemoMode] = useState(false);
  const [postLinkId, setPostLinkId] = useState<string | null>(null);

  const verifiedAccounts = accounts.filter((a) => a.is_verified);
  const demoLink = {
    id: "demo-sample-1",
    slug: "demo-smart-gadget",
    product_title: isHe ? "מטען מגנטי אלחוטי 3 ב-1 (מוצר הדגמה)" : "3-in-1 Magnetic Wireless Charger (Demo)",
    network_slug: "aliexpress",
    folder_name: "Demo",
    click_count: 42,
  } as unknown as AffLink;

  const displayLinks = links.length > 0 ? links : demoMode ? [demoLink] : [];
  const totalClicks = clicks.length + (demoMode && links.length === 0 ? 42 : 0);
  const pubCount = Object.values(publishedIds).filter(Boolean).length;

  const stepsDone = [verifiedAccounts.length > 0, links.length > 0, pubCount > 0, totalClicks > 0].filter(Boolean).length;
  const progressPct = stepsDone * 25;

  const nextAction =
    verifiedAccounts.length === 0
      ? { title: isHe ? "צעד 1/4: חבר רשת שותפים חינמית (מומלץ: AliExpress)" : "Step 1/4: Connect your first free network", cta: isHe ? "חבר רשת ←" : "Connect →", run: () => onJumpStage(1) }
      : links.length === 0
      ? { title: isHe ? "צעד 2/4: הדבק קישור מוצר ראשון וצור קישור חכם" : "Step 2/4: Create your first smart link", cta: isHe ? "+ צור קישור" : "+ Create Link", run: () => onJumpStage(3) }
      : pubCount === 0
      ? { title: isHe ? "צעד 3/4: פרסם קישור לפיד הדילים לחשיפה חינם" : "Step 3/4: Publish a deal to the feed", cta: isHe ? "פרסם לפיד" : "Publish", run: () => onPublishFeed(links[0]) }
      : { title: isHe ? "צעד 4/4: שלח פוסט מוכן ישירות לוואטסאפ או לפייסבוק" : "Step 4/4: Share a ready post via WhatsApp", cta: isHe ? "מחולל פוסטים" : "Post Writer", run: () => setPostLinkId(links[0].id) };

  const estMonthly = Math.round(dailyClicks * 30 * 0.035 * avgOrder * 0.08);

  const winningNiches = [
    { name: isHe ? "גאדג'טים לבית חכם" : "Smart Home Gadgets", tip: isHe ? "עמלה 7%–9%, קנייה אימפולסיבית גבוהה" : "7-9% commission, high impulse buy", q: "smart+home+gadgets" },
    { name: isHe ? "אביזרים חכמים לרכב" : "Car Accessories", tip: isHe ? "ביקוש קבוע בישראל, החזרות נמוכות" : "Steady demand, low returns", q: "car+accessories+gadget" },
    { name: isHe ? "פתרונות ארגון ואחסון" : "Home Organization", tip: isHe ? "מצטלם מעולה לרילס וטיקטוק" : "Great for Reels & TikTok videos", q: "kitchen+storage+organizer" },
    { name: isHe ? "אביזרים לכלבים וחתולים" : "Pet Accessories", tip: isHe ? "קהל נאמן שקונה שוב ושוב" : "Loyal repeat buyers", q: "pet+dog+cat+accessories" },
    { name: isHe ? "כלי עבודה וציוד DIY" : "DIY & Smart Tools", tip: isHe ? "סל קנייה גבוה (150–400 ₪)" : "High average order value", q: "cordless+mini+tools" },
  ];

  const exportCsv = () => {
    const rows = [["Title", "Network", "SmartLink", "Clicks", "Published"]];
    displayLinks.forEach((lk) => {
      const title = (lk.product_title || lk.slug).replace(/,/g, " ");
      const cnt = lk.id === "demo-sample-1" ? 42 : clicks.filter((c) => c.link_id === lk.id).length;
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
              {isHe ? "המשרד האישי שלי · מערכת מלאה למתחילים ולמקצוענים" : "MY CREATOR WORKSPACE"}
            </span>
            <h2 style={{ fontSize: 20, fontWeight: 900, color: "#f8fafc", margin: "6px 0 2px" }}>
              {isHe ? "מרכז השליטה, הרשתות וחנות הדילים שלך" : "Your Networks, Links & Deal Storefront"}
            </h2>
            <p style={{ fontSize: 12.5, color: "#cbd5e1", margin: 0 }}>
              {userEmail ? `${isHe ? "מחובר כ-" : "Signed in as "}${userEmail}` : (isHe ? "אין צורך בניסיון קודם — בחר כלי למטה או עקוב אחר מד ההתקדמות." : "No prior experience needed — follow the guided steps below.")}
            </p>
          </div>
          <div style={{ display: "flex", gap: 7, flexWrap: "wrap" }}>
            <button type="button" onClick={onOpenGuide} style={{ background: "rgba(252,196,25,0.16)", border: "1px solid rgba(252,196,25,0.45)", color: "#fde047", padding: "7px 11px", borderRadius: 11, fontSize: 12, fontWeight: 800, cursor: "pointer" }}>{isHe ? "מדריך למתחילים" : "Guide"}</button>
            <button type="button" onClick={() => setNichesOpen(!nichesOpen)} style={{ background: "rgba(56,189,248,0.16)", border: "1px solid rgba(56,189,248,0.45)", color: "#7dd3fc", padding: "7px 11px", borderRadius: 11, fontSize: 12, fontWeight: 800, cursor: "pointer" }}>{isHe ? "נישות רווחיות" : "Winning Niches"}</button>
            <button type="button" onClick={() => setSimOpen(!simOpen)} style={{ background: "rgba(151,117,250,0.18)", border: "1px solid rgba(151,117,250,0.45)", color: "#e9d5ff", padding: "7px 11px", borderRadius: 11, fontSize: 12, fontWeight: 800, cursor: "pointer" }}>{isHe ? "מחשבון רווחים" : "Earnings Calc"}</button>
            <button type="button" onClick={() => setPayoutOpen(!payoutOpen)} style={{ background: "rgba(81,207,102,0.15)", border: "1px solid rgba(81,207,102,0.4)", color: "#86efac", padding: "7px 11px", borderRadius: 11, fontSize: 12, fontWeight: 800, cursor: "pointer" }}>{isHe ? "איך מושכים כסף?" : "How Payouts Work"}</button>
            {displayLinks.length > 0 && <button type="button" onClick={exportCsv} style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.2)", color: "#f8fafc", padding: "7px 11px", borderRadius: 11, fontSize: 12, fontWeight: 700, cursor: "pointer" }}>CSV</button>}
            <button type="button" onClick={() => onJumpStage(3)} style={{ background: "#16a34a", border: "none", color: "#fff", padding: "7px 14px", borderRadius: 11, fontSize: 12, fontWeight: 800, cursor: "pointer" }}>{isHe ? "+ הוסף קישור" : "+ Add Link"}</button>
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

        {nichesOpen && (
          <div style={{ background: "#131a26", border: "1px solid rgba(56,189,248,0.45)", borderRadius: 16, padding: 16, marginBottom: 16 }}>
            <div style={{ fontSize: 14, fontWeight: 900, color: "#7dd3fc", marginBottom: 10 }}>{isHe ? "5 נישות מומלצות למתחילים — לחץ לחיפוש מוצרים נמכרים ב-AliExpress" : "5 Winning Niches for Beginners"}</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 10 }}>
              {winningNiches.map((n) => (
                <div key={n.q} style={{ background: "#0b0f17", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 12, padding: 11 }}>
                  <div style={{ fontSize: 13, fontWeight: 800, color: "#f8fafc" }}>{n.name}</div>
                  <div style={{ fontSize: 11.5, color: "#94a3b8", margin: "4px 0 8px" }}>{n.tip}</div>
                  <a href={`https://aliexpress.com{n.q}&SortType=total_tranpro_desc`} target="_blank" rel="noopener noreferrer" style={{ display: "inline-block", textDecoration: "none", background: "rgba(56,189,248,0.16)", color: "#7dd3fc", padding: "5px 10px", borderRadius: 8, fontSize: 11.5, fontWeight: 700 }}>{isHe ? "חפש רבי-מכר ↗" : "Browse Best Sellers ↗"}</a>
                </div>
              ))}
            </div>
          </div>
        )}

        {payoutOpen && (
          <div style={{ background: "#131a26", border: "1px solid rgba(81,207,102,0.45)", borderRadius: 16, padding: 16, marginBottom: 16 }}>
            <div style={{ fontSize: 14, fontWeight: 900, color: "#86efac", marginBottom: 8 }}>{isHe ? "איך העמלות נכנסות לחשבון הבנק שלך בישראל? (3 שלבים פשוטים)" : "How Commissions Reach Your Bank Account"}</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 10, fontSize: 12, color: "#cbd5e1" }}>
              <div style={{ background: "#0b0f17", padding: 10, borderRadius: 10 }}><strong style={{ color: "#f8fafc" }}>1. {isHe ? "צבירת עמלה מאושרת:" : "Approved Commission:"}</strong> {isHe ? "כאשר לקוח רוכש דרך הקישור שלך ומאשר קבלת מוצר, העמלה עוברת ליתרה המאושרת ברשת (AliExpress / Amazon)." : "Once a buyer confirms delivery, commission is approved in the network."}</div>
              <div style={{ background: "#0b0f17", padding: 10, borderRadius: 10 }}><strong style={{ color: "#f8fafc" }}>2. {isHe ? "הגדרת אמצעי משיכה:" : "Payout Method:"}</strong> {isHe ? "בלוח הבקרה של AliExpress Portals מזינים פרטי חשבון בנק ישראלי (IBAN) או חשבון Payoneer." : "Add your bank IBAN or Payoneer in the network portal."}</div>
              <div style={{ background: "#0b0f17", padding: 10, borderRadius: 10 }}><strong style={{ color: "#f8fafc" }}>3. {isHe ? "משיכה חודשית:" : "Monthly Withdrawal:"}</strong> {isHe ? "החל מצבירה של $15 בלבד לוחצים Withdraw והכסף מועבר ישירות לחשבון." : "Withdraw starting from $15 directly to your account."}</div>
            </div>
          </div>
        )}

        {simOpen && (
          <div style={{ background: "#131a26", border: "1px solid rgba(151,117,250,0.45)", borderRadius: 16, padding: 16, marginBottom: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <strong style={{ fontSize: 14, color: "#e9d5ff" }}>{isHe ? "סימולטור הכנסות צפוי מקישורים שיתופיים" : "Affiliate Earnings Simulator"}</strong>
              <span style={{ fontSize: 16, fontWeight: 900, color: "#51cf66" }}>~{estMonthly.toLocaleString()} ₪ / {isHe ? "חודש" : "mo"}</span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 14, fontSize: 12, color: "#cbd5e1" }}>
              <label>{isHe ? `הקלקות יומיות: ${dailyClicks}` : `Daily clicks: ${dailyClicks}`}<input type="range" min={5} max={300} value={dailyClicks} onChange={(e) => setDailyClicks(Number(e.target.value))} style={{ width: "100%", marginTop: 4 }} /></label>
              <label>{isHe ? `מחיר מוצר ממוצע: ${avgOrder} ₪` : `Avg price: ₪${avgOrder}`}<input type="range" min={30} max={800} step={10} value={avgOrder} onChange={(e) => setAvgOrder(Number(e.target.value))} style={{ width: "100%", marginTop: 4 }} /></label>
            </div>
          </div>
        )}
        <div style={{ background: "#131a26", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 18, padding: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
            <div>
              <h3 style={{ fontSize: 15, fontWeight: 900, color: "#f8fafc", margin: 0 }}>{isHe ? "הקישורים וחנות הדילים שלי" : "My Links & Deal Storefront"}</h3>
              <p style={{ fontSize: 12, color: "#94a3b8", margin: "2px 0 0" }}>{isHe ? "לחץ על 'כתוב פוסט' ליד כל מוצר כדי להעתיק או לשלוח ישירות לוואטסאפ." : "Click 'Write Post' next to any product to copy or send directly to WhatsApp."}</p>
            </div>
            <button type="button" onClick={() => onJumpStage(3)} style={{ background: "rgba(151,117,250,0.2)", border: "1px solid rgba(151,117,250,0.45)", color: "#e9d5ff", padding: "7px 14px", borderRadius: 10, fontSize: 12, fontWeight: 800, cursor: "pointer" }}>{isHe ? "+ קישור חדש" : "+ New Link"}</button>
          </div>
          {displayLinks.length > 0 ? (
            <div style={{ display: "grid", gap: 10 }}>
              {displayLinks.slice(0, 8).map((lk) => {
                const isSample = lk.id === "demo-sample-1";
                const cnt = isSample ? 42 : clicks.filter((c) => c.link_id === lk.id).length;
                const isPub = isSample ? true : Boolean(publishedIds[lk.id]);
                const smartUrl = `${originUrl}/go/${lk.slug}`;
                const title = lk.product_title || (lk as unknown as Record<string, string>).title || lk.slug;
                const isPostOpen = postLinkId === lk.id;
                const waText = isHe ? `🔥 דיל שווה שמצאתי עכשיו: ${title}\nבמחיר משתלם במיוחד! לצפייה והזמנה מהירה:\n${smartUrl}` : `🔥 Hot deal found: ${title}\nCheck it out here:\n${smartUrl}`;
                const fbText = isHe ? `הרבה שאלו איפה מוצאים ${title} במחיר הוגן — בדקתי וריכזתי לכם קישור ישיר להזמנה בטוחה 👇\n${smartUrl}` : `Looking for ${title}? Here is the direct verified deal link 👇\n${smartUrl}`;
                const waDirectUrl = `https://whatsapp.com{encodeURIComponent(waText)}`;
                return (
                  <div key={lk.id} style={{ background: "#0b0f17", border: isSample ? "1px dashed rgba(56,189,248,0.45)" : "1px solid rgba(255,255,255,0.08)", borderRadius: 14, padding: 12 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
                      <div style={{ minWidth: 180, flex: 1 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                          <strong style={{ fontSize: 13.5, color: "#f8fafc" }}>{title}</strong>
                          <span style={{ fontSize: 11, background: "rgba(56,189,248,0.14)", color: "#7dd3fc", padding: "2px 8px", borderRadius: 999, fontWeight: 700 }}>{cnt} {isHe ? "הקלקות" : "clicks"}</span>
                          {isPub && <span style={{ fontSize: 11, background: "rgba(81,207,102,0.16)", color: "#51cf66", padding: "2px 8px", borderRadius: 999, fontWeight: 700 }}>{isSample ? (isHe ? "הדגמה פעילה" : "Demo Mode") : (isHe ? "בפיד" : "In Feed")}</span>}
                        </div>
                        <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 3 }}>{smartUrl}</div>
                      </div>
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                        <button type="button" onClick={() => setPostLinkId(isPostOpen ? null : lk.id)} style={{ background: "rgba(56,189,248,0.18)", border: "1px solid rgba(56,189,248,0.45)", color: "#7dd3fc", padding: "6px 10px", borderRadius: 9, fontSize: 11.5, fontWeight: 800, cursor: "pointer" }}>{isHe ? "כתוב פוסט" : "Write Post"}</button>
                        <button type="button" onClick={() => onCopy(smartUrl)} style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.16)", color: "#f8fafc", padding: "6px 10px", borderRadius: 9, fontSize: 11.5, fontWeight: 700, cursor: "pointer" }}>{isHe ? "העתק" : "Copy"}</button>
                        {!isSample && <a href={`/affiliate/deal/${lk.slug}`} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none", background: "rgba(252,196,25,0.15)", border: "1px solid rgba(252,196,25,0.4)", color: "#fde047", padding: "6px 10px", borderRadius: 9, fontSize: 11.5, fontWeight: 700 }}>{isHe ? "דף דיל ↗" : "Deal ↗"}</a>}
                        {!isSample && <button type="button" onClick={() => onPublishFeed(lk)} style={{ background: isPub ? "rgba(81,207,102,0.18)" : "#16a34a", border: "none", color: "#fff", padding: "6px 10px", borderRadius: 9, fontSize: 11.5, fontWeight: 800, cursor: "pointer" }}>{isPub ? (isHe ? "הקפץ" : "Boost") : (isHe ? "פרסם" : "Publish")}</button>}
                        {!isSample && <button type="button" onClick={() => onOpen360(lk)} style={{ background: "rgba(151,117,250,0.2)", border: "1px solid rgba(151,117,250,0.45)", color: "#e9d5ff", padding: "6px 10px", borderRadius: 9, fontSize: 11.5, fontWeight: 700, cursor: "pointer" }}>360°</button>}
                      </div>
                    </div>
                    {isPostOpen && (
                      <div style={{ marginTop: 10, paddingTop: 10, borderTop: "1px solid rgba(255,255,255,0.08)", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 10 }}>
                        <div style={{ background: "#131a26", padding: 10, borderRadius: 10 }}>
                          <div style={{ fontSize: 11, fontWeight: 800, color: "#4ade80", marginBottom: 4 }}>{isHe ? "נוסח לוואטסאפ / טלגרם" : "WhatsApp / Telegram Copy"}</div>
                          <div style={{ fontSize: 11.5, color: "#e2e8f0", whiteSpace: "pre-line", marginBottom: 8 }}>{waText}</div>
                          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                            <a href={waDirectUrl} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none", background: "#16a34a", color: "#fff", padding: "5px 10px", borderRadius: 7, fontSize: 11, fontWeight: 800 }}>{isHe ? "שלח עכשיו ב-WhatsApp ↗" : "Send WhatsApp ↗"}</a>
                            <button type="button" onClick={() => onCopy(waText)} style={{ background: "rgba(255,255,255,0.1)", border: "none", color: "#fff", padding: "5px 10px", borderRadius: 7, fontSize: 11, fontWeight: 700, cursor: "pointer" }}>{isHe ? "העתק" : "Copy"}</button>
                          </div>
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
            <div style={{ textAlign: "center", padding: "16px 10px", color: "#94a3b8", fontSize: 13 }}>
              <div style={{ marginBottom: 10 }}>{isHe ? "עדיין לא יצרת קישור שיתופי. רוצה לראות איך זה עובד לפני שנרשמים?" : "No links yet. Want to preview how it works before signing up?"}</div>
              <div style={{ display: "flex", justifyContent: "center", gap: 8, flexWrap: "wrap" }}>
                <button type="button" onClick={() => { setDemoMode(true); setPostLinkId("demo-sample-1"); }} style={{ background: "rgba(56,189,248,0.18)", border: "1px solid rgba(56,189,248,0.45)", color: "#7dd3fc", padding: "8px 14px", borderRadius: 10, fontSize: 12, fontWeight: 800, cursor: "pointer" }}>
                  {isHe ? "טען קישור הדגמה להתנסות מיידית" : "Load Demo Link Preview"}
                </button>
                <button type="button" onClick={() => onJumpStage(3)} style={{ background: "#16a34a", border: "none", color: "#fff", padding: "8px 14px", borderRadius: 10, fontSize: 12, fontWeight: 800, cursor: "pointer" }}>
                  {isHe ? "+ צור קישור אמיתי ראשון" : "+ Create First Real Link"}
                </button>
              </div>
            </div>
          )}
        </div>
        <div style={{ marginTop: 14, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 12 }}>
          <div style={{ background: "#131a26", border: "1px solid rgba(252,196,25,0.35)", borderRadius: 16, padding: 14 }}>
            <div style={{ fontSize: 13.5, fontWeight: 900, color: "#fde047", marginBottom: 6 }}>{isHe ? "🔥 5 נישות חמות למתחילים (חיפוש מוכן)" : "🔥 5 Winning Niches for Beginners"}</div>
            <p style={{ fontSize: 11.5, color: "#94a3b8", margin: "0 0 10px" }}>{isHe ? "לחץ על קטגוריה לפתיחת המוצרים הנמכרים ביותר, העתק קישור והדבק למעלה:" : "Click a category to open top-selling items, copy a link, and paste above:"}</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {[
                { label: isHe ? "בית חכם" : "Smart Home", q: "smart+home+gadget" },
                { label: isHe ? "אביזרים לרכב" : "Car Gadgets", q: "car+accessories+organizer" },
                { label: isHe ? "אחסון וסדר" : "Home Storage", q: "kitchen+storage+organizer" },
                { label: isHe ? "בעלי חיים" : "Pet Supplies", q: "pet+dog+cat+toy" },
                { label: isHe ? "תאורת לד" : "LED Lighting", q: "led+strip+desk+lamp" },
              ].map((n) => (
                <a key={n.q} href={"https://www.https://aliexpress.com" + n.q} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none", background: "rgba(252,196,25,0.12)", border: "1px solid rgba(252,196,25,0.35)", color: "#fef08a", padding: "5px 10px", borderRadius: 999, fontSize: 11.5, fontWeight: 700 }}>{n.label} ↗</a>
              ))}
            </div>
          </div>

          <div style={{ background: "#131a26", border: "1px solid rgba(81,207,102,0.35)", borderRadius: 16, padding: 14 }}>
            <div style={{ fontSize: 13.5, fontWeight: 900, color: "#51cf66", marginBottom: 6 }}>{isHe ? "💳 איך מושכים את הרווחים לחשבון הבנק?" : "💳 How Do You Withdraw Earnings?"}</div>
            <ul style={{ margin: 0, paddingInlineStart: 18, fontSize: 11.5, color: "#cbd5e1", lineHeight: 1.65 }}>
              <li>{isHe ? "כל רכישה דרך הקישור נרשמת אוטומטית בחשבון הרשת שלך (AliExpress / Amazon)." : "Every purchase via your link is credited automatically in your network account."}</li>
              <li>{isHe ? "בהגדרות התשלום ברשת מזינים פרטי העברה בנקאית (IBAN) או חשבון Payoneer." : "Add your bank IBAN or Payoneer details in the network payout settings."}</li>
              <li>{isHe ? "מרגע שמגיעים לסף המינימום (כ-–), הכסף מועבר ישירות לחשבונך מדי חודש." : "Once you hit the ~– threshold, funds transfer monthly to your account."}</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}