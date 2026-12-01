"use client";
import React, { useEffect, useMemo, useState } from "react";
import BentoShowcaseCard from "@/components/feed/BentoShowcaseCard";
import UnifiedStudioModal from "@/components/feed/UnifiedStudioModal";
import {
  ASSET_META,
  GrowthAssetKind,
  PlatformImportItem,
  UnifiedGrowthPost,
  loadPersistentPosts,
  loadPlatformImports,
  playStudioSound,
  savePersistentPosts,
} from "@/lib/unified-growth-engine";

type SortMode = "trending" | "verified" | "newest";
type FilterMode = "all" | GrowthAssetKind | "media_only";

export default function FeedGrowthHubPage() {
  const [isHe, setIsHe] = useState(true);
  const [posts, setPosts] = useState<UnifiedGrowthPost[]>([]);
  const [imports, setImports] = useState<PlatformImportItem[]>([]);
  const [studioOpen, setStudioOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<UnifiedGrowthPost | null>(null);
  const [filterKind, setFilterKind] = useState<FilterMode>("all");
  const [sortMode, setSortMode] = useState<SortMode>("trending");
  const [visibleCount, setVisibleCount] = useState(6);
  const [searchQuery, setSearchQuery] = useState("");
  const [toastMsg, setToastMsg] = useState("");
  const [activeGoal, setActiveGoal] = useState<"affiliate" | "business" | "personal">("affiliate");

  useEffect(() => {
    setPosts(loadPersistentPosts(isHe));
    setImports(loadPlatformImports(isHe));
  }, [isHe]);

  useEffect(() => {
    setVisibleCount(6);
  }, [filterKind, sortMode, searchQuery]);

  const notify = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 2800);
  };

  const updatePosts = (next: UnifiedGrowthPost[]) => {
    setPosts(next);
    savePersistentPosts(next);
  };

  const handlePublish = (postObj: UnifiedGrowthPost, isEdit: boolean) => {
    if (isEdit) {
      updatePosts(posts.map((p) => (p.id === postObj.id ? postObj : p)));
      notify(isHe ? "✓ השינויים נשמרו וסונכרנו לפיד, לאדמין ולמסד הנתונים!" : "✓ Changes saved & synced!");
    } else {
      updatePosts([postObj, ...posts]);
      notify(isHe ? "🚀 הנכס פורסם וסונכרן לפיד, לאדמין ולתיק העבודות!" : "🚀 Published & synced!");
    }
    setEditingPost(null);
  };

  const handleOpenCreate = () => {
    setEditingPost(null);
    setStudioOpen(true);
  };

  const handleOpenEdit = (post: UnifiedGrowthPost) => {
    setEditingPost(post);
    setStudioOpen(true);
  };

  const handleVerify = (id: string) => {
    playStudioSound("chime");
    updatePosts(posts.map((p) => (p.id === id ? { ...p, verifyCount: p.verifyCount + 1 } : p)));
    notify(isHe ? "✓ האימות הקהילתי נרשם" : "✓ Community verification recorded");
  };

  const handleClickCta = (id: string) => {
    updatePosts(posts.map((p) => (p.id === id ? { ...p, clickCount: p.clickCount + 1 } : p)));
  };

  const handleShare = (id: string) => {
    playStudioSound("pop");
    updatePosts(posts.map((p) => (p.id === id ? { ...p, shareCount: p.shareCount + 1 } : p)));
  };

  const handleRenew = (id: string) => {
    const nextExp = new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString();
    updatePosts(posts.map((p) => (p.id === id ? { ...p, expiresAt: nextExp } : p)));
    notify(isHe ? "↻ תוקף הפרסום הוארך ב-7 ימים נוספים" : "↻ Extended for 7 more days");
  };

  const handleAddFeedback = (id: string, badge: string, text: string) => {
    playStudioSound("chime");
    const fb = {
      id: "fb-" + Date.now(),
      author: isHe ? "חבר קהילה" : "Community Member",
      badge,
      text,
      createdAt: new Date().toISOString(),
    };
    updatePosts(posts.map((p) => (p.id === id ? { ...p, feedbacks: [fb, ...p.feedbacks] } : p)));
    notify(isHe ? "💬 הפידבק נוסף וסונכרן לתיק העבודות" : "💬 Feedback synced to portfolio");
  };
  const filteredPosts = useMemo(() => {
    return posts
      .filter((p) => !p.adminHidden)
      .filter((p) => {
        if (filterKind === "media_only") {
          const hasAudio = !!(p.slides && p.slides.length > 0 && (p.slides.at(0)?.voiceDataUrl || p.slides.at(0)?.fx));
          return !!(p.videoUrl || p.imageUrl || hasAudio);
        }
        if (filterKind !== "all" && p.assetKind !== filterKind) return false;
        if (!searchQuery.trim()) return true;
        const q = searchQuery.toLowerCase();
        return (
          p.projectTitle.toLowerCase().includes(q) ||
          p.summary.toLowerCase().includes(q) ||
          p.authorName.toLowerCase().includes(q) ||
          p.priceBadge.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (Number(!!b.pinnedByAdmin) !== Number(!!a.pinnedByAdmin)) {
          return Number(!!b.pinnedByAdmin) - Number(!!a.pinnedByAdmin);
        }
        if (sortMode === "verified") return b.verifyCount - a.verifyCount;
        if (sortMode === "newest") return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        const scoreB = b.verifyCount * 3 + b.clickCount + b.shareCount * 2;
        const scoreA = a.verifyCount * 3 + a.clickCount + a.shareCount * 2;
        return scoreB - scoreA;
      });
  }, [posts, filterKind, sortMode, searchQuery]);

  const visiblePosts = useMemo(() => filteredPosts.slice(0, visibleCount), [filteredPosts, visibleCount]);

  const kpis = useMemo(() => {
    const totalVerifies = posts.reduce((acc, p) => acc + p.verifyCount, 0);
    const totalClicks = posts.reduce((acc, p) => acc + p.clickCount, 0);
    const totalFeedbacks = posts.reduce((acc, p) => acc + p.feedbacks.length, 0);
    return [
      { label: isHe ? "נכסים פעילים באוויר" : "Active Live Assets", value: posts.length, accent: "#2481cc" },
      { label: isHe ? "אימותי קהילה ואמון" : "Community Verifications", value: totalVerifies, accent: "#51cf66" },
      { label: isHe ? "הקלקות להצעות" : "Offer Clicks", value: totalClicks, accent: "#fcc419" },
      { label: isHe ? "פידבקים בתיק עבודות" : "Portfolio Reviews", value: totalFeedbacks, accent: "#9775fa" },
    ];
  }, [posts, isHe]);

  const goalGuide = {
    affiliate: isHe
      ? "מסלול שותפים: ייבאו קישור מאומת בלחיצה, הוסיפו מדבקת הטבה וכתוביות מתוזמנות, ושתפו ליצירת באזז והכנסה."
      : "Affiliate Track: Import a verified link in one click, add timed captions, and share for maximum buzz.",
    business: isHe
      ? "מסלול שיווק עסקי: הציגו מערכת AI, מוצר או שירות מקצועי עם קריינות ותמונות ואספו המלצות לקוחות."
      : "Business Track: Showcase your AI system or service with voiceover and collect verified reviews.",
    personal: isHe
      ? "מסלול מיתוג אישי: שתפו תיק עבודות, מדריך או חבילת הקשר ובנו מוניטין דיגיטלי מוכח."
      : "Personal Brand Track: Share your portfolio or Context Pack to build verified authority.",
  };

  return (
    <main dir={isHe ? "rtl" : "ltr"} style={{ minHeight: "100vh", background: "#0b0f17", color: "#ffffff", padding: "24px 16px 64px", boxSizing: "border-box" }}>
      <div style={{ maxWidth: "1180px", margin: "0 auto", display: "flex", flexDirection: "column", gap: "24px" }}>
        {toastMsg && (
          <div style={{ position: "fixed", bottom: "24px", insetInlineStart: "24px", zIndex: 9999, background: "#131a26", border: "1px solid rgba(81,207,102,0.5)", color: "#51cf66", borderRadius: "14px", padding: "12px 18px", fontSize: "13.5px", fontWeight: 700, boxShadow: "0 16px 36px rgba(0,0,0,0.55)" }}>
            {toastMsg}
          </div>
        )}

        <header style={{ background: "linear-gradient(145deg, #1e293b 0%, #131a26 60%, #0f172a 100%)", border: "1px solid rgba(151,117,250,0.28)", borderRadius: "24px", padding: "28px 24px", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "20px", boxShadow: "0 20px 50px rgba(0,0,0,0.4)" }}>
          <div style={{ maxWidth: "660px", display: "flex", flexDirection: "column", gap: "10px" }}>
            <span style={{ alignSelf: "flex-start", background: "rgba(151,117,250,0.16)", border: "1px solid rgba(151,117,250,0.35)", color: "#9775fa", borderRadius: "999px", padding: "5px 14px", fontSize: "12px", fontWeight: 700 }}>
              ✨ ProofCraft &amp; Tanami360 · Unified Growth Hub
            </span>
            <h1 style={{ margin: 0, fontSize: "clamp(22px, 3.5vw, 32px)", fontWeight: 900, lineHeight: 1.25, color: "#ffffff" }}>
              {isHe ? "מרכז השיווק, הנכסים וקיר הפידבק האורגני" : "Unified Growth, Assets & Organic Proof Hub"}
            </h1>
            <p style={{ margin: 0, fontSize: "14.5px", lineHeight: 1.65, color: "#b8c1cf" }}>
              {isHe
                ? "מערכת מודרכת צעד-אחר-צעד להפיכת כל קישור שותפים, נכס דיגיטלי, מותג אישי או עסק לכרטיס שיווקי ממיר ומאומת — גם ללא ניסיון קודם."
                : "Step-by-step guided studio to turn any affiliate link, digital asset, personal brand, or business into a high-converting verified card."}
            </p>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "10px" }}>
            <button type="button" onClick={() => setIsHe((v) => !v)} style={{ background: "#131a26", border: "1px solid rgba(255,255,255,0.18)", color: "#e6edf7", borderRadius: "14px", padding: "12px 14px", fontSize: "12.5px", fontWeight: 700, cursor: "pointer" }}>
              {isHe ? "🌐 EN" : "🌐 עברית"}
            </button>
            <button type="button" onClick={handleOpenCreate} style={{ background: "linear-gradient(135deg, #2481cc, #9775fa)", border: "none", color: "#ffffff", borderRadius: "14px", padding: "14px 22px", fontSize: "15px", fontWeight: 800, cursor: "pointer", boxShadow: "0 10px 28px rgba(36,129,204,0.4)" }}>
              {isHe ? "🚀 יצירת נכס / קמפיין חדש" : "🚀 Create New Growth Card"}
            </button>
          </div>
        </header>

        <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "14px" }}>
          {kpis.map((k) => (
            <div key={k.label} style={{ background: "#131a26", border: "1px solid rgba(255,255,255,0.09)", borderRadius: "18px", padding: "18px 20px", display: "flex", flexDirection: "column", gap: "6px" }}>
              <span style={{ fontSize: "12.5px", color: "#b8c1cf", fontWeight: 600 }}>{k.label}</span>
              <span style={{ fontSize: "28px", fontWeight: 900, color: k.accent }}>{k.value}</span>
            </div>
          ))}
        </section>
        <section style={{ background: "#131a26", border: "1px solid rgba(255,255,255,0.09)", borderRadius: "22px", padding: "22px", display: "flex", flexDirection: "column", gap: "18px" }}>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
            <div>
              <h2 style={{ margin: 0, fontSize: "17px", fontWeight: 800, color: "#ffffff" }}>
                {isHe ? "🧭 מפת הדרכים שלך להצלחה שיווקית (4 שלבים פשוטים)" : "🧭 Your 4-Step Guided Marketing Roadmap"}
              </h2>
              <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#b8c1cf" }}>{goalGuide[activeGoal]}</p>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              {[
                { id: "affiliate" as const, labelHe: "💰 שיווק שותפים", labelEn: "💰 Affiliate" },
                { id: "business" as const, labelHe: "🏢 שיווק עסקי", labelEn: "🏢 Business" },
                { id: "personal" as const, labelHe: "👤 מיתוג אישי", labelEn: "👤 Personal" },
              ].map((g) => (
                <button key={g.id} type="button" onClick={() => setActiveGoal(g.id)} style={{ padding: "8px 14px", borderRadius: "10px", border: activeGoal === g.id ? "1px solid #9775fa" : "1px solid rgba(255,255,255,0.1)", background: activeGoal === g.id ? "rgba(151,117,250,0.2)" : "#1e293b", color: activeGoal === g.id ? "#ffffff" : "#b8c1cf", fontSize: "12.5px", fontWeight: 700, cursor: "pointer" }}>
                  {isHe ? g.labelHe : g.labelEn}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "12px" }}>
            {(isHe
              ? [
                  { num: "שלב 1", title: "בחירה או ייבוא בלחיצה", desc: "מייבאים קישור שותפים, חבילת הקשר או מוצר עסקי ישירות לאולפן." },
                  { num: "שלב 2", title: "תמונה, וידאו, סאונד וכתוביות", desc: "מעלים תמונה מאובטחת, קטע סאונד או סרטון ומתזמנים כתוביות לפי פריים." },
                  { num: "שלב 3", title: "הפצה אורגנית חכמה", desc: "משתפים בלחיצה לוואטסאפ ולרשתות עם הוק שיווקי שמושך הקלקות." },
                  { num: "שלב 4", title: "הוכחת אמון והמרות", desc: "כל אימות ופידבק נשמרים בתיק העבודות ומסונכרנים אוטומטית לאדמין." },
                ]
              : [
                  { num: "Step 1", title: "One-Click Import", desc: "Import an affiliate link, Context Pack, or business offer into Studio." },
                  { num: "Step 2", title: "Media, Audio & Captions", desc: "Upload local images, audio or video and schedule timed frame captions." },
                  { num: "Step 3", title: "Smart Organic Share", desc: "Share clean cards with viral hooks to WhatsApp & socials." },
                  { num: "Step 4", title: "Social Proof & Admin Sync", desc: "Verifications & reviews auto-sync to portfolio & Admin." },
                ]
            ).map((st) => (
              <div key={st.num} onClick={handleOpenCreate} style={{ background: "#0b0f17", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "16px", padding: "16px", cursor: "pointer", display: "flex", flexDirection: "column", gap: "8px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <span style={{ background: "rgba(36,129,204,0.2)", color: "#2481cc", borderRadius: "8px", padding: "3px 9px", fontSize: "11.5px", fontWeight: 800 }}>{st.num}</span>
                  <strong style={{ fontSize: "14px", color: "#ffffff" }}>{st.title}</strong>
                </div>
                <p style={{ margin: 0, fontSize: "12.5px", lineHeight: 1.55, color: "#b8c1cf" }}>{st.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section style={{ background: "#131a26", border: "1px solid rgba(255,255,255,0.09)", borderRadius: "20px", padding: "18px", display: "flex", flexDirection: "column", gap: "14px" }}>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              <button type="button" onClick={() => setFilterKind("all")} style={{ padding: "8px 13px", borderRadius: "10px", border: "none", background: filterKind === "all" ? "#2481cc" : "#1e293b", color: filterKind === "all" ? "#ffffff" : "#b8c1cf", fontSize: "12px", fontWeight: 700, cursor: "pointer" }}>
                {isHe ? "🔥 כל הנכסים" : "🔥 All"}
              </button>
              {(Object.keys(ASSET_META) as GrowthAssetKind[]).map((k) => (
                <button key={k} type="button" onClick={() => setFilterKind(k)} style={{ padding: "8px 13px", borderRadius: "10px", border: "none", background: filterKind === k ? "#9775fa" : "#1e293b", color: filterKind === k ? "#ffffff" : "#b8c1cf", fontSize: "12px", fontWeight: 700, cursor: "pointer" }}>
                  {isHe ? ASSET_META[k].labelHe : ASSET_META[k].labelEn}
                </button>
              ))}
              <button type="button" onClick={() => setFilterKind("media_only")} style={{ padding: "8px 13px", borderRadius: "10px", border: "none", background: filterKind === "media_only" ? "#51cf66" : "#1e293b", color: filterKind === "media_only" ? "#0b0f17" : "#b8c1cf", fontSize: "12px", fontWeight: 700, cursor: "pointer" }}>
                {isHe ? "🎬 עם מדיה וסאונד" : "🎬 Media & Audio"}
              </button>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center", flex: "1 1 300px", justifyContent: "flex-end" }}>
              <input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder={isHe ? "🔍 חיפוש חכם לפי נושא, הטבה או יוצר..." : "🔍 Search offers, topics or creators..."} style={{ background: "#0b0f17", border: "1px solid rgba(255,255,255,0.14)", borderRadius: "12px", padding: "9px 14px", color: "#ffffff", fontSize: "12.5px", minWidth: "210px", flex: "1 1 210px", maxWidth: "300px", outline: "none" }} />
              <select value={sortMode} onChange={(e) => setSortMode(e.target.value as SortMode)} style={{ background: "#0b0f17", border: "1px solid rgba(255,255,255,0.14)", borderRadius: "12px", padding: "9px 12px", color: "#e6edf7", fontSize: "12.5px", fontWeight: 600, outline: "none", cursor: "pointer" }}>
                <option value="trending">{isHe ? "מיון: מומלצים וטרנדיים" : "Sort: Trending"}</option>
                <option value="verified">{isHe ? "מיון: הכי מאומתים" : "Sort: Most Verified"}</option>
                <option value="newest">{isHe ? "מיון: הכי חדשים" : "Sort: Newest"}</option>
              </select>
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "12px", color: "#7a8699" }}>
            <span>
              {isHe
                ? `מציג ${visiblePosts.length} מתוך ${filteredPosts.length} נכסים מאומתים`
                : `Showing ${visiblePosts.length} of ${filteredPosts.length} verified assets`}
            </span>
            {(filterKind !== "all" || searchQuery) && (
              <button type="button" onClick={() => { setFilterKind("all"); setSearchQuery(""); }} style={{ background: "none", border: "none", color: "#9775fa", fontSize: "12px", fontWeight: 700, cursor: "pointer" }}>
                {isHe ? "✕ איפוס סינון" : "✕ Reset Filters"}
              </button>
            )}
          </div>
        </section>

        <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "20px" }}>
          {visiblePosts.map((post) => (
            <BentoShowcaseCard
              key={post.id}
              post={post}
              isHe={isHe}
              onVerify={handleVerify}
              onClickCta={handleClickCta}
              onShare={handleShare}
              onRenew={handleRenew}
              onEdit={handleOpenEdit}
              onAddFeedback={handleAddFeedback}
            />
          ))}
        </section>

        {visibleCount < filteredPosts.length && (
          <div style={{ display: "flex", justifyContent: "center", paddingTop: "8px" }}>
            <button type="button" onClick={() => setVisibleCount((c) => c + 6)} style={{ background: "#131a26", border: "1px solid rgba(151,117,250,0.4)", color: "#e6edf7", borderRadius: "14px", padding: "12px 26px", fontSize: "13.5px", fontWeight: 700, cursor: "pointer" }}>
              {isHe ? `הצג עוד פרסומים (${filteredPosts.length - visibleCount} נוספים)` : `Load More (${filteredPosts.length - visibleCount} remaining)`}
            </button>
          </div>
        )}

        <UnifiedStudioModal
          open={studioOpen}
          isHe={isHe}
          imports={imports}
          editingPost={editingPost}
          onClose={() => { setStudioOpen(false); setEditingPost(null); }}
          onPublish={handlePublish}
        />
      </div>
    </main>
  );
}