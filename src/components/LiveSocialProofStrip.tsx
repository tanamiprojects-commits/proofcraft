"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Flame, ExternalLink, ShieldCheck, ArrowUpRight, Sparkles } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useStudioLang } from "@/lib/i18n-engine";

interface LiveProofPost {
  id: string;
  author_name: string;
  project_title: string;
  live_url: string;
  post_type?: string;
  boost_count?: number;
}

const FALLBACK_POSTS: LiveProofPost[] = [
  {
    id: "demo-1",
    author_name: "Tanami360 Lab",
    project_title: "SmartForm AI — מערכת טפסים ואוטומציית לידים",
    live_url: "https://tanami360.com",
    post_type: "ai_system",
    boost_count: 48,
  },
  {
    id: "demo-2",
    author_name: "ProofCraft Studio",
    project_title: "Zero-Knowledge Vault — ניהול מפתחות API מאובטח",
    live_url: "/vault",
    post_type: "ai_system",
    boost_count: 39,
  },
  {
    id: "demo-3",
    author_name: "Affiliate Hub IL",
    project_title: "מנוע שיווק שותפים רב-רשתי עם גילוי נאות אוטומטי",
    live_url: "/affiliate",
    post_type: "verified_deal",
    boost_count: 31,
  },
];

function resolveTargetUrl(rawUrl: string, title: string, postType?: string): string {
  const u = (rawUrl || "").trim();
  const t = (title || "").toLowerCase();
  if (!u || u === "https://vercel.app" || u === "https://vercel.app") {
    if (t.includes("vault") || t.includes("כספת")) return "/vault";
    if (t.includes("affiliate") || t.includes("שותפים") || postType === "verified_deal") return "/affiliate";
    if (t.includes("context") || t.includes("הקשר")) return "/context-studio";
    if (t.includes("smartform") || t.includes("טפסים")) return "https://tanami360.com";
    return "/feed";
  }
  return u;
}
export default function LiveSocialProofStrip() {
  const { dir, t } = useStudioLang();
  const [posts, setPosts] = useState<LiveProofPost[]>(FALLBACK_POSTS);
  const [isLiveDb, setIsLiveDb] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadTopProofs() {
      try {
        const { data, error } = await supabase
          .from("feed_posts")
          .select("id, author_name, project_title, live_url, post_type, boost_count")
          .eq("is_approved", true)
          .order("boost_count", { ascending: false })
          .limit(3);

        if (!error && data && data.length > 0 && active) {
          const normalized = (data as LiveProofPost[]).map((item) => ({
            ...item,
            live_url: resolveTargetUrl(item.live_url, item.project_title, item.post_type),
          }));
          setPosts(normalized);
          setIsLiveDb(true);
        }
      } catch {}
    }
    loadTopProofs();
    return () => { active = false; };
  }, []);

  return (
    <div dir={dir} style={{ maxWidth: 1180, margin: "22px auto 0", padding: "0 16px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, marginBottom: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "4px 10px", borderRadius: 999, background: "rgba(251, 191, 36, 0.14)", border: "1px solid rgba(251, 191, 36, 0.35)", color: "#fbbf24", fontSize: 11, fontWeight: 800 }}>
            <Flame size={13} /> {isLiveDb ? t("LIVE COMMUNITY PROOF", "הוכחה חברתית חיה מהקהילה") : t("FEATURED VERIFIED BUILDS", "מערכות ודילים מאומתים")}
          </span>
          <span style={{ fontSize: 12.5, color: "#94a3b8" }}>{t("Top boosted live deployments & verified deals", "3 הפרויקטים והדילים המובילים בדירוג הקהילה")}</span>
        </div>
        <Link href="/feed" style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12.5, fontWeight: 800, color: "#38bdf8", textDecoration: "none" }}>
          <Sparkles size={13} /> {t("Explore Full Live Feed", "לכל הקיר החי והדילים")} <ArrowUpRight size={14} />
        </Link>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 12 }}>
        {posts.map((post) => {
          const targetHref = resolveTargetUrl(post.live_url, post.project_title, post.post_type);
          const isInternal = targetHref.startsWith("/");
          return (
            <div key={post.id} style={{ padding: 15, borderRadius: 16, background: "rgba(15, 23, 42, 0.72)", border: "1px solid rgba(56, 189, 248, 0.18)", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 10 }}>
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 6 }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 11, fontWeight: 700, color: "#34d399" }}>
                    <ShieldCheck size={13} /> {post.author_name || "Verified Builder"}
                  </span>
                  <span style={{ fontSize: 11, fontWeight: 800, color: "#fbbf24", background: "rgba(251,191,36,0.1)", padding: "2px 8px", borderRadius: 999 }}>
                    ⚡ {post.boost_count ?? 12} Boost
                  </span>
                </div>
                <div style={{ fontSize: 14, fontWeight: 800, color: "#f8fafc", lineHeight: 1.4 }}>{post.project_title}</div>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 8, borderTop: "1px solid rgba(148,163,184,0.12)" }}>
                <span style={{ fontSize: 11, color: "#94a3b8" }}>{post.post_type === "verified_deal" ? t("Verified Deal", "דיל מאומת") : t("Production AI Build", "מערכת AI חיה")}</span>
                {isInternal ? (
                  <Link href={targetHref} style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 12, fontWeight: 700, color: "#38bdf8", textDecoration: "none" }}>
                    {t("Inspect Live", "צפייה חיה")} <ArrowUpRight size={13} />
                  </Link>
                ) : (
                  <a href={targetHref} target="_blank" rel="noopener noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 12, fontWeight: 700, color: "#38bdf8", textDecoration: "none" }}>
                    {t("Inspect Live", "צפייה חיה")} <ExternalLink size={12} />
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
