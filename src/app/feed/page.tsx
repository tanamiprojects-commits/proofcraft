"use client";

import React, { useEffect, useMemo, useState } from "react";
import BentoShowcaseCard from "@/components/feed/BentoShowcaseCard";
import UnifiedStudioModal from "@/components/feed/UnifiedStudioModal";
import {
  ASSET_META,
  GrowthAssetKind,
  PlatformImportItem,
  UnifiedGrowthPost,
  loadPlatformImports,
  loadPersistentPosts,
  savePersistentPosts,
} from "@/lib/unified-growth-engine";

export default function UnifiedGrowthFeedPage() {
  const [isHe, setIsHe] = useState(true);
  const [posts, setPosts] = useState<UnifiedGrowthPost[]>([]);
  const [imports, setImports] = useState<PlatformImportItem[]>([]);
  const [activeFilter, setActiveFilter] = useState<"all" | GrowthAssetKind>("all");
  const [studioOpen, setStudioOpen] = useState(false);
  const [selectedImport, setSelectedImport] = useState<PlatformImportItem | null>(null);

  useEffect(() => {
    const savedLang = typeof window !== "undefined" ? window.localStorage.getItem("proofcraft_lang") : null;
    const he = savedLang !== "en";
    setIsHe(he);
    setPosts(loadPersistentPosts(he));
    setImports(loadPlatformImports(he));
    const syncHandler = () => { setPosts(loadPersistentPosts(he)); setImports(loadPlatformImports(he)); };
    window.addEventListener("storage", syncHandler);
    window.addEventListener("proofcraft:sync-now", syncHandler);
    return () => { window.removeEventListener("storage", syncHandler); window.removeEventListener("proofcraft:sync-now", syncHandler); };
  }, []);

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

  function handleDelete(id: string) { updateAndSave((prev) => prev.filter((p) => p.id !== id)); } function handleRenew(id: string) {
    const nextExp = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
    updateAndSave((prev) => prev.map((p) => (p.id === id ? { ...p, expiresAt: nextExp } : p)));
  }

  function handleAddFeedback(id: string, badge: string, text: string) {
    const comment = {
      id: "fb-" + Date.now(),
      author: isHe ? "חבר קהילה" : "Community Member",
      badge,
      text,
      createdAt: new Date().toISOString(),
    };
    updateAndSave((prev) => prev.map((p) => (p.id === id ? { ...p, feedbacks: [comment, ...p.feedbacks] } : p)));
  }

  const kpis = useMemo(() => {
    return posts.reduce(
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
    return [...byKind].sort((a, b) => Number(Boolean(b.pinnedByAdmin)) - Number(Boolean(a.pinnedByAdmin)));
  }, [posts, activeFilter]);
  return (
    <main
      dir={isHe ? "rtl" : "ltr"}
      style={{ minHeight: "100vh", background: "#0b0f17", color: "#f8fafc", padding: "28px 20px 64px" }}
    >
      <style>{`
        .pc-feed-wrap { max-width: 1240px; margin: 0 auto; display: flex; flex-direction: column; gap: 20px; }
        .pc-kpi-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; }
        .pc-steps-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }
        .pc-cards-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 20px; align-items: stretch; }
        @media (max-width: 1024px) {
          .pc-cards-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .pc-kpi-grid, .pc-steps-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        }
        @media (max-width: 640px) {
          .pc-cards-grid, .pc-kpi-grid, .pc-steps-grid { grid-template-columns: 1fr; }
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
          <div style={{ maxWidth: "700px" }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "rgba(151,117,250,0.14)", border: "1px solid rgba(151,117,250,0.3)", color: "#d8b4fe", borderRadius: "999px", padding: "4px 12px", fontSize: "12px", fontWeight: 700, marginBottom: "10px" }}>
              <span>⚡ Tanami360 & ProofCraft</span>
              <span>•</span>
              <span>{isHe ? "מרכז הצמיחה והנכסים המאומתים" : "Unified Growth & Feed Hub"}</span>
            </div>
            <h1 style={{ margin: "0 0 8px 0", fontSize: "26px", fontWeight: 900, color: "#ffffff", lineHeight: 1.25 }}>
              {isHe ? "הפוך כל קישור או מוצר לנכס שיווקי חי ב-3 לחיצות" : "Turn Any Link or Product Into a Live Growth Asset"}
            </h1>
            <p style={{ margin: 0, fontSize: "14px", color: "#94a3b8", lineHeight: 1.5 }}>
              {isHe
                ? "ייבא קישור שותפים או חבילת הקשר, הוסף שכבת מסר ומדבקה, ושתף לוואטסאפ עם הוכחת ביצועים חיה."
                : "Import an affiliate link or context pack, add visual overlays, and share organically."}
            </p>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            
            <button
              type="button"
              onClick={() => { setSelectedImport(null); setStudioOpen(true); }}
              style={{ background: "linear-gradient(90deg, #9775fa 0%, #2481cc 100%)", border: "none", color: "#ffffff", borderRadius: "12px", padding: "12px 20px", fontSize: "14px", fontWeight: 800, cursor: "pointer", boxShadow: "0 8px 20px rgba(151,117,250,0.3)" }}
            >
              {isHe ? "+ צור נכס / סרטון חדש" : "+ Create Growth Asset"}
            </button>
          </div>
        </header>

        <section className="pc-kpi-grid">
          {[
            { label: isHe ? "נכסים פעילים בפיד" : "Active Assets", val: kpis.totalAssets, color: "#c084fc" },
            { label: isHe ? "אימותי קהילה" : "Verifications", val: kpis.verifications, color: "#51cf66" },
            { label: isHe ? "הקלקות להצעות" : "Offer Clicks", val: kpis.clicks, color: "#38bdf8" },
            { label: isHe ? "שיתופים אורגניים" : "Organic Shares", val: kpis.shares, color: "#fcc419" },
          ].map((k) => (
            <div key={k.label} style={{ background: "#131a26", border: "1px solid rgba(148,163,184,0.14)", borderRadius: "14px", padding: "16px 18px" }}>
              <div style={{ fontSize: "12px", color: "#94a3b8", fontWeight: 600 }}>{k.label}</div>
              <div style={{ fontSize: "26px", fontWeight: 900, color: k.color, marginTop: "4px" }}>{k.val}</div>
            </div>
          ))}
        </section>

        <section className="pc-steps-grid">
          {[
            { step: "1", title: isHe ? "ייבוא בלחיצה" : "1-Click Import", desc: isHe ? "בחר קישור שותפים או פרויקט מוכן" : "Pick a ready link or project" },
            { step: "2", title: isHe ? "שכבות-על וסאונד" : "Overlays & Audio", desc: isHe ? "הוסף מדבקת הטבה, כתובית וקריינות" : "Add sticker, caption & voice" },
            { step: "3", title: isHe ? "שיתוף ויראלי" : "Organic Share", desc: isHe ? "הפץ לוואטסאפ בלחיצה עם כרטיס נקי" : "Share to WhatsApp in 1 click" },
            { step: "4", title: isHe ? "פידבק לתיק העבודות" : "Portfolio Sync", desc: isHe ? "כל אימות ותגובה מחזקים את האמון" : "Every review boosts your trust" },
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
            borderRadius: "14px",
            padding: "14px 16px",
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "12px",
          }}
        >
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px" }}>
            <span style={{ fontSize: "12px", fontWeight: 800, color: "#fcc419" }}>{isHe ? "⚡ השקה מהירה ממוכנים:" : "⚡ Quick Launch:"}</span>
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

          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
            <button
              type="button"
              onClick={() => setActiveFilter("all")}
              style={{ background: activeFilter === "all" ? "#9775fa" : "#0b0f17", color: activeFilter === "all" ? "#0b0f17" : "#94a3b8", border: "1px solid #334155", borderRadius: "8px", padding: "6px 12px", fontSize: "12px", fontWeight: 800, cursor: "pointer" }}
            >
              {isHe ? "הכל" : "All"}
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

        <section className="pc-cards-grid">
          {filteredPosts.map((post) => (
            <BentoShowcaseCard
              key={post.id}
              post={post}
              isHe={isHe}
              onVerify={handleVerify}
              onTrackClick={handleTrackClick}
              onTrackShare={handleTrackShare}
              onRenew={handleRenew} onDelete={handleDelete}
              onAddFeedback={handleAddFeedback}
            />
          ))}
        </section>
      </div>

      <UnifiedStudioModal
        open={studioOpen}
        isHe={isHe}
        onClose={() => setStudioOpen(false)}
        onPublish={handlePublish}
        initialImport={selectedImport}
      />
    </main>
  );
}