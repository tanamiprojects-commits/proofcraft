"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useStudioLang } from "@/lib/i18n-engine";
import {
  DecodedBentoPost,
  decodeBentoRow,
  encodeBentoSummary,
} from "@/lib/bento-feed-engine";
import BentoCardBuilder, { AffiliateQuickItem } from "@/components/feed/BentoCardBuilder";
import BentoShowcaseCard from "@/components/feed/BentoShowcaseCard";

const FALLBACK_ROWS = [
  {
    id: "seed-1",
    author_name: "Tanami360",
    project_title: "ProofCraft Smart Feed & Bento Studio",
    live_url: "https://tanami360.com",
    summary: "אולפן שיווק אורגני, כרטיסי Bento אחידים ומקרן שקופיות עם הקלטת קול מובנית.",
    post_type: "build_proof",
    price_badge: "v128 LIVE",
    boost_credits: 24,
  },
  {
    id: "seed-2",
    author_name: "Affiliate360",
    project_title: "חבילת שותפים מאומתת + כלי AI לעסקים",
    live_url: "https://tanami360.com",
    summary: "ייבוא קישורי שותפים בלחיצה, תבניות המרה מהירות ושיתוף חכם לוואטסאפ.",
    post_type: "verified_deal",
    price_badge: "🔥 מומלץ",
    boost_credits: 18,
  },
];

export default function FeedPage() {
  const { lang } = useStudioLang();
  const isHe = lang === "he";

  const [posts, setPosts] = useState<DecodedBentoPost[]>([]);
  const [affiliateLinks, setAffiliateLinks] = useState<AffiliateQuickItem[]>([]);
  const [builderOpen, setBuilderOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<DecodedBentoPost | null>(null);
  const [filterPreset, setFilterPreset] = useState<string>("all");

  const [a11yOpen, setA11yOpen] = useState(false);
  const [largeText, setLargeText] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const [stopMotion, setStopMotion] = useState(false);

  const loadFeed = useCallback(async () => {
    try {
      const res = await fetch("/api/feed", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        const rows = Array.isArray(data?.posts) ? data.posts : Array.isArray(data) ? data : [];
        if (rows.length > 0) {
          setPosts(rows.map((r: Parameters<typeof decodeBentoRow>[0]) => decodeBentoRow(r, isHe)));
          return;
        }
      }
    } catch { /* fallback below */ }
    setPosts(FALLBACK_ROWS.map((r) => decodeBentoRow(r, isHe)));
  }, [isHe]);

  useEffect(() => {
    loadFeed();
    try {
      const rawAff = localStorage.getItem("proofcraft_affiliate_links");
      if (rawAff) {
        const parsed = JSON.parse(rawAff);
        if (Array.isArray(parsed)) setAffiliateLinks(parsed);
      }
    } catch { /* ignore */ }
  }, [loadFeed]);

  const handleSaveCard = async (payload: {
    id?: string;
    author_name: string;
    project_title: string;
    live_url: string;
    summary: string;
    post_type: string;
    price_badge: string | null;
  }) => {
    const newRow = {
      id: payload.id || `local-${Date.now()}`,
      ...payload,
      boost_credits: 10,
      created_at: new Date().toISOString(),
    };
    setPosts((prev) => {
      const decoded = decodeBentoRow(newRow, isHe);
      return payload.id ? prev.map((p) => (p.id === payload.id ? decoded : p)) : [decoded, ...prev];
    });
    setBuilderOpen(false);
    setEditingPost(null);
    try {
      await fetch("/api/feed", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    } catch { /* optimistic UI preserved */ }
  };

  const handleVerifyBoost = (postId: string) => {
    setPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, boost_credits: p.boost_credits + 2, isFeatured: p.boost_credits + 2 >= 15 } : p))
    );
  };

  const handleCloneTemplate = (post: DecodedBentoPost) => {
    setEditingPost({
      ...post,
      id: "",
      project_title: `${post.project_title} (${isHe ? "עותק" : "Copy"})`,
    });
    setBuilderOpen(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleAddFeedback = (postId: string, note: string) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        const nextNotes = [...(p.spec.feedbackNotes || []), { author: isHe ? "חבר קהילה" : "Member", text: note, createdAt: new Date().toISOString() }];
        const nextSpec = { ...p.spec, feedbackNotes: nextNotes };
        encodeBentoSummary(p.cleanSummary, nextSpec);
        return { ...p, spec: nextSpec };
      })
    );
  };
  const filteredPosts = useMemo(() => {
    if (filterPreset === "all") return posts;
    return posts.filter((p) => p.spec.preset === filterPreset);
  }, [posts, filterPreset]);

  return (
    <main
      dir={isHe ? "rtl" : "ltr"}
      style={{
        minHeight: "100vh",
        padding: "24px 16px 64px",
        maxWidth: "1240px",
        margin: "0 auto",
        fontSize: largeText ? "112%" : "100%",
        filter: highContrast ? "contrast(1.22)" : "none",
      }}
    >
      {stopMotion && (
        <style>{`*, *::before, *::after { animation: none !important; transition: none !important; }`}</style>
      )}

      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "14px", marginBottom: "22px", paddingBottom: "16px", borderBottom: "1px solid rgba(51,65,85,0.5)" }}>
        <div>
          <h1 style={{ margin: 0, fontSize: "1.65rem", fontWeight: 900, color: "#f8fafc" }}>
            {isHe ? "✨ לוח החשיפה והתבניות של ProofCraft" : "✨ ProofCraft Bento Showcase & Feed"}
          </h1>
          <p style={{ margin: "4px 0 0", fontSize: "0.9rem", color: "#94a3b8" }}>
            {isHe ? "כרטיסים חכמים, סרטוני שקופיות עם קול, ושיווק אורגני מאומת." : "Smart cards, voice-synced slide stories, and verified organic growth."}
          </p>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "10px", position: "relative" }}>
          <button
            type="button"
            onClick={() => setA11yOpen((o) => !o)}
            aria-label={isHe ? "תפריט נגישות" : "Accessibility menu"}
            style={{ padding: "9px 13px", borderRadius: "12px", background: "rgba(15,23,42,0.9)", color: "#e2e8f0", border: "1px solid #334155", cursor: "pointer", fontSize: "0.85rem", fontWeight: 700 }}
          >
            ♿ {isHe ? "נגישות" : "A11y"}
          </button>

          <button
            type="button"
            onClick={() => { setEditingPost(null); setBuilderOpen((b) => !b); }}
            style={{ padding: "10px 18px", borderRadius: "12px", background: "linear-gradient(135deg, #38bdf8, #818cf8)", color: "#090d16", fontWeight: 900, border: 0, cursor: "pointer", fontSize: "0.9rem" }}
          >
            {builderOpen ? (isHe ? "✕ סגור אולפן" : "✕ Close Builder") : (isHe ? "+ צור כרטיס פרסום חדש" : "+ Create New Card")}
          </button>

          {a11yOpen && (
            <div style={{ position: "absolute", top: "48px", insetInlineEnd: 0, zIndex: 40, width: "220px", padding: "12px", borderRadius: "14px", background: "#0f172a", border: "1px solid #475569", boxShadow: "0 16px 36px rgba(0,0,0,0.55)", display: "grid", gap: "8px" }}>
              <button type="button" onClick={() => setLargeText((v) => !v)} style={{ padding: "7px 10px", borderRadius: "8px", background: largeText ? "#38bdf8" : "#1e293b", color: largeText ? "#090d16" : "#f8fafc", border: 0, textAlign: "start", cursor: "pointer", fontSize: "0.82rem", fontWeight: 700 }}>
                A+ {isHe ? "הגדלת טקסט" : "Larger Text"}
              </button>
              <button type="button" onClick={() => setHighContrast((v) => !v)} style={{ padding: "7px 10px", borderRadius: "8px", background: highContrast ? "#fbbf24" : "#1e293b", color: highContrast ? "#090d16" : "#f8fafc", border: 0, textAlign: "start", cursor: "pointer", fontSize: "0.82rem", fontWeight: 700 }}>
                ◐ {isHe ? "ניגודיות גבוהה" : "High Contrast"}
              </button>
              <button type="button" onClick={() => setStopMotion((v) => !v)} style={{ padding: "7px 10px", borderRadius: "8px", background: stopMotion ? "#34d399" : "#1e293b", color: stopMotion ? "#090d16" : "#f8fafc", border: 0, textAlign: "start", cursor: "pointer", fontSize: "0.82rem", fontWeight: 700 }}>
                ⏸ {isHe ? "עצירת אנימציות" : "Stop Animations"}
              </button>
            </div>
          )}
        </div>
      </header>

      {builderOpen && (
        <BentoCardBuilder
          isHe={isHe}
          editingPost={editingPost}
          affiliateLinks={affiliateLinks}
          onSaved={handleSaveCard}
          onCancel={() => { setBuilderOpen(false); setEditingPost(null); }}
        />
      )}

      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "18px" }}>
        {[
          { id: "all", labelHe: "הכל", labelEn: "All" },
          { id: "hot_deal", labelHe: "🔥 דילים ושותפים", labelEn: "🔥 Hot Deals" },
          { id: "ai_build", labelHe: "🚀 מערכות AI", labelEn: "🚀 AI Systems" },
          { id: "pro_service", labelHe: "⭐ שירותים", labelEn: "⭐ Services" },
          { id: "content_pack", labelHe: "💎 חבילות תוכן", labelEn: "💎 Content Packs" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilterPreset(tab.id)}
            style={{
              padding: "6px 14px",
              borderRadius: "999px",
              border: filterPreset === tab.id ? "1px solid #38bdf8" : "1px solid #1e293b",
              background: filterPreset === tab.id ? "rgba(56,189,248,0.16)" : "rgba(15,23,42,0.7)",
              color: filterPreset === tab.id ? "#38bdf8" : "#94a3b8",
              fontSize: "0.82rem",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            {isHe ? tab.labelHe : tab.labelEn}
          </button>
        ))}
      </div>

      <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(310px, 1fr))", gap: "18px", gridAutoRows: "1fr", alignItems: "stretch" }}>
        {filteredPosts.map((post) => (
          <BentoShowcaseCard
            key={post.id}
            post={post}
            isHe={isHe}
            onVerifyBoost={handleVerifyBoost}
            onCloneTemplate={handleCloneTemplate}
            onAddFeedback={handleAddFeedback}
          />
        ))}
      </section>
    </main>
  );
}