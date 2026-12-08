"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Compass, ShieldCheck, Link2, Sparkles, ExternalLink, Copy, CheckCircle2,
  AlertTriangle, Plus, BarChart3, Lock, Flame, ArrowRight, ArrowLeft,
  CheckSquare, Square, Megaphone, Send, X
} from "lucide-react";
import { supabase, ADMIN_EMAIL } from "@/lib/supabase";
import { useStudioLang } from "@/lib/i18n-engine";
import { sanitizePlainText } from "@/lib/security-utils";
import { logPaywallEvent, PaywallReason } from "@/lib/paywall-telemetry";
import {
  AffClick, AffKarmaEntry, AffLink, AffNetwork, AffPromptItem, AffUserAccount,
  buildMultiChannelAdCopy, CORE_AFF_NETWORKS, fetchAffiliateHubState, generateSmartSlug
} from "@/lib/affiliate-store";
import {
  loadPersistentPosts, savePersistentPosts, UnifiedGrowthPost
} from "@/lib/unified-growth-engine";
import Link360Drawer from "@/components/affiliate/Link360Drawer";
import CustomNetworkModal from "@/components/affiliate/CustomNetworkModal";
import AffiliateMonetizationModal from "@/components/affiliate/AffiliateMonetizationModal";
import ReferralRewardCard from "@/components/affiliate/ReferralRewardCard";
import SmartCampaignLauncher from "@/components/SmartCampaignLauncher";
import AffiliateAnalyticsPanel from "@/components/affiliate/AffiliateAnalyticsPanel";
import KarmaLedgerPanel from "@/components/affiliate/KarmaLedgerPanel";
import LinkHealthWatchdog from "@/components/affiliate/LinkHealthWatchdog";
import AffiliateBeginnerAcademy from "@/components/affiliate/AffiliateBeginnerAcademy";
import LinkLifecycleWorkbench from "@/components/affiliate/LinkLifecycleWorkbench";
import AffiliateUniversityOS from "@/components/affiliate/AffiliateUniversityOS";
import AffiliateDigitalBankOS from "@/components/affiliate/AffiliateDigitalBankOS";
import SmartLinkQrModal from "@/components/affiliate/SmartLinkQrModal";
import SocialSharePreviewCard from "@/components/affiliate/SocialSharePreviewCard";
import StarterStorefrontPack from "@/components/affiliate/StarterStorefrontPack";
import BusinessExitAndTrafficOS from "@/components/affiliate/BusinessExitAndTrafficOS";
import Affiliate360GrowthGuide from "@/components/affiliate/Affiliate360GrowthGuide";
import AffiliateCreatorWorkspace from "@/components/affiliate/AffiliateCreatorWorkspace";

const NETWORK_THEME: Record<string, { accent: string; glow: string; badgeHe: string; badgeEn: string }> = {
  aliexpress: { accent: "#fcc419", glow: "rgba(252, 196, 25, 0.2)", badgeHe: "אישור מיידי · מומלץ למתחילים", badgeEn: "Instant Approval · Beginner Friendly" },
  amazon: { accent: "#2481cc", glow: "rgba(36, 129, 204, 0.22)", badgeHe: "אמינות שיא · כלל 3 מכירות ב-180 יום", badgeEn: "High Trust · 180-Day 3-Sale Rule" },
  temu: { accent: "#9775fa", glow: "rgba(151, 117, 250, 0.22)", badgeHe: "עמלות גבוהות + בונוס התקנה", badgeEn: "High Commission + App Bonus" },
  ebay: { accent: "#60a5fa", glow: "rgba(96, 165, 250, 0.2)", badgeHe: "טכנולוגיה, חלקים ואספנות", badgeEn: "Tech, Parts & Collectibles" },
  israel_local: { accent: "#51cf66", glow: "rgba(81, 207, 102, 0.22)", badgeHe: "שוק ישראלי · תשלום בשקלים (₪)", badgeEn: "Israel Local Market (₪)" },
};

export default function AffiliateIncomeHubPage() {
  const { isHe, dir, t } = useStudioLang();
  const ArrowIcon = isHe ? ArrowLeft : ArrowRight;
  const workspaceRef = useRef<HTMLDivElement | null>(null);
  const stageAreaRef = useRef<HTMLDivElement | null>(null);
  const titleInputRef = useRef<HTMLInputElement | null>(null);
  const stage3PanelRef = useRef<HTMLDivElement | null>(null);

  const [userId, setUserId] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string>("");
  const [activeStage, setActiveStage] = useState<1 | 2 | 3 | 4>(1);
  const [networks, setNetworks] = useState<AffNetwork[]>(CORE_AFF_NETWORKS);
  const [prompts, setPrompts] = useState<AffPromptItem[]>([]);
  const [accounts, setAccounts] = useState<AffUserAccount[]>([]);
  const [links, setLinks] = useState<AffLink[]>([]);
  const [clicks, setClicks] = useState<AffClick[]>([]);
  const [karma, setKarma] = useState<AffKarmaEntry[]>([]);
  const [isPro, setIsPro] = useState(false);
  const [qrLink, setQrLink] = useState<AffLink | null>(null);
  const [boostCredits, setBoostCredits] = useState(10);
  const [referralCode, setReferralCode] = useState("");
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");
  const [publishedIds, setPublishedIds] = useState<Record<string, boolean>>({});
  const [guideModalOpen, setGuideModalOpen] = useState(false);
  const [autoOpenSlug, setAutoOpenSlug] = useState<string | null>(null);
  const [starterBanner, setStarterBanner] = useState(false);

  const [selectedNetSlug, setSelectedNetSlug] = useState("aliexpress");
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [tagInput, setTagInput] = useState("");
  const [couponInput, setCouponInput] = useState("");
  const [salesCountInput, setSalesCountInput] = useState(0);

  const [newNetSlug, setNewNetSlug] = useState("aliexpress");
  const [newFolder, setNewFolder] = useState("דילים כלליים");
  const [newTitle, setNewTitle] = useState("");
  const [newUrl, setNewUrl] = useState("");
  const [newPrice, setNewPrice] = useState("");
  const [newSummary, setNewSummary] = useState("");
  const [folderFilter, setFolderFilter] = useState("ALL");
  const [stage4Tab, setStage4Tab] = useState<"share" | "ai" | "growth">("share");
  const [stage3View, setStage3View] = useState<"links" | "workbench" | "bank" | "health">("links");
  const [active360Link, setActive360Link] = useState<AffLink | null>(null);

  const [bridgeProduct, setBridgeProduct] = useState("");
  const [bridgePrice, setBridgePrice] = useState("");
  const [bridgeBenefit, setBridgeBenefit] = useState("");
  const [proModalOpen, setProModalOpen] = useState(false);
  const [adminPreviewStage, setAdminPreviewStage] = useState<number | null>(null);
  const [streakDays, setStreakDays] = useState(0);
  const isAdmin = Boolean(userEmail && userEmail.toLowerCase() === ADMIN_EMAIL.toLowerCase());
  const realEffectivePro = isAdmin || isPro;
  const effectivePro = adminPreviewStage !== null && isAdmin ? false : realEffectivePro;
  const [customNetOpen, setCustomNetOpen] = useState(false);
  const [govRules, setGovRules] = useState<{ freeLinksLimit: number; progressiveUnlockEnabled: boolean }>({ freeLinksLimit: 3, progressiveUnlockEnabled: true });
  useEffect(() => {
    (async () => {
      try {
        const { data } = await supabase.from("site_settings").select("value").eq("key", "affiliate_governance_rules").maybeSingle();
        if (data?.value) {
          const parsed = typeof data.value === "string" ? JSON.parse(data.value) : data.value;
          setGovRules((prev) => ({ ...prev, ...parsed }));
        }
      } catch {}
    })();
  }, []);

  // Realtime: admin changes governance → all connected users see them live
  useEffect(() => {
    const channel = supabase
      .channel("affiliate-gov-live")
      .on("postgres_changes" as any,
        { event: "*", schema: "public", table: "site_settings", filter: "key=eq.affiliate_governance_rules" } as any,
        (payload: any) => {
          try {
            const raw = payload?.new?.value;
            if (raw) {
              const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
              setGovRules((prev) => ({ ...prev, ...parsed }));
            }
          } catch {}
        })
      .subscribe();
    return () => { try { supabase.removeChannel(channel); } catch {} };
  }, []);

  const logPaywall = (reason: PaywallReason, stageOverride?: number) => {
    logPaywallEvent({
      supabase,
      userId,
      reason,
      stage: stageOverride ?? activeStage,
      metadata: { linksCount: links.length, freeLimit: govRules.freeLinksLimit, effectivePro },
    });
  };
  const notify = (msg: string) => { setToast(msg); setTimeout(() => setToast(""), 3600); };
  const focusElement = (el: HTMLElement | null) => {
    if (!el) return;
    setTimeout(() => el.scrollIntoView({ behavior: "smooth", block: "start" }), 70);
  };
  const unlockedStage: 1 | 2 | 3 | 4 = adminPreviewStage !== null && isAdmin
    ? (Math.max(1, Math.min(4, adminPreviewStage)) as 1 | 2 | 3 | 4)
    : (isAdmin || effectivePro || !govRules.progressiveUnlockEnabled)
      ? 4
      : (links.length >= 1 ? 4 : (accounts.length >= 1 ? 3 : 2));
  const nextMission = unlockedStage === 3
    ? { stage: 3 as const, color: "#9775fa", bg: "rgba(151,117,250,0.15)", border: "rgba(151,117,250,0.4)", glow: "rgba(151,117,250,0.15)",
        he: "צור את הקישור החכם הראשון שלך", en: "Create your first smart link",
        ctaHe: "צור קישור", ctaEn: "Create Link" }
    : { stage: 2 as const, color: "#fcc419", bg: "rgba(252,196,25,0.15)", border: "rgba(252,196,25,0.4)", glow: "rgba(252,196,25,0.15)",
        he: "אמת את מזהה השותף שלך", en: "Verify your partner ID",
        ctaHe: "אמת עכשיו", ctaEn: "Verify Now" };
  const goToStage = (stage: 1 | 2 | 3 | 4) => {
    if (stage > unlockedStage) { logPaywall("stage_locked", stage); setProModalOpen(true); return; }
    setActiveStage(stage);
    setTimeout(() => {
      focusElement(stageAreaRef.current);
      if (stage === 3) setTimeout(() => titleInputRef.current?.focus(), 220);
    }, 60);
  };
  const switchStage3 = (v: "links" | "workbench" | "bank" | "health") => { setStage3View(v); focusElement(stage3PanelRef.current); };
  const prevLinksCountRef = useRef(0);
  const prevUnlockedStageRef = useRef<number>(2);
  const [celebrationActive, setCelebrationActive] = useState(false);
  useEffect(() => {
    if (!loading && prevLinksCountRef.current > 0 && links.length > prevLinksCountRef.current && !effectivePro && links.length > govRules.freeLinksLimit) { logPaywall("link_quota_reactive"); setProModalOpen(true);
    }
    prevLinksCountRef.current = links.length;
  }, [links.length, effectivePro, govRules.freeLinksLimit, loading]);

  useEffect(() => {
    const wasLess = prevUnlockedStageRef.current < 4;
    prevUnlockedStageRef.current = unlockedStage;
    if (!wasLess || unlockedStage !== 4 || effectivePro) return;
    setCelebrationActive(true);
    const timer = setTimeout(() => setCelebrationActive(false), 4500);
    return () => clearTimeout(timer);
  }, [unlockedStage, effectivePro]);

  useEffect(() => {
    if (!userId || loading) return;
    (async () => {
      try {
        const today = new Date().toISOString().slice(0, 10);
        const yest = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
        const { data: pr } = await supabase.from("profiles").select("streak_days, last_active_date, affiliate_boost_credits").eq("id", userId).maybeSingle();
        const last = (pr as any)?.last_active_date as string | null | undefined;
        const curr = Number((pr as any)?.streak_days || 0);
        if (last === today) { setStreakDays(curr); return; }
        
        const next = last === yest ? curr + 1 : 1;
        let rewardGiven = false;
        let newCredits = Number((pr as any)?.affiliate_boost_credits || 10);
        
        // Grant reward every 7 days
        if (next > 0 && next % 7 === 0) {
          newCredits += 10;
          rewardGiven = true;
          await supabase.from("aff_karma_ledger").insert({
            user_id: userId,
            action_type: "streak_7_day_reward",
            credits_delta: 10,
            description_en: "7-Day Streak Reward (+10 Boost Credits)",
            description_he: "פרס רצף 7 ימים (+10 נקודות חיזוק)"
          });
        }

        await supabase.from("profiles").update({ 
          streak_days: next, 
          last_active_date: today,
          ...(rewardGiven ? { affiliate_boost_credits: newCredits } : {})
        }).eq("id", userId);
        
        setStreakDays(next); if (rewardGiven) { notify(isHe ? "🔥 רצף 7 ימים! קיבלת 10 נקודות חיזוק!" : "🔥 7-Day Streak! You earned 10 Boost Credits!"); }
        if (rewardGiven) {
          notify(isHe ? "🔥 רצף 7 ימים! קיבלת 10 נקודות חיזוק!" : "🔥 7-Day Streak! You earned 10 Boost Credits!");
        }
      } catch {}
    })();
  }, [userId, loading]);

  const reloadHub = async (uid: string | null) => {
    const st = await fetchAffiliateHubState(uid);
    if (st.networks && st.networks.length > 0) setNetworks(st.networks);
    setPrompts(st.prompts); setAccounts(st.accounts);
    setLinks(st.links); setClicks(st.clicks); setKarma(st.karma);
    setIsPro(st.isAffiliatePro); setBoostCredits(st.boostCredits); setReferralCode(st.referralCode);
    const dbPub: Record<string, boolean> = {};
    st.links.forEach((lk) => { if (lk.is_public_deal) dbPub[lk.id] = true; });
    setPublishedIds((prev) => ({ ...dbPub, ...prev }));
    setLoading(false);
  };

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      const uid = data.user?.id || null;
      setUserId(uid); setUserEmail(data.user?.email || "");
      reloadHub(uid);
      const onSync = () => reloadHub(uid);
      window.addEventListener("proofcraft:sync-now", onSync);
    });
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const toolParam = params.get("tool");
      const urlParam = params.get("url");
      if (toolParam) {
        setNewTitle(toolParam); setBridgeProduct(toolParam); setNewFolder("כלי AI וסטודיו");
        if (urlParam && urlParam.startsWith("https://")) setNewUrl(urlParam);
        setActiveStage(3);
      }
    }
  }, []);

  const activeNetwork = networks.find((n) => n.slug === selectedNetSlug) || networks.at(0);
  const existingAccount = accounts.find((a) => a.network_slug === selectedNetSlug);

  useEffect(() => {
    if (existingAccount) {
      setTagInput(existingAccount.tracking_id || "");
      setCouponInput(existingAccount.coupon_code || "");
      setSalesCountInput(existingAccount.qualifying_sales_count || 0);
      setCompletedSteps({ [`${selectedNetSlug}_1`]: true, [`${selectedNetSlug}_2`]: true });
    } else {
      setTagInput(""); setCouponInput(""); setSalesCountInput(0);
    }
  }, [selectedNetSlug, existingAccount]);

  const handleVerifyAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId || !activeNetwork) return notify(t("Please sign in first to verify partner accounts.", "נא להתחבר כדי לאמת חשבונות שותפים."));
    const cleanTag = sanitizePlainText(tagInput, 64);
    try {
      const rx = new RegExp(activeNetwork.tracking_id_regex || "^[a-zA-Z0-9._-]{3,60}$");
      if (!rx.test(cleanTag)) return notify(t(`Invalid ID format. Expected: ${activeNetwork.tracking_id_label_en}`, `פורמט מזהה לא תקין. נדרש: ${activeNetwork.tracking_id_label_he}`));
    } catch {}
    const { error } = await supabase.from("aff_user_accounts").upsert({
      user_id: userId, network_slug: activeNetwork.slug, tracking_id: cleanTag,
      coupon_code: sanitizePlainText(couponInput, 40), is_verified: true,
      verified_at: new Date().toISOString(), qualifying_sales_count: Math.max(0, Number(salesCountInput) || 0),
    }, { onConflict: "user_id,network_slug" });
    if (error) return notify(error.message);
    await reloadHub(userId);
    setNewNetSlug(activeNetwork.slug);
    notify(t(`${activeNetwork.name_en} verified! Moving to Stage 3.`, `חשבון ${activeNetwork.name_he} אומת! עוברים לתחנה 3.`));
    goToStage(3);
  };

  const handleCreateSmartLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return notify(t("Sign in to create smart links.", "התחבר כדי ליצור קישורים חכמים."));
    if (!effectivePro && links.length >= govRules.freeLinksLimit) { logPaywall("link_quota"); setProModalOpen(true); return; }
    const cleanTitle = sanitizePlainText(newTitle, 110);
    const cleanUrl = newUrl.trim();
    if (cleanTitle.length < 4 || !cleanUrl.startsWith("https://")) return notify(t("Enter a valid product title and HTTPS link.", "נא להזין כותרת מוצר תקינה וקישור HTTPS מאובטח."));
    const slug = generateSmartSlug(cleanTitle);
    const origin = typeof window !== "undefined" ? window.location.origin : "https://tanami360.com";
    const generatedAds = buildMultiChannelAdCopy({
      title: cleanTitle, price: sanitizePlainText(newPrice, 30), benefit: sanitizePlainText(newSummary, 180),
      smartUrl: `${origin}/go/${slug}`, isAmazon: newNetSlug === "amazon", isHe,
    });
    const { error } = await supabase.from("aff_links").insert({
      user_id: userId, network_slug: newNetSlug, folder_name: sanitizePlainText(newFolder || "דילים כלליים", 40),
      slug, product_title: cleanTitle, product_summary: sanitizePlainText(newSummary, 240),
      destination_url: cleanUrl, price_display: sanitizePlainText(newPrice, 30),
      saved_ad_copy: generatedAds, health_status: "active", is_public_deal: true, moderation_status: "approved",
    });
    if (error) return notify(error.message);
    setBridgeProduct(cleanTitle); setBridgePrice(newPrice); setBridgeBenefit(newSummary);
    setNewTitle(""); setNewUrl(""); setNewPrice(""); setNewSummary("");
    await reloadHub(userId);
    notify(t("Smart Link created! Ready to add another link or go to Distribution.", "הקישור החכם נוצר ונשמר! אפשר ליצור קישור נוסף או לעבור להפצה."));
    titleInputRef.current?.focus();
  };

  const handleCloneLink = async (src: AffLink) => {
    if (!userId) return notify(t("Sign in to clone smart links.", "התחבר כדי לשכפל קישורים חכמים."));
    if (!effectivePro && links.length >= govRules.freeLinksLimit) { logPaywall("link_quota"); setProModalOpen(true); return; }
    const variantTitle = sanitizePlainText(`${src.product_title} (גרסה ב)`, 110);
    const slug = generateSmartSlug(`${src.slug}-ab-${Date.now().toString(36).slice(-3)}`);
    const origin = typeof window !== "undefined" ? window.location.origin : "https://tanami360.com";
    const generatedAds = buildMultiChannelAdCopy({
      title: variantTitle, price: "", benefit: "", smartUrl: `${origin}/go/${slug}`,
      isAmazon: src.network_slug === "amazon", isHe,
    });
    const { error } = await supabase.from("aff_links").insert({
      user_id: userId, network_slug: src.network_slug, folder_name: src.folder_name,
      product_title: variantTitle, destination_url: src.destination_url, slug, saved_ad_copy: generatedAds,
      health_status: "active", is_public_deal: true, moderation_status: "approved",
    });
    if (error) return notify(error.message);
    await reloadHub(userId);
    notify(t("A/B Campaign Variant cloned!", "שוכפלה גרסת קמפיין חדשה!"));
  };

  const handlePublishToGrowthFeed = async (lk: AffLink) => {
    const origin = typeof window !== "undefined" ? window.location.origin : "https://tanami360.com";
    const smartUrl = `${origin}/go/${lk.slug}`;
    const existing = loadPersistentPosts(isHe);
    const now = new Date();
    const expires = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
    const authorLabel = userEmail ? userEmail.split("@").at(0) || "שותף" : "שותף Tanami360";
    const newPost: UnifiedGrowthPost = {
      id: `aff-feed-${lk.id}-${Date.now().toString(36)}`,
      authorName: authorLabel,
      projectTitle: lk.product_title,
      summary: lk.product_summary || (isHe ? `דיל מאומת מרשת ${lk.network_slug} כולל גילוי נאות ומעקב חכם.` : `Verified deal from ${lk.network_slug} with smart tracking & disclosure.`),
      liveUrl: smartUrl,
      assetKind: "affiliate_link",
      priceBadge: lk.price_display || (isHe ? "דיל מאומת" : "Verified Deal"),
      ctaLabel: isHe ? "לצפייה בדיל המאומת" : "View Verified Deal",
      imageUrl: "",
      videoUrl: "",
      overlayCaption: lk.product_title,
      overlaySticker: "🔥",
      overlayPosition: "bottom",
      slides: [],
      verifyCount: 1,
      clickCount: lk.click_count || 0,
      shareCount: 0,
      feedbacks: [],
      createdAt: now.toISOString(),
      expiresAt: expires.toISOString(),
      sourceModule: "affiliate",
    };
    savePersistentPosts([newPost, ...existing]);
    setPublishedIds((prev) => ({ ...prev, [lk.id]: true }));
    if (userId) {
      await supabase.from("aff_links").update({ is_public_deal: true, moderation_status: "approved" }).eq("id", lk.id);
    }
    notify(t("Published live to /feed & synced with /admin!", "פורסם בהצלחה לפיד המאוחד וסונכרן לאדמין בזמן אמת!"));
  };
  const formatCookieHe = (raw: string) => !isHe ? raw : raw.replace("Days", "ימים").replace("Hours", "שעות").replace("Session + Cart Lock", "סשן + שמירה בעגלה").replace("if Added to Cart", "בהוספה לעגלה").replace("in Cart", "בעגלה");
  const folders = ["ALL", ...Array.from(new Set(links.map((l) => l.folder_name)))];
  const visibleLinks = links.filter((l) => folderFilter === "ALL" || l.folder_name === folderFilter);
  const totalClicks = links.reduce((sum, l) => sum + (l.click_count || 0), 0);
  const originUrl = typeof window !== "undefined" ? window.location.origin : "https://tanami360.com";

  if (!loading && !userId) {
    return (
      <div dir={dir} style={{ minHeight: "100vh", padding: "40px 20px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "linear-gradient(160deg, #0b0f17 0%, #131a26 100%)", color: "#f8fafc" }}>
        <div style={{ maxWidth: 560, textAlign: "center" }}>
          <div style={{ fontSize: 52, marginBottom: 16 }}>🚀</div>
          <h1 style={{ fontSize: 30, fontWeight: 900, marginBottom: 12, background: "linear-gradient(90deg, #38bdf8, #51cf66)", WebkitBackgroundClip: "text", color: "transparent" }}>{t("Turn Your Deals Into Income", "הפוך את הדילים שלך להכנסה")}</h1>
          <p style={{ fontSize: 15, color: "#94a3b8", marginBottom: 28 }}>{t("3 simple steps. Zero experience needed. Start earning today.", "3 צעדים פשוטים. בלי ניסיון. תתחיל להרוויח היום.")}</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 14, marginBottom: 28, textAlign: isHe ? "right" : "left" }}>
            <div style={{ padding: 14, borderRadius: 14, background: "rgba(56,189,248,0.1)", border: "1px solid rgba(56,189,248,0.3)", display: "flex", gap: 12, alignItems: "center" }}>
              <span style={{ fontSize: 24 }}>1️⃣</span>
              <div><strong style={{ color: "#38bdf8", display: "block", marginBottom: 2 }}>{t("Pick a product", "בחר מוצר")}</strong><span style={{ fontSize: 12.5, color: "#94a3b8" }}>{t("Choose from verified networks with instant approval", "בחר מרשתות מאומתות עם אישור מיידי")}</span></div>
            </div>
            <div style={{ padding: 14, borderRadius: 14, background: "rgba(81,207,102,0.1)", border: "1px solid rgba(81,207,102,0.3)", display: "flex", gap: 12, alignItems: "center" }}>
              <span style={{ fontSize: 24 }}>2️⃣</span>
              <div><strong style={{ color: "#51cf66", display: "block", marginBottom: 2 }}>{t("Get your smart link", "קבל קישור חכם")}</strong><span style={{ fontSize: 12.5, color: "#94a3b8" }}>{t("Auto-generated tracking links, ready to share", "קישורי מעקב אוטומטיים, מוכנים לשיתוף")}</span></div>
            </div>
            <div style={{ padding: 14, borderRadius: 14, background: "rgba(251,191,36,0.1)", border: "1px solid rgba(251,191,36,0.3)", display: "flex", gap: 12, alignItems: "center" }}>
              <span style={{ fontSize: 24 }}>3️⃣</span>
              <div><strong style={{ color: "#fbbf24", display: "block", marginBottom: 2 }}>{t("Share & earn", "שתף והרווח")}</strong><span style={{ fontSize: 12.5, color: "#94a3b8" }}>{t("WhatsApp, TikTok, Instagram — get paid for clicks", "וואטסאפ, טיקטוק, אינסטגרם — תקבל תשלום על קליקים")}</span></div>
            </div>
          </div>
          <a href="/auth?redirect=/affiliate" className="btn-primary" style={{ display: "inline-flex", alignItems: "center", gap: 8, height: 52, padding: "0 32px", fontSize: 16, fontWeight: 900, borderRadius: 14, textDecoration: "none" }}>
            {t("Start Free in 30 Seconds", "התחל בחינם תוך 30 שניות")} <ArrowIcon size={18} />
          </a>
          <div style={{ marginTop: 20, fontSize: 11.5, color: "#64748b" }}>{t("No credit card required · Free forever tier", "ללא כרטיס אשראי · מסלול חינמי לתמיד")}</div>
        </div>
      </div>
    );
  }
  return (
    <div dir={dir} style={{ textAlign: isHe ? "right" : "left", paddingBottom: 88, background: "#0b0f17", color: "#f8fafc" }}>
      <style>{`
        .aff-card { background: #131a26; border: 1px solid rgba(148, 163, 184, 0.16); border-radius: 18px; transition: transform 0.18s ease, border-color 0.18s ease; }
        .aff-card:hover { border-color: rgba(151, 117, 250, 0.42); }
        .aff-stage-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 10px; }
        .aff-cards-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(310px, 1fr)); gap: 16px; }
        .aff-form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 10px; }
        @media (max-width: 640px) { .aff-cards-grid { grid-template-columns: 1fr; } }
      `}</style>

      {toast && (
        <div style={{ position: "fixed", bottom: 76, right: 20, zIndex: 95, background: "#131a26", border: "1px solid #51cf66", color: "#51cf66", padding: "11px 16px", borderRadius: 14, fontSize: 13, fontWeight: 800, boxShadow: "0 12px 30px rgba(0,0,0,0.6)" }}>
          {toast}
        </div>
      )}

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 14 }}>
        <span className="badge-pill" style={{ background: "rgba(81, 207, 102, 0.16)", color: "#51cf66", fontSize: 11.5, fontWeight: 800 }}>
          <Sparkles size={13} /> {t("TRACK 1 · AFFILIATE STUDIO OS", "מסלול 1 · סטודיו שותפים ודילים")}
        </span>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <a href="/vault" style={{ textDecoration: "none" }} className="badge-pill"><Lock size={12} color="#51cf66" /> <span style={{ color: "#51cf66", fontSize: 11 }}>{t("Save IDs in Vault", "שמור מזהים בכספת")}</span></a>
          <span className="badge-pill" style={{ background: "rgba(252, 196, 25, 0.14)", color: "#fcc419", fontSize: 11 }}><Flame size={12} /> {boostCredits} {t("Boost Credits", "נקודות חשיפה")}</span>
          <span className="badge-pill" style={{ background: isPro ? "rgba(36, 129, 204, 0.2)" : "rgba(148, 163, 184, 0.16)", color: isPro ? "#60a5fa" : "#cbd5e1", fontSize: 11 }}>
            {isAdmin ? (isHe ? "מנהל מערכת · גישה ללא הגבלה" : "ADMIN · UNLIMITED") : effectivePro ? (isHe ? "שותף מייסד VIP · גישה מלאה" : "FOUNDING VIP · UNLIMITED") : t(`STARTER (${links.length}/3 Links)`, `מסלול חינם (${links.length}/3 קישורים)`)}
          </span>
        </div>
      </div>

      {loading && (
        <div style={{ padding: "10px 14px", marginBottom: 14, borderRadius: 12, background: "rgba(36, 129, 204, 0.14)", border: "1px solid rgba(36, 129, 204, 0.35)", color: "#60a5fa", fontSize: 12.5, fontWeight: 700 }}>
          {t("Syncing live affiliate networks & links...", "מסנכרן רשתות שותפים וקישורים בזמן אמת...")}
        </div>
      )}

      <div ref={workspaceRef} style={{ scrollMarginTop: 80 }}>
        {starterBanner && (
          <div style={{ marginBottom: 14, padding: "14px 16px", borderRadius: 16, background: "linear-gradient(135deg, rgba(81,207,102,0.18), rgba(36,129,204,0.18))", border: "1px solid rgba(81,207,102,0.5)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
            <div style={{ fontSize: 13, color: "#f8fafc", lineHeight: 1.5 }}>
              <strong style={{ color: "#51cf66", display: "block", fontSize: 14 }}>
                {isHe ? "✓ החנות שלך מוכנה עם 3 דילים מאומתים! מה עושים עכשיו?" : "✓ Your Storefront is Ready with 3 Verified Deals! What Next?"}
              </strong>
              {isHe
                ? "פתחנו עבורך למטה את הפוסט המוכן לדיל הראשון — לחץ על 'שלח עכשיו בוואטסאפ' או 'פרסם לפיד' כדי להתחיל לקבל תנועה מיידית."
                : "We opened the ready-made post writer for your first deal below — click 'Send WhatsApp' or 'Publish' to start driving traffic."}
            </div>
            <button type="button" onClick={() => setStarterBanner(false)} className="btn-ghost" style={{ height: 32, padding: "0 12px", fontSize: 12 }}>
              {isHe ? "הבנתי, סגור הודעה" : "Got it"}
            </button>
          </div>
        )}
        <AffiliateCreatorWorkspace
          isHe={isHe}
          userEmail={userEmail}
          isAdmin={isAdmin}
          isPro={effectivePro}
          autoOpenSlug={autoOpenSlug}
          onClearAutoOpen={() => setAutoOpenSlug(null)}
          networks={networks}
          accounts={accounts}
          links={links}
          clicks={clicks}
          publishedIds={publishedIds}
          originUrl={originUrl}
          onJumpStage={(st) => goToStage(st)}
          onNewLinkForNet={(slug) => { setNewNetSlug(slug); goToStage(3); }}
          onCopy={(txt) => { if (typeof navigator !== "undefined" && navigator.clipboard) { navigator.clipboard.writeText(txt); notify(isHe ? "הועתק ללוח בהצלחה!" : "Copied to clipboard!"); } }}
          onPublishFeed={(lk) => { handlePublishToGrowthFeed(lk); }}
          onOpen360={(lk) => setActive360Link(lk)}
          onOpenGuide={() => setGuideModalOpen(true)}
        />
      </div>
      {guideModalOpen && (
        <div style={{ position: "fixed", inset: 0, zIndex: 110, background: "rgba(5, 8, 15, 0.86)", backdropFilter: "blur(6px)", overflowY: "auto", padding: "24px 14px" }}>
          <div style={{ maxWidth: 960, margin: "0 auto", background: "#0f172a", border: "1px solid rgba(56,189,248,0.4)", borderRadius: 22, padding: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <strong style={{ fontSize: 18, color: "#f8fafc" }}>{t("Complete Affiliate Guide & Academy", "המדריך המלא ואקדמיית השותפים")}</strong>
              <button type="button" onClick={() => setGuideModalOpen(false)} className="btn-ghost" style={{ height: 34, padding: "0 12px" }}><X size={15} /> {t("Close", "סגור")}</button>
            </div>
            <AffiliateBeginnerAcademy isHe={isHe} activeStage={activeStage} onJumpStage={(st) => { setGuideModalOpen(false); goToStage(st); }} />
            <div style={{ marginTop: 14 }}>
              <AffiliateUniversityOS isHe={isHe} onJumpStage={(st) => { setGuideModalOpen(false); goToStage(st); }} />
            </div>
          </div>
        </div>
      )}

      <div ref={stageAreaRef} style={{ scrollMarginTop: 84, marginBottom: 16 }}>
        <div className="aff-stage-grid">
          {[
            { id: 1 as const, icon: Compass, step: "01", label: t("1. Choose Network", "1. בחירת רשת והשוואה"), sub: t(`${networks.length} verified networks`, `${networks.length} רשתות מאומתות`) },
            { id: 2 as const, icon: ShieldCheck, step: "02", label: t("2. Guided Signup & ID", "2. הרשמה ואימות מזהה"), sub: t(`${accounts.length} active accounts`, `${accounts.length} חשבונות מאומתים`) },
            { id: 3 as const, icon: Link2, step: "03", label: t("3. Smart Link Vault", "3. יצירת קישורים חכמים"), sub: t(`${links.length} links · ${totalClicks} clicks`, `${links.length} קישורים · ${totalClicks} קליקים`) },
            { id: 4 as const, icon: Megaphone, step: "04", label: t("4. Campaign & Ad Studio", "4. משגר הפצה וקמפיינים"), sub: t("Ads, AI Bridge & Payouts", "מודעות מוכנות וכלי בינה") },
          ].map((st) => {
            const Icon = st.icon;
            const active = activeStage === st.id;
            const locked = st.id > unlockedStage;
            return (
              <button key={st.id} type="button" onClick={() => goToStage(st.id)} style={{ padding: "12px 14px", borderRadius: 14, border: active ? "1.5px solid #51cf66" : "1px solid rgba(255,255,255,0.1)", background: active ? "rgba(81, 207, 102, 0.14)" : "#131a26", textAlign: isHe ? "right" : "left", cursor: "pointer", display: "flex", flexDirection: "column", gap: 4 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
                  <span style={{ fontSize: 12.5, fontWeight: 900, color: active ? "#51cf66" : "#f8fafc", display: "flex", alignItems: "center", gap: 6 }}><Icon size={15} /> {st.label}</span>
                  <span style={{ fontSize: 10.5, fontWeight: 900, color: active ? "#51cf66" : "#64748b" }}>{locked ? "🔒" : st.step}</span>
                </div>
                <span style={{ fontSize: 11.5, color: active ? "#bbf7d0" : "#94a3b8" }}>{st.sub}</span>
              </button>
            );
          })}
        </div>
      </div>
      {isAdmin && (
        <div style={{ position: "sticky", top: 0, zIndex: 100, padding: "8px 12px", background: adminPreviewStage !== null ? "rgba(252,196,25,0.92)" : "rgba(56,189,248,0.85)", color: "#0b0f17", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, borderRadius: 8, marginBottom: 12, fontSize: 12, fontWeight: 800 }}>
          <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <Flame size={14} />
            {adminPreviewStage !== null
              ? t(`Previewing as new user — Stage ${adminPreviewStage}/4 (UI only, data unchanged)`, `תצוגה מקדימה כמשתמש חדש — שלב ${adminPreviewStage}/4 (UI בלבד, נתונים ללא שינוי)`)
              : t("Admin QA: preview as new user", "כלי אדמין: תצוגה מקדימה כמשתמש חדש")}
          </span>
          <div style={{ display: "flex", gap: 4 }}>
            {[1, 2, 3, 4].map((s) => (
              <button key={s} type="button" onClick={() => setAdminPreviewStage(s)} style={{ padding: "3px 9px", borderRadius: 4, border: "none", background: adminPreviewStage === s ? "#0b0f17" : "rgba(11,15,23,0.35)", color: adminPreviewStage === s ? "#fcc419" : "#0b0f17", fontSize: 11, fontWeight: 900, cursor: "pointer" }}>
                S{s}
              </button>
            ))}
            {adminPreviewStage !== null && (
              <button type="button" onClick={() => setAdminPreviewStage(null)} style={{ padding: "3px 10px", borderRadius: 4, border: "none", background: "#0b0f17", color: "#f8fafc", fontSize: 11, fontWeight: 900, cursor: "pointer", display: "flex", alignItems: "center", gap: 3 }}>
                <X size={11} /> {t("Exit", "יציאה")}
              </button>
            )}
          </div>
        </div>
      )}
      {userId && streakDays > 0 && (
        <div style={{ display: "flex", gap: 6, marginBottom: 8, alignItems: "center" }}>
          <span style={{ fontSize: 11, fontWeight: 800, color: "#fbbf24", display: "flex", alignItems: "center", gap: 4, padding: "3px 10px", borderRadius: 20, background: "rgba(251,191,36,0.12)", border: "1px solid rgba(251,191,36,0.3)" }}>
            <Flame size={12} /> {t(`${streakDays} day streak`, `רצף ${streakDays} ימים`)}
          </span>
        </div>
      )}
      {!effectivePro && govRules.progressiveUnlockEnabled && unlockedStage < 4 && (
        <div style={{ marginBottom: 18 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
            <div style={{ flex: 1, display: "flex", gap: 4, height: 10, borderRadius: 5, overflow: "hidden", background: "rgba(255,255,255,0.06)" }}>
              {[1, 2, 3, 4].map((n) => (
                <div key={n} style={{
                  flex: 1,
                  background: unlockedStage >= n ? "linear-gradient(90deg, #38bdf8, #51cf66)" : "rgba(100,116,139,0.3)",
                  transition: "background 0.6s ease",
                  boxShadow: unlockedStage >= n ? "0 0 8px rgba(81,207,102,0.4)" : "none",
                }} />
              ))}
            </div>
            <div style={{ fontSize: 11.5, fontWeight: 900, color: "#51cf66", minWidth: 44, textAlign: "end" }}>
              {unlockedStage}/4
            </div>
          </div>
          <div style={{
            padding: "14px 18px",
            borderRadius: 14,
            background: `linear-gradient(135deg, ${nextMission.bg} 0%, rgba(15,23,42,0.92) 100%)`,
            border: `1px solid ${nextMission.border}`,
            display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10,
            boxShadow: `0 0 24px ${nextMission.glow}`,
          }}>
            <div>
              <div style={{ fontSize: 10.5, fontWeight: 800, color: nextMission.color, letterSpacing: 1.2, marginBottom: 2 }}>
                {t("NEXT MISSION", "המשימה הבאה")}
              </div>
              <div style={{ fontSize: 14, fontWeight: 900, color: "#f8fafc" }}>
                {isHe ? nextMission.he : nextMission.en}
              </div>
            </div>
            <button
              type="button"
              onClick={() => goToStage(nextMission.stage)}
              className="btn-primary"
              style={{ width: "auto", height: 38, padding: "0 18px", fontSize: 12.5, fontWeight: 900, background: nextMission.color, color: "#0b0f17" }}
            >
              <Flame size={14} /> {isHe ? nextMission.ctaHe : nextMission.ctaEn}
            </button>
          </div>
        </div>
      )}
      {activeStage === 1 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="aff-card" style={{ padding: 16, border: "1px solid rgba(36, 129, 204, 0.35)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
            <strong style={{ fontSize: 13.5, color: "#60a5fa" }}>{t("Step 1 — Pick Your Starting Platform:", "שלב 1 — בחר פלטפורמה להתחלה (או הוסף פלטפורמה משלך):")}</strong>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button type="button" onClick={() => setCustomNetOpen(true)} className="btn-primary" style={{ width: "auto", height: 36, padding: "0 14px", fontSize: 12, background: "#2481cc", color: "#fff" }}><Plus size={13} /> {t("Add Custom Platform", "הוסף פלטפורמה חיצונית")}</button>
              {!effectivePro && <button type="button" onClick={() => { logPaywall("manual_upgrade"); setProModalOpen(true); }} className="btn-primary" style={{ width: "auto", height: 36, padding: "0 14px", fontSize: 12, background: "#fcc419", color: "#0b0f17" }}><Sparkles size={13} /> {t("Upgrade Pro", "שדרוג למנוי מקצועי")}</button>}
            </div>
          </div>
          <div className="aff-cards-grid">
            {networks.map((net) => {
              const verified = accounts.some((a) => a.network_slug === net.slug && a.is_verified);
              const theme = NETWORK_THEME[net.slug] || { accent: "#9775fa", glow: "rgba(151,117,250,0.18)", badgeHe: "פלטפורמה מותאמת אישית", badgeEn: "Custom Partner Network" };
              return (
                <div key={net.id} className="aff-card" style={{ padding: 22, background: `linear-gradient(160deg, ${theme.glow} 0%, #131a26 48%)`, border: verified ? "1px solid rgba(81, 207, 102, 0.55)" : "1px solid rgba(255,255,255,0.1)", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 16 }}>
                  <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
                      <div>
                        <span className="badge-pill" style={{ fontSize: 10.5, background: "#0b0f17", color: theme.accent, border: `1px solid ${theme.accent}44`, marginBottom: 8 }}>{isHe ? theme.badgeHe : theme.badgeEn}</span>
                        <h2 style={{ fontSize: 18, fontWeight: 900, color: "#f8fafc" }}>{isHe ? net.name_he : net.name_en}</h2>
                      </div>
                      {verified && <span className="badge-pill" style={{ fontSize: 11, background: "rgba(81, 207, 102, 0.18)", color: "#51cf66" }}>✓ {t("VERIFIED", "מאומת")}</span>}
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                      <div style={{ padding: 12, borderRadius: 12, background: "#0b0f17" }}>
                        <div style={{ fontSize: 10.5, fontWeight: 800, color: "#94a3b8", marginBottom: 4 }}>{t("COMMISSION", "אחוז עמלה")}</div>
                        <div dir="ltr" style={{ fontSize: 13.5, fontWeight: 900, color: "#51cf66", textAlign: isHe ? "right" : "left" }}>{net.commission_range}</div>
                      </div>
                      <div style={{ padding: 12, borderRadius: 12, background: "#0b0f17" }}>
                        <div style={{ fontSize: 10.5, fontWeight: 800, color: "#94a3b8", marginBottom: 4 }}>{t("COOKIE WINDOW", "חלון מעקב")}</div>
                        <div style={{ fontSize: 13, fontWeight: 800, color: "#60a5fa" }}>{formatCookieHe(net.cookie_window)}</div>
                      </div>
                    </div>
                    <div style={{ padding: 12, borderRadius: 12, background: "rgba(11, 15, 23, 0.75)", fontSize: 13, color: "#e2e8f0", lineHeight: 1.6 }}>
                      <strong>{t("Who Can Join:", "תנאי סף:")}</strong> {isHe ? net.threshold_he : net.threshold_en}
                    </div>
                    <details style={{ padding: "10px 14px", borderRadius: 12, background: "rgba(248,113,113,0.08)", border: "1px solid rgba(248,113,113,0.28)", fontSize: 12.5, color: "#fecaca" }}>
                      <summary style={{ cursor: "pointer", fontWeight: 800, listStyle: "none", display: "flex", alignItems: "center", gap: 6 }}><AlertTriangle size={14} color="#f87171" /><span>{t("Safety & Anti-Ban Rules", "כללי בטיחות ומניעת חסימה (לחץ לקריאה)")}</span></summary>
                      <ul style={{ margin: "10px 0 0", paddingInlineStart: 18, lineHeight: 1.55 }}>{(isHe ? net.strict_rules_he : net.strict_rules_en).map((rule, idx) => <li key={idx}>{rule}</li>)}</ul>
                    </details>
                  </div>
                  <button type="button" onClick={() => { setSelectedNetSlug(net.slug); goToStage(2); }} className="btn-primary" style={{ width: "100%", height: 44, fontSize: 13 }}>
                    <span>{verified ? t("Manage Verified Account", "נהל חשבון מאומת והמשך") : t("Select & Continue to Stage 2", "בחר רשת זו והמשך לתחנה 2")}</span><ArrowIcon size={15} />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
      {activeStage === 2 && activeNetwork && (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="aff-card" style={{ padding: 14 }}>
            <div style={{ fontSize: 11.5, fontWeight: 800, color: "#60a5fa", marginBottom: 8 }}>{t("ACTIVE NETWORK:", "הרשת שנבחרה להקמה כעת:")}</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {networks.map((n) => (
                <button key={n.slug} type="button" onClick={() => { setSelectedNetSlug(n.slug); focusElement(stageAreaRef.current); }} className={selectedNetSlug === n.slug ? "btn-primary" : "btn-ghost"} style={{ width: "auto", height: 34, padding: "0 14px", fontSize: 12 }}>
                  {accounts.some((a) => a.network_slug === n.slug && a.is_verified) ? "✓ " : ""}{isHe ? n.name_he : n.name_en}
                </button>
              ))}
            </div>
          </div>
          <div className="aff-cards-grid">
            <div className="aff-card" style={{ padding: 20, display: "flex", flexDirection: "column", gap: 14 }}>
              <span className="badge-pill" style={{ background: "rgba(36, 129, 204, 0.16)", color: "#60a5fa", fontSize: 11, width: "fit-content" }}>{t("PART A · PRE-FLIGHT & REGISTRATION", "חלק א׳ · מדריך הרשמה לפני יציאה מהדף")}</span>
              <h3 style={{ fontSize: 17, fontWeight: 900, color: "#f8fafc" }}>{t(`How to Register on ${activeNetwork.name_en}`, `מדריך הרשמה מפורט עבור ${activeNetwork.name_he}`)}</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {(activeNetwork.onboarding_steps || []).map((st) => {
                  const stepKey = `${activeNetwork.slug}_${st.step}`;
                  const checked = Boolean(completedSteps[stepKey]);
                  return (
                    <div key={st.step} onClick={() => setCompletedSteps({ ...completedSteps, [stepKey]: !checked })} style={{ padding: 12, borderRadius: 12, cursor: "pointer", background: checked ? "rgba(81, 207, 102, 0.12)" : "#0b0f17", border: `1px solid ${checked ? "rgba(81, 207, 102, 0.45)" : "rgba(255,255,255,0.08)"}`, display: "flex", gap: 10, alignItems: "flex-start" }}>
                      {checked ? <CheckSquare size={18} color="#51cf66" style={{ flexShrink: 0, marginTop: 2 }} /> : <Square size={18} color="#64748b" style={{ flexShrink: 0, marginTop: 2 }} />}
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 800, color: checked ? "#51cf66" : "#f8fafc" }}>{t(`Step ${st.step}:`, `צעד ${st.step}:`)} {isHe ? st.title_he : st.title_en}</div>
                        <p style={{ fontSize: 12.5, color: "#cbd5e1", lineHeight: 1.55, marginTop: 3 }}>{isHe ? st.detail_he : st.detail_en}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
              <a href={activeNetwork.signup_url} target="_blank" rel="noopener noreferrer" className="btn-primary" style={{ height: 44, fontSize: 13, background: "#2481cc", color: "#fff" }}>
                <ExternalLink size={15} /><span>{t(`Open Official ${activeNetwork.name_en} Registration`, `פתח את דף ההרשמה הרשמי של ${activeNetwork.name_he}`)}</span>
              </a>
            </div>
            <div className="aff-card" style={{ padding: 20, display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 14 }}>
              <div>
                <span className="badge-pill" style={{ background: "rgba(81, 207, 102, 0.16)", color: "#51cf66", fontSize: 11, marginBottom: 8 }}>{t("PART B · RETURN CHECKPOINT & VERIFICATION", "חלק ב׳ · אימות מזהה השותף לאחר החזרה")}</span>
                <h3 style={{ fontSize: 17, fontWeight: 900, color: "#f8fafc", marginBottom: 10 }}>{t("Verify & Lock Your Partner Tracking ID", "הזן ואמת את מזהה השותף שקיבלת")}</h3>
                <form onSubmit={handleVerifyAccount} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  <div>
                    <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: "#e2e8f0", marginBottom: 4 }}>{isHe ? activeNetwork.tracking_id_label_he : activeNetwork.tracking_id_label_en}</label>
                    <input type="text" dir="ltr" required value={tagInput} onChange={(e) => setTagInput(e.target.value)} placeholder="e.g. proofcraft-20 / dealhub_il" className="input-dark" style={{ width: "100%", textAlign: "left" }} />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: "#e2e8f0", marginBottom: 4 }}>{t("Personal Promo / Coupon Code (Optional)", "קוד קופון אישי (אופציונלי)")}</label>
                    <input type="text" dir="ltr" value={couponInput} onChange={(e) => setCouponInput(e.target.value)} placeholder="SAVE20" className="input-dark" style={{ width: "100%", textAlign: "left" }} />
                  </div>
                  <button type="submit" className="btn-primary" style={{ height: 44 }}><CheckCircle2 size={15} /> {t("Verify & Continue to Stage 3", "אמת מזהה והמשך לתחנה 3")}</button>
                </form>
              </div>
              <button type="button" onClick={() => { setNewNetSlug(activeNetwork.slug); goToStage(3); }} className="btn-ghost" style={{ height: 40, fontSize: 12.5 }}>
                <span>{t("Already have links? Skip to Stage 3 (Smart Links)", "כבר יש לך מזהה? דלג ישירות לתחנה 3 (יצירת קישורים)")}</span><ArrowIcon size={14} />
              </button>
            </div>
          </div>
        </div>
      )}
      {activeStage === 3 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="aff-card" style={{ padding: 20, border: "1px solid rgba(151, 117, 250, 0.35)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
              <h2 style={{ fontSize: 17, fontWeight: 900, color: "#f8fafc" }}><Plus size={16} style={{ display: "inline", marginInlineEnd: 5, color: "#9775fa" }} />{t("Create Smart Tracking Link", "יצירת קישור חכם חדש (עם מעקב קליקים ובדיקת תקינות)")}</h2>
              <span className="tabular-nums" style={{ fontSize: 12.5, color: "#51cf66", fontWeight: 800 }}>{t(`Total Clicks: ${totalClicks}`, `סה״כ קליקים: ${totalClicks}`)}</span>
            </div>
            <form onSubmit={handleCreateSmartLink} className="aff-form-grid">
              <select value={newNetSlug} onChange={(e) => setNewNetSlug(e.target.value)} className="input-dark" style={{ fontSize: 13 }}>{networks.map((n) => <option key={n.slug} value={n.slug}>{isHe ? n.name_he : n.name_en}</option>)}</select>
              <input type="text" value={newFolder} onChange={(e) => setNewFolder(e.target.value)} placeholder={t("Category Folder", "תיקיית קטגוריה")} className="input-dark" style={{ fontSize: 13 }} />
              <input ref={titleInputRef} type="text" required value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder={t("Product Title", "שם המוצר / הדיל")} className="input-dark" style={{ fontSize: 13 }} />
              <input type="text" value={newPrice} onChange={(e) => setNewPrice(e.target.value)} placeholder={t("Price ($29 / ₪99)", "מחיר מבצע")} className="input-dark" style={{ fontSize: 13 }} />
              <input type="url" dir="ltr" required value={newUrl} onChange={(e) => setNewUrl(e.target.value)} placeholder="https://..." className="input-dark" style={{ fontSize: 13, textAlign: "left" }} />
              <input type="text" value={newSummary} onChange={(e) => setNewSummary(e.target.value)} placeholder={t("Key selling benefit", "יתרון מרכזי למחולל המודעות")} className="input-dark" style={{ fontSize: 13 }} />
              <button type="submit" className="btn-primary" style={{ height: 42, fontSize: 13 }}><Sparkles size={14} /> {t("Create Smart Link", "צור קישור חכם")}</button>
            </form>
          </div>
          <StarterStorefrontPack userId={userId} linksCount={links.length} isHe={isHe} onCreated={async (firstSlug) => { await reloadHub(userId); if (firstSlug) setAutoOpenSlug(firstSlug); setStarterBanner(true); focusElement(workspaceRef.current); }} onNotify={notify} />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 10 }}>
            <button type="button" onClick={() => switchStage3("links")} className={stage3View === "links" ? "btn-primary" : "btn-ghost"} style={{ height: 42, fontSize: 13 }}>{t(`My Links (${links.length})`, `הקישורים שלי (${links.length})`)}</button>
            <button type="button" onClick={() => switchStage3("workbench")} className={stage3View === "workbench" ? "btn-primary" : "btn-ghost"} style={{ height: 42, fontSize: 13 }}>{t("Channel Tracker & Organic", "מעקב ערוצים ושיווק אורגני")}</button>
            <button type="button" onClick={() => switchStage3("bank")} className={stage3View === "bank" ? "btn-primary" : "btn-ghost"} style={{ height: 42, fontSize: 13 }}>{t("Digital Bank & Organic Hub", "הבנק הדיגיטלי ושיווק אורגני")}</button>
            <button type="button" onClick={() => switchStage3("health")} className={stage3View === "health" ? "btn-primary" : "btn-ghost"} style={{ height: 42, fontSize: 13 }}>{t("Analytics & 24/7 Health", "סטטיסטיקה ובדיקת תקינות")}</button>
          </div>
          <div ref={stage3PanelRef} style={{ scrollMarginTop: 84 }} />
          {stage3View === "workbench" && <LinkLifecycleWorkbench links={links} originUrl={originUrl} isHe={isHe} onInspectLink={(lnk) => setActive360Link(lnk)} onNotify={notify} />}
          {stage3View === "bank" && <AffiliateDigitalBankOS userId={userId} links={links} clicks={clicks} networks={networks} accounts={accounts} originUrl={originUrl} isHe={isHe} onReload={() => reloadHub(userId)} onInspectLink={(lnk) => setActive360Link(lnk)} onNotify={notify} />}
          {stage3View === "health" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              <LinkHealthWatchdog links={links} isHe={isHe} onUpdated={() => reloadHub(userId)} onNotify={notify} />
              <AffiliateAnalyticsPanel links={links} clicks={clicks} networks={networks} isHe={isHe} onInspectLink={(lnk) => setActive360Link(lnk)} />
            </div>
          )}
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {folders.map((f) => <button key={f} type="button" onClick={() => setFolderFilter(f)} className={folderFilter === f ? "btn-primary" : "btn-ghost"} style={{ width: "auto", height: 32, padding: "0 12px", fontSize: 11.5 }}>{f === "ALL" ? (isHe ? "כל התיקיות" : "ALL") : f}</button>)}
          </div>
          <div className="aff-cards-grid">
            {visibleLinks.map((lk) => {
              const smartUrl = `${originUrl}/go/${lk.slug}`;
              const isPublished = Boolean(publishedIds[lk.id]);
              return (
                <div key={lk.id} className="aff-card" style={{ padding: 16, display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 10 }}>
                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                      <span className="badge-pill" style={{ fontSize: 10, background: "rgba(36, 129, 204, 0.16)", color: "#60a5fa" }}>{lk.network_slug} · {lk.folder_name}</span>
                      <span className="tabular-nums" style={{ fontSize: 12, fontWeight: 900, color: "#51cf66" }}>{lk.click_count} {t("clicks", "קליקים")}</span>
                    </div>
                    <h3 style={{ fontSize: 15, fontWeight: 900, color: "#f8fafc", marginBottom: 4 }}>{lk.product_title}</h3>
                    <div dir="ltr" style={{ fontSize: 11.5, color: "#94a3b8", wordBreak: "break-all" }}>{smartUrl}</div>
                  </div>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    <button type="button" onClick={() => { navigator.clipboard?.writeText(smartUrl); notify(t("Smart link copied!", "הקישור החכם הועתק!")); }} className="btn-ghost" style={{ flex: 1, height: 34, fontSize: 11.5 }}><Copy size={12} /> {t("Copy", "העתק")}</button>
                    <a href={`/affiliate/deal/${lk.slug}`} target="_blank" rel="noopener noreferrer" className="btn-ghost" style={{ height: 34, padding: "0 10px", fontSize: 11.5, color: "#fde047" }}>{t("Deal Page", "דף דיל")}</a>
                    <button type="button" onClick={() => handlePublishToGrowthFeed(lk)} className="btn-ghost" style={{ height: 34, padding: "0 10px", fontSize: 11.5, color: isPublished ? "#51cf66" : "#9775fa", borderColor: isPublished ? "rgba(81,207,102,0.4)" : "rgba(151,117,250,0.4)" }}><Send size={12} /> {isPublished ? t("In Feed ✓", "בפיד ✓") : t("Publish to Feed", "פרסם לפיד")}</button>
                    <button type="button" onClick={() => setQrLink(lk)} className="btn-ghost" style={{ height: 34, padding: "0 10px", fontSize: 11.5, color: "#60a5fa" }}>QR</button>
                    <button type="button" onClick={() => handleCloneLink(lk)} className="btn-ghost" style={{ height: 34, padding: "0 10px", fontSize: 11.5, color: "#fcc419" }}>{!effectivePro && <Lock size={11} />} {t("A/B", "שכפול")}</button>
                    <button type="button" onClick={() => setActive360Link(lk)} className="btn-primary" style={{ flex: 1, height: 34, fontSize: 11.5 }}><BarChart3 size={12} /> {t("Ads & 360°", "מודעות ונתונים")}</button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
      {activeStage === 4 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <div className="aff-card" style={{ padding: 24, border: "1px solid rgba(81, 207, 102, 0.35)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12, marginBottom: 18 }}>
              <div>
                <span className="badge-pill" style={{ background: "rgba(81, 207, 102, 0.16)", color: "#51cf66", fontSize: 11.5, marginBottom: 8 }}>{t("STEP 4 OF 4 · PUBLISH & EARN", "שלב 4 מתוך 4 · פרסום ושיתוף")}</span>
                <h2 style={{ fontSize: 21, fontWeight: 900, color: "#f8fafc", marginBottom: 6 }}>{t("Share Your Deals & Get Clicks", "שתף את הדילים שלך וקבל קליקים")}</h2>
                <p style={{ fontSize: 14, color: "#94a3b8", margin: 0 }}>{t("Pick a deal below, copy the ready-to-post message, and paste it on WhatsApp or Facebook.", "בחר דיל מהרשימה, העתק את הפוסט המוכן והדבק בוואטסאפ, פייסבוק או אינסטגרם.")}</p>
              </div>
              <button type="button" onClick={() => goToStage(3)} className="btn-ghost" style={{ height: 38, padding: "0 14px", fontSize: 13 }}>{t("+ Add Another Deal", "+ הוסף דיל נוסף")}</button>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: 10, padding: 6, background: "#0b0f17", borderRadius: 14, border: "1px solid rgba(255,255,255,0.08)" }}>
              <button type="button" onClick={() => setStage4Tab("share")} className={stage4Tab === "share" ? "btn-primary" : "btn-ghost"} style={{ height: 44, fontSize: 13.5, fontWeight: 800 }}>{t("1. Quick Share & Post", "1. פרסום ושיתוף מהיר")}</button>
              <button type="button" onClick={() => setStage4Tab("ai")} className={stage4Tab === "ai" ? "btn-primary" : "btn-ghost"} style={{ height: 44, fontSize: 13.5, fontWeight: 800 }}>{t("2. AI Ad Copywriter", "2. כתיבת פוסטים עם AI")}</button>
              <button type="button" onClick={() => setStage4Tab("growth")} className={stage4Tab === "growth" ? "btn-primary" : "btn-ghost"} style={{ height: 44, fontSize: 13.5, fontWeight: 800 }}>{t("3. Growth & Rewards", "3. מעקב צמיחה ותגמולים")}</button>
            </div>
          </div>

          {stage4Tab === "share" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
              <div className="aff-card" style={{ padding: 22 }}><SmartCampaignLauncher userId={userId} context="affiliate" /></div>
              <SocialSharePreviewCard links={links} originUrl={originUrl} isHe={isHe} onNotify={notify} />
            </div>
          )}

          {stage4Tab === "ai" && (
            <div className="aff-card" style={{ padding: 22 }}>
              <h3 style={{ fontSize: 18, fontWeight: 900, color: "#f8fafc", marginBottom: 6 }}>{t("AI Marketing Copy Generator", "מחולל פוסטים שיווקיים עם בינה מלאכותית")}</h3>
              <p style={{ fontSize: 13.5, color: "#94a3b8", marginBottom: 16 }}>{t("Fill in your product details and copy a custom prompt to generate viral posts.", "מלא את פרטי המוצר והעתק פרומפט מוכן ליצירת פוסט מותאם אישית.")}</p>
              <div className="aff-form-grid" style={{ marginBottom: 16 }}>
                <input type="text" value={bridgeProduct} onChange={(e) => setBridgeProduct(e.target.value)} placeholder={t("Product Name", "שם המוצר...")} className="input-dark" style={{ fontSize: 13.5, height: 42 }} />
                <input type="text" value={bridgePrice} onChange={(e) => setBridgePrice(e.target.value)} placeholder={t("Price", "מחיר מבצע...")} className="input-dark" style={{ fontSize: 13.5, height: 42 }} />
                <input type="text" value={bridgeBenefit} onChange={(e) => setBridgeBenefit(e.target.value)} placeholder={t("Key Benefit", "יתרון מרכזי...")} className="input-dark" style={{ fontSize: 13.5, height: 42 }} />
              </div>
              <div className="aff-cards-grid">
                {prompts.map((pr) => {
                  const locked = pr.is_pro_only && !effectivePro;
                  const compiled = (isHe ? pr.prompt_template_he : pr.prompt_template_en).replace(/\{\{PRODUCT_TITLE\}\}/g, bridgeProduct || t("[Product]", "[שם המוצר]")).replace(/\{\{PRICE\}\}/g, bridgePrice || t("[Price]", "[מחיר]")).replace(/\{\{BENEFIT\}\}/g, bridgeBenefit || t("[Benefit]", "[יתרון מרכזי]"));
                  return (
                    <div key={pr.id} style={{ padding: 16, borderRadius: 12, background: "#0b0f17", border: "1px solid rgba(255,255,255,0.08)", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 12 }}>
                      <div>
                        <span className="badge-pill" style={{ fontSize: 10.5, background: "rgba(151, 117, 250, 0.16)", color: "#9775fa", marginBottom: 8 }}>{pr.tool_name}</span>
                        <div style={{ fontSize: 15, fontWeight: 800, color: "#f8fafc", marginBottom: 6 }}>{isHe ? pr.title_he : pr.title_en}</div>
                        <div style={{ fontSize: 13, color: "#cbd5e1", lineHeight: 1.6 }}>{locked ? t("Upgrade to Affiliate Pro to unlock.", "שדרג למנוי מקצועי לפתיחת פרומפט זה.") : compiled}</div>
                      </div>
                      {locked ? <button type="button" onClick={() => { logPaywall("prompt_pro"); setProModalOpen(true); }} className="btn-primary" style={{ height: 38, fontSize: 12, background: "#fcc419", color: "#0b0f17" }}><Lock size={13} /> {t("Unlock Pro", "שדרג למקצועי")}</button> : (
                        <div style={{ display: "flex", gap: 8 }}>
                          <button type="button" onClick={() => { navigator.clipboard?.writeText(compiled); notify(t("Prompt copied!", "הפרומפט הועתק!")); }} className="btn-primary" style={{ flex: 1, height: 38, fontSize: 12.5 }}><Copy size={13} /> {t("Copy", "העתק")}</button>
                          <a href={pr.tool_url} target="_blank" rel="noopener noreferrer" className="btn-ghost" style={{ height: 38, padding: "0 14px", fontSize: 12.5 }}><ExternalLink size={13} /> {t("Open", "פתח")}</a>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {stage4Tab === "growth" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
              <Affiliate360GrowthGuide links={links} clicks={clicks} originUrl={originUrl} isHe={isHe} onNotify={notify} />
              <ReferralRewardCard referralCode={referralCode} isHe={isHe} />
              <KarmaLedgerPanel karma={karma} boostCredits={boostCredits} isHe={isHe} />
              <details className="aff-card" style={{ padding: 18 }}>
                <summary style={{ cursor: "pointer", fontSize: 14, fontWeight: 800, color: "#94a3b8" }}>{t("Advanced Traffic & Business Tools (Pro)", "כלים מתקדמים לניהול תנועה ועסקים (למתקדמים)")}</summary>
                <div style={{ marginTop: 16 }}><BusinessExitAndTrafficOS userId={userId} links={links} accounts={accounts} originUrl={originUrl} isHe={isHe} onNotify={notify} /></div>
              </details>
            </div>
          )}
        </div>
      )}
<Link360Drawer link={active360Link} network={networks.find((n) => n.slug === active360Link?.network_slug)} clicks={clicks} boostCredits={boostCredits} onClose={() => setActive360Link(null)} onUpdated={() => reloadHub(userId)} onNotify={notify} />
      <CustomNetworkModal isOpen={customNetOpen} onClose={() => setCustomNetOpen(false)} userId={userId} onCreated={() => reloadHub(userId)} onNotify={notify} />
      {celebrationActive && (
        <div style={{
          position: "fixed", inset: 0, zIndex: 200, pointerEvents: "none",
          display: "flex", alignItems: "center", justifyContent: "center",
          background: "radial-gradient(circle at center, rgba(81,207,102,0.18) 0%, transparent 70%)",
        }}>
          <div style={{
            padding: "28px 52px", borderRadius: 24,
            background: "linear-gradient(135deg, #51cf66 0%, #38bdf8 100%)",
            color: "#0b0f17", textAlign: "center",
            boxShadow: "0 20px 80px rgba(81,207,102,0.6), 0 0 120px rgba(56,189,248,0.4)",
          }}>
            <div style={{ fontSize: 20, fontWeight: 900, marginBottom: 6, letterSpacing: 1 }}>
              {t("ALL STAGES UNLOCKED", "כל השלבים נפתחו")}
            </div>
            <div style={{ fontSize: 13, fontWeight: 700, opacity: 0.85 }}>
              {t("You are now in full distribution mode.", "אתה עכשיו במצב הפצה בעוצמה מלאה.")}
            </div>
          </div>
        </div>
      )}
      <AffiliateMonetizationModal isOpen={proModalOpen} onClose={() => setProModalOpen(false)} userId={userId} defaultEmail={userEmail} onNotify={notify} />
      <SmartLinkQrModal link={qrLink} originUrl={originUrl} isPro={effectivePro} isHe={isHe} onClose={() => setQrLink(null)} onUpgradePro={() => { logPaywall("qr_pro"); setProModalOpen(true); }} onNotify={notify} />

      <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 80, background: "rgba(11, 15, 23, 0.96)", backdropFilter: "blur(10px)", borderTop: "1px solid rgba(151, 117, 250, 0.35)", padding: "10px 18px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
        <div style={{ fontSize: 12.5, fontWeight: 800, color: "#e2e8f0" }}>
          <span style={{ color: "#51cf66" }}>{t(`Stage ${activeStage}/4`, `תחנה ${activeStage} מתוך 4`)}</span> · {activeStage === 1 ? t("Choose Network", "בחירת רשת") : activeStage === 2 ? t("Verify ID", "אימות מזהה") : activeStage === 3 ? t("Create Links", "בניית קישורים") : t("Campaign Studio", "משגר הפצה וקמפיינים")}
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {activeStage > 1 && <button type="button" onClick={() => goToStage((activeStage - 1) as 1 | 2 | 3 | 4)} className="btn-ghost" style={{ height: 34, padding: "0 12px", fontSize: 12 }}>{t("Back", "חזור")}</button>}
          {activeStage < 4 && <button type="button" onClick={() => goToStage((activeStage + 1) as 1 | 2 | 3 | 4)} className="btn-primary" style={{ width: "auto", height: 34, padding: "0 14px", fontSize: 12, background: "#51cf66", color: "#0b0f17" }}>{activeStage === 3 ? t("Go to Distribution (Stage 4)", "סיימתי ליצור · עבור להפצה") : t("Next Step", "המשך לשלב הבא")} <ArrowIcon size={13} /></button>}
        </div>
      </div>
    </div>
  );
}
