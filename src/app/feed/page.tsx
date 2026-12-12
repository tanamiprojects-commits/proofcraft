"use client";
export const dynamic = 'force-dynamic';

import React, { useEffect, useMemo, useState } from "react";
import BentoShowcaseCard from "@/components/feed/BentoShowcaseCard";
import UnifiedStudioModal from "@/components/feed/UnifiedStudioModal";
import { useStudioLang } from "@/lib/i18n-engine";
import {
  ASSET_META,
  GrowthAssetKind,
  PlatformImportItem,
  UnifiedGrowthPost,
  calculateTrustScore,
  fetchLivePlatformImports,
  getQuickStarterBlueprints,
  loadPersistentPosts,
  loadPlatformImports,
  savePersistentPosts,
  syncFeedFromCloud,
} from "@/lib/unified-growth-engine";

export default function UnifiedGrowthFeedPage() {
  const { isHe, dir, t } = useStudioLang();
  const [posts, setPosts] = useState<UnifiedGrowthPost[]>([]);
  const [imports, setImports] = useState<PlatformImportItem[]>([]);
  const [activeFilter, setActiveFilter] = useState<"all" | GrowthAssetKind>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"trust" | "newest" | "popular">("trust");
  const [visibleLimit, setVisibleLimit] = useState<number>(12);
  const [studioOpen, setStudioOpen] = useState(false);
  const [selectedImport, setSelectedImport] = useState<PlatformImportItem | null>(null);

  useEffect(() => {
    setPosts(loadPersistentPosts(isHe));
    setImports(loadPlatformImports(isHe));

    syncFeedFromCloud(isHe).then((merged) => setPosts(merged));
    fetchLivePlatformImports(isHe).then((liveItems) => setImports(liveItems));

    const syncHandler = () => {
      setPosts(loadPersistentPosts(isHe));
      setImports(loadPlatformImports(isHe));
    };
    window.addEventListener("storage", syncHandler);
    window.addEventListener("proofcraft:sync-now", syncHandler);
    return () => {
      window.removeEventListener("storage", syncHandler);
      window.removeEventListener("proofcraft:sync-now", syncHandler);
    };
  }, [isHe]);

  function updateAndSave(updater: (prev: UnifiedGrowthPost[]) => UnifiedGrowthPost[]) {
    setPosts((prev) => {
      const next = updater(prev);
      savePersistentPosts(next);
      return next;
    });
  }

  function handlePublish(newPost: UnifiedGrowthPost) {
    updateAndSave((prev) => [newPost, ...prev]);
    setSelectedImport(null);
  }

  function handleVerify(id: string) {
    updateAndSave((prev) => prev.map((p) => (p.id === id ? { ...p, verifyCount: p.verifyCount + 1 } : p)));
  }

  function handleTrackClick(id: string) {
    updateAndSave((prev) => prev.map((p) => (p.id === id ? { ...p, clickCount: p.clickCount + 1 } : p)));
  }

  function handleTrackShare(id: string) {
    updateAndSave((prev) => prev.map((p) => (p.id === id ? { ...p, shareCount: p.shareCount + 1 } : p)));
  }

  function handleDelete(id: string) {
    updateAndSave((prev) => prev.filter((p) => p.id !== id));
  }

  function handleRenew(id: string) {
    const nextExp = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
    updateAndSave((prev) => prev.map((p) => (p.id === id ? { ...p, expiresAt: nextExp } : p)));
  }

  function handleAddFeedback(id: string, badge: string, text: string) {
    const comment = {
      id: "fb-" + Date.now(),
      author: t("Community Member", "חבר קהילה"),
      badge,
      text,
      createdAt: new Date().toISOString(),
    };
    updateAndSave((prev) => prev.map((p) => (p.id === id ? { ...p, feedbacks: [comment, ...p.feedbacks] } : p)));
  }

  const kpis = useMemo(() => {
    const visible = posts.filter((p) => !p.adminHidden);
    return visible.reduce(
      (acc, p) => {
        acc.totalAssets += 1;
        acc.verifications += p.verifyCount;
        acc.clicks += p.clickCount;
        acc.shares += p.shareCount;
        return acc;
      },
      { totalAssets: 0, verifications: 0, clicks: 0, shares: 0 }
    );
  }, [posts]);

  const filteredPosts = useMemo(() => {
    const visible = posts.filter((p) => !p.adminHidden);
    const byKind = activeFilter === "all" ? visible : visible.filter((p) => p.assetKind === activeFilter);
    const q = searchQuery.trim().toLowerCase();
    const bySearch = q
      ? byKind.filter(
          (p) =>
            p.projectTitle.toLowerCase().includes(q) ||
            p.summary.toLowerCase().includes(q) ||
            p.authorName.toLowerCase().includes(q)
        )
      : byKind;

    return [...bySearch].sort((a, b) => {
      const pinDiff = Number(Boolean(b.pinnedByAdmin)) - Number(Boolean(a.pinnedByAdmin));
      if (pinDiff !== 0) return pinDiff;
      if (sortBy === "popular") return (b.clickCount + b.shareCount) - (a.clickCount + a.shareCount);
      if (sortBy === "newest") return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      return calculateTrustScore(b) - calculateTrustScore(a);
    });
  }, [posts, activeFilter, searchQuery, sortBy]);

  const starterBlueprints = useMemo(() => getQuickStarterBlueprints(isHe), [isHe]);
  return (
    <main
      dir={dir}
      style={{ minHeight: "100vh", background: "#0b0f17", color: "#f8fafc", padding: "24px 16px 64px" }}
    >

      <style>{`
        .pc-feed-wrap { max-width: 1240px; margin: 0 auto; display: flex; flex-direction: column; gap: 20px; }
        .pc-kpi-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; }
        .pc-steps-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }
        .pc-cards-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 20px; align-items: stretch; }
        .pc-empty-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; margin-top: 18px; }
        @media (max-width: 1024px) {
          .pc-cards-grid, .pc-empty-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .pc-kpi-grid, .pc-steps-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        }
        @media (max-width: 640px) {
          .pc-cards-grid, .pc-empty-grid, .pc-kpi-grid, .pc-steps-grid { grid-template-columns: 1fr; }
        }
      `}</style>
      <div className="pc-feed-wrap">
        <header
          style={{
            background: "linear-gradient(135deg, #131a26 0%, #192234 100%)",
            border: "1px solid rgba(151, 117, 250, 0.25)",
            borderRadius: "18px",
            padding: "24px",
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "16px",
          }}
        >
          <div style={{ maxWidth: "720px" }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "rgba(151,117,250,0.14)", border: "1px solid rgba(151,117,250,0.3)", color: "#d8b4fe", borderRadius: "999px", padding: "4px 12px", fontSize: "12px", fontWeight: 700, marginBottom: "10px" }}>
              <span>⚡ Tanami360 & ProofCraft</span>
              <span>•</span>
              <span>{t("Unified Growth, Deals & AI Showcase", "מרכז הצמיחה, הדילים ומערכות ה-AI המאומתות")}</span>
            </div>
            <h1 style={{ margin: "0 0 8px 0", fontSize: "26px", fontWeight: 900, color: "#ffffff", lineHeight: 1.25 }}>
              {t("Turn Any Link, AI System or Service Into a Live Revenue Asset", "הפוך כל קישור, מערכת AI או שירות לנכס מכירה חי ב-3 לחיצות")}
            </h1>
            <p style={{ margin: 0, fontSize: "14px", color: "#94a3b8", lineHeight: 1.5 }}>
              {t(
                "Import verified affiliate offers, paid services, or live builds from your workspace — add visual overlays and share with verified social proof.",
                "ייבא קישורי שותפים מאומתים, שירותים בתשלום או מערכות חיות מהסטודיו — הוסף שכבות מסר ושתף עם הוכחת ביצועים אמיתית."
              )}
            </p>
          </div>

          <button
            type="button"
            onClick={() => { setSelectedImport(null); setStudioOpen(true); }}
            style={{ background: "linear-gradient(90deg, #9775fa 0%, #2481cc 100%)", border: "none", color: "#ffffff", borderRadius: "12px", padding: "13px 22px", fontSize: "14px", fontWeight: 800, cursor: "pointer", boxShadow: "0 8px 22px rgba(151,117,250,0.32)" }}
          >
            {t("+ Create Growth Asset / Video", "+ צור נכס / סרטון חדש")}
          </button>
        </header>

        <section className="pc-kpi-grid">
          {[
            { label: t("Active Verified Assets", "נכסים פעילים בפיד"), val: kpis.totalAssets, color: "#c084fc" },
            { label: t("Community Verifications", "אימותי קהילה"), val: kpis.verifications, color: "#51cf66" },
            { label: t("Offer & System Clicks", "הקלקות להצעות"), val: kpis.clicks, color: "#38bdf8" },
            { label: t("Organic WhatsApp Shares", "שיתופים אורגניים"), val: kpis.shares, color: "#fcc419" },
          ].map((k) => (
            <div key={k.label} style={{ background: "#131a26", border: "1px solid rgba(148,163,184,0.14)", borderRadius: "14px", padding: "16px 18px" }}>
              <div style={{ fontSize: "12px", color: "#94a3b8", fontWeight: 600 }}>{k.label}</div>
              <div style={{ fontSize: "26px", fontWeight: 900, color: k.color, marginTop: "4px" }}>{k.val}</div>
            </div>
          ))}
        </section>

        <section className="pc-steps-grid">
          {[
            { step: "1", title: t("1-Click Platform Import", "ייבוא בלחיצה"), desc: t("Pull links or projects from your Studio", "בחר קישור שותפים או פרויקט מוכן") },
            { step: "2", title: t("Overlays & Audio Studio", "שכבות-על וסאונד"), desc: t("Add promo badge, subtitles & voice", "הוסף מדבקת הטבה, כתוביות וקריינות") },
            { step: "3", title: t("Organic WhatsApp Share", "שיתוף ויראלי"), desc: t("Distribute clean conversion cards", "הפץ לוואטסאפ בלחיצה עם כרטיס נקי") },
            { step: "4", title: t("Live Portfolio Trust Sync", "פידבק לתיק העבודות"), desc: t("Every verification boosts your profile", "כל אימות ותגובה מחזקים את האמון") },
          ].map((st) => (
            <div key={st.step} style={{ display: "flex", alignItems: "flex-start", gap: "10px", background: "rgba(19,26,38,0.75)", border: "1px solid rgba(148,163,184,0.12)", borderRadius: "12px", padding: "14px" }}>
              <span style={{ width: "26px", height: "26px", borderRadius: "8px", background: "rgba(151,117,250,0.2)", color: "#d8b4fe", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "12px", fontWeight: 800, flexShrink: 0 }}>
                {st.step}
              </span>
              <div>
                <div style={{ fontSize: "13px", fontWeight: 800, color: "#ffffff" }}>{st.title}</div>
                <div style={{ fontSize: "11px", color: "#94a3b8", marginTop: "2px" }}>{st.desc}</div>
              </div>
            </div>
          ))}
        </section>
        <section
          style={{
            background: "#131a26",
            border: "1px solid rgba(148,163,184,0.14)",
            borderRadius: "16px",
            padding: "16px",
            display: "flex",
            flexDirection: "column",
            gap: "12px",
          }}
        >
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "10px" }}>
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px" }}>
              <span style={{ fontSize: "12px", fontWeight: 800, color: "#fcc419" }}>{t("⚡ Quick Launch from Studio:", "⚡ השקה מהירה ממוכנים:")}</span>
              {imports.slice(0, 3).map((imp) => (
                <button
                  key={imp.id}
                  type="button"
                  onClick={() => { setSelectedImport(imp); setStudioOpen(true); }}
                  style={{ background: "#1e293b", border: "1px solid #334155", color: "#e2e8f0", borderRadius: "8px", padding: "6px 12px", fontSize: "12px", fontWeight: 600, cursor: "pointer" }}
                >
                  {imp.badge} · {imp.title}
                </button>
              ))}
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center" }}>
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t("Search offers, AI tools, creators...", "חיפוש הצעות, כלי AI, יוצרים...")}
                style={{ background: "#0b0f17", border: "1px solid #334155", borderRadius: "9px", padding: "7px 12px", fontSize: "12px", color: "#fff", minWidth: "200px" }}
              />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as "trust" | "newest" | "popular")}
                style={{ background: "#0b0f17", border: "1px solid #334155", borderRadius: "9px", padding: "7px 10px", fontSize: "12px", color: "#cbd5e1", fontWeight: 700 }}
              >
                <option value="trust">{t("Sort: Highest Trust", "מיון: ציון אמון גבוה")}</option>
                <option value="newest">{t("Sort: Newest First", "מיון: הכי חדשים")}</option>
                <option value="popular">{t("Sort: Most Clicked", "מיון: הכי פופולריים")}</option>
              </select>
            </div>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", borderTop: "1px solid rgba(148,163,184,0.1)", paddingTop: "10px" }}>
            <button
              type="button"
              onClick={() => setActiveFilter("all")}
              style={{ background: activeFilter === "all" ? "#9775fa" : "#0b0f17", color: activeFilter === "all" ? "#0b0f17" : "#94a3b8", border: "1px solid #334155", borderRadius: "8px", padding: "6px 12px", fontSize: "12px", fontWeight: 800, cursor: "pointer" }}
            >
              {t("All Assets", "הכל")}
            </button>
            {(Object.keys(ASSET_META) as GrowthAssetKind[]).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setActiveFilter(k)}
                style={{ background: activeFilter === k ? "#9775fa" : "#0b0f17", color: activeFilter === k ? "#0b0f17" : "#94a3b8", border: "1px solid #334155", borderRadius: "8px", padding: "6px 12px", fontSize: "12px", fontWeight: 800, cursor: "pointer" }}
              >
                {isHe ? ASSET_META[k].labelHe : ASSET_META[k].labelEn}
              </button>
            ))}
          </div>
        </section>

        {filteredPosts.length === 0 ? (
          <section
            style={{
              background: "linear-gradient(135deg, #131a26 0%, #0f1623 100%)",
              border: "1px dashed rgba(151, 117, 250, 0.35)",
              borderRadius: "18px",
              padding: "28px 22px",
              textAlign: "center",
            }}
          >
            <div style={{ fontSize: "32px", marginBottom: "8px" }}>🚀</div>
            <h2 style={{ margin: "0 0 6px 0", fontSize: "20px", fontWeight: 900, color: "#ffffff" }}>
              {t("The Growth Feed is Clean & Ready for Your First Launch", "מרכז הצמיחה נקי ומוכן להשקה הראשונה שלך")}
            </h2>
            <p style={{ margin: "0 auto", maxWidth: "600px", fontSize: "13px", color: "#94a3b8", lineHeight: 1.5 }}>
              {t(
                "Pick one of the ready-made commercial blueprints below to open the studio pre-filled, customize your message, and publish in 15 seconds:",
                "בחר באחת מתבניות ההשקה העסקיות המוכנות למטה כדי לפתוח את הסטודיו ממולא מראש, להתאים את המסר ולפרסם תוך 15 שניות:"
              )}
            </p>

            <div className="pc-empty-grid" style={{ textAlign: isHe ? "right" : "left" }}>
              {starterBlueprints.map((bp) => (
                <div
                  key={bp.id}
                  style={{
                    background: "#0b0f17",
                    border: "1px solid rgba(148,163,184,0.16)",
                    borderRadius: "14px",
                    padding: "16px",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    gap: "12px",
                  }}
                >
                  <div>
                    <span style={{ display: "inline-block", background: "rgba(151,117,250,0.16)", color: "#d8b4fe", borderRadius: "999px", padding: "3px 10px", fontSize: "11px", fontWeight: 700, marginBottom: "8px" }}>
                      {bp.badge}
                    </span>
                    <div style={{ fontSize: "14px", fontWeight: 800, color: "#ffffff", marginBottom: "4px" }}>{bp.title}</div>
                    <div style={{ fontSize: "12px", color: "#94a3b8", lineHeight: 1.45 }}>{bp.summary}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => { setSelectedImport(bp); setStudioOpen(true); }}
                    style={{ background: "#1e293b", border: "1px solid rgba(151,117,250,0.4)", color: "#ffffff", borderRadius: "10px", padding: "8px 12px", fontSize: "12px", fontWeight: 700, cursor: "pointer" }}
                  >
                    {t("Launch with This Blueprint ↗", "השק עם תבנית זו ↗")}
                  </button>
                </div>
              ))}
            </div>
          </section>
        ) : (
          <>
          <section className="pc-cards-grid">
            {Array.from(new Map(filteredPosts.map((item) => [item.id, item])).values()).slice(0, visibleLimit).map((post) => (
              <BentoShowcaseCard
                key={post.id}
                post={post}
                isHe={isHe}
                onVerify={handleVerify}
                onTrackClick={handleTrackClick}
                onTrackShare={handleTrackShare}
                onRenew={handleRenew}
                onAddFeedback={handleAddFeedback}
                onDelete={handleDelete}
              />
            ))}
          </section>
          {filteredPosts.length > visibleLimit && (
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "12px", marginTop: "8px", flexWrap: "wrap" }}>
              <button type="button" onClick={() => setVisibleLimit((prev) => prev + 12)} style={{ padding: "10px 22px", borderRadius: "12px", background: "#131a26", border: "1px solid rgba(151,117,250,0.45)", color: "#f8fafc", fontSize: "13px", fontWeight: 800, cursor: "pointer" }}>
                {t(`Load More (${visibleLimit} of ${filteredPosts.length})`, `טען פרסומים נוספים (מציג ${visibleLimit} מתוך ${filteredPosts.length})`)}
              </button>
            </div>
          )}
          </>
        )}
      </div>

      <UnifiedStudioModal
        open={studioOpen}
        isHe={isHe}
        onClose={() => setStudioOpen(false)}
        onPublish={handlePublish}
        initialImport={selectedImport}
        imports={imports}
      />
    </main>
  );
}