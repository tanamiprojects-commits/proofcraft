import { getActiveUserProfile } from "./cloud-store";
import { fetchAffiliateHubState } from "./affiliate-store";

export type GrowthAssetKind = "affiliate_link" | "ai_system" | "context_pack" | "pro_service";
export type OverlayPosition = "bottom" | "center" | "top";
export type SoundFxKey = "whoosh" | "pop" | "chime" | "bass_drop" | "fanfare";

export interface StudioSlide {
  id: string;
  imageUrl: string;
  caption: string;
  sticker: string;
  position: OverlayPosition;
  durationSec: number;
  fx?: SoundFxKey | "";
  voiceDataUrl?: string;
  audioTrackUrl?: string;
}

export interface FeedbackComment {
  id: string;
  author: string;
  badge: string;
  text: string;
  createdAt: string;
}

export interface UnifiedGrowthPost {
  id: string;
  authorName: string;
  projectTitle: string;
  summary: string;
  liveUrl: string;
  assetKind: GrowthAssetKind;
  priceBadge: string;
  ctaLabel: string;
  imageUrl: string;
  videoUrl: string;
  overlayCaption: string;
  overlaySticker: string;
  overlayPosition: OverlayPosition;
  slides: StudioSlide[];
  audioTrackUrl?: string;
  extraCaptions?: string[];
  verifyCount: number;
  clickCount: number;
  shareCount: number;
  feedbacks: FeedbackComment[];
  createdAt: string;
  expiresAt: string;
  sourceModule: "affiliate" | "context_studio" | "portfolio" | "manual";
  pinnedByAdmin?: boolean;
  adminHidden?: boolean;
}

export interface PlatformImportItem {
  id: string;
  source: "affiliate" | "context_studio" | "portfolio";
  title: string;
  url: string;
  summary: string;
  badge: string;
}

export const ASSET_META: Record<
  GrowthAssetKind,
  { labelHe: string; labelEn: string; accent: string; softBg: string; ctaHe: string; ctaEn: string }
> = {
  affiliate_link: {
    labelHe: "קישור שותפים מאומת",
    labelEn: "Verified Affiliate",
    accent: "#fcc419",
    softBg: "rgba(252,196,25,0.12)",
    ctaHe: "מימוש ההטבה עכשיו",
    ctaEn: "Claim Deal Now",
  },
  ai_system: {
    labelHe: "מערכת AI / מוצר חי",
    labelEn: "Live AI Product",
    accent: "#2481cc",
    softBg: "rgba(36,129,204,0.14)",
    ctaHe: "פתיחת המערכת",
    ctaEn: "Launch System",
  },
  context_pack: {
    labelHe: "חבילת הקשר / פרומפט",
    labelEn: "Context Pack",
    accent: "#9775fa",
    softBg: "rgba(151,117,250,0.14)",
    ctaHe: "העתקה ושימוש",
    ctaEn: "Use Context Pack",
  },
  pro_service: {
    labelHe: "שירות / תיק עבודות",
    labelEn: "Pro Service",
    accent: "#51cf66",
    softBg: "rgba(81,207,102,0.12)",
    ctaHe: "צפייה בתיק ובפרטים",
    ctaEn: "View Portfolio",
  },
};

export const QUICK_FEEDBACK_CHIPS_HE = [
  { badge: "💎", text: "הצעה משתלמת וברורה מאוד" },
  { badge: "🚀", text: "מוצר מרשים — ממליץ לשתף" },
  { badge: "✓", text: "נבדק ועובד מצוין" },
  { badge: "🎯", text: "כותרת וקריאה לפעולה חזקות" },
];

export const QUICK_FEEDBACK_CHIPS_EN = [
  { badge: "💎", text: "Clear and high-value offer" },
  { badge: "🚀", text: "Impressive build — worth sharing" },
  { badge: "✓", text: "Tested and works smoothly" },
  { badge: "🎯", text: "Strong headline & CTA" },
];

export function calculateTrustScore(post: UnifiedGrowthPost): number {
  let score = 62;
  if (post.liveUrl && post.liveUrl.startsWith("https://")) score += 10;
  if (post.pinnedByAdmin) score += 12;
  score += Math.min(10, (post.verifyCount || 0) * 2);
  score += Math.min(6, (post.feedbacks?.length || 0) * 2);
  return Math.min(100, score);
}

export function getQuickStarterBlueprints(isHe: boolean): PlatformImportItem[] {
  return [
    {
      id: "bp-affiliate-deal",
      source: "affiliate",
      title: isHe ? "הטבת השקה בלעדית + קישור שותפים מאומת" : "Exclusive Launch Deal + Verified Affiliate Link",
      url: "https://tanami360.com",
      summary: isHe
        ? "הצעה ממוקדת המרה עם גילוי נאות מלא, תגית הטבה וקריאה לפעולה ישירה לשיתוף בוואטסאפ."
        : "Conversion-ready offer with full disclosure, promo badge, and direct WhatsApp sharing CTA.",
      badge: isHe ? "🔥 קישור שותפים" : "🔥 Affiliate Offer",
    },
    {
      id: "bp-ai-paid-service",
      source: "portfolio",
      title: isHe ? "בניית מערכת AI / אוטומציה עסקית בהתאמה אישית" : "Custom AI System & Business Automation Build",
      url: "https://tanami360.com",
      summary: isHe
        ? "שירות מקצועי בתשלום לבעלי עסקים — כולל אפיון, פיתוח, והוכחות ביצוע חיות מתוך תיק העבודות."
        : "Paid professional service for businesses — includes scoping, build, and live portfolio execution proof.",
      badge: isHe ? "💼 שירות בתשלום • ₪1,490" : "💼 Paid Service • $390",
    },
    {
      id: "bp-context-pack",
      source: "context_studio",
      title: isHe ? "חבילת הקשר חכמה (Context Pack) לבנייה מהירה" : "Smart Context Pack for Rapid AI Execution",
      url: "https://tanami360.com",
      summary: isHe
        ? "ארכיטקטורת פרומפטים והקשר מוכנה להעתקה מיידית שמקצרת שעות של עבודה מול מודלי AI."
        : "Ready-to-copy prompt and context architecture that saves hours of AI engineering work.",
      badge: isHe ? "💎 חבילת הקשר" : "💎 Context Pack",
    },
  ];
}
const STORAGE_KEY = "proofcraft_unified_feed_v3_clean";
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export function resolveVideoEmbed(rawUrl?: string, autoplay = false): { kind: "youtube" | "mp4" | "external" | "none"; embedUrl: string } {
  const clean = (rawUrl || "").trim();
  if (!clean) return { kind: "none", embedUrl: "" };

  const ytEmbedPrefix = ["https:/", "://youtube.com", "embed"].join("/") + "/";
  const vmEmbedPrefix = ["https:/", "://vimeo.com", "video"].join("/") + "/";

  let normalized = clean;
  const brokenPrefix1 = "http://" + "youtube.com";
  const brokenPrefix2 = "https://" + "youtube.com";
  if (normalized.startsWith(brokenPrefix1) && !normalized.startsWith(brokenPrefix1 + "/")) {
    normalized = ytEmbedPrefix + normalized.slice(brokenPrefix1.length);
  } else if (normalized.startsWith(brokenPrefix2) && !normalized.startsWith(brokenPrefix2 + "/")) {
    normalized = ytEmbedPrefix + normalized.slice(brokenPrefix2.length);
  }

  let ytId = "";
  try {
    const u = new URL(normalized);
    const host = u.hostname.replace(/^www\./, "").toLowerCase();
    const parts = u.pathname.split("/").filter(Boolean);
    if (host === "youtu.be" && parts.length > 0) {
      ytId = String(parts.at(0) || "");
    } else if (host === "youtube.com" || host === "://youtube.com") {
      if (u.searchParams.get("v")) {
        ytId = String(u.searchParams.get("v") || "");
      } else if (parts.length >= 2 && (parts.at(0) === "embed" || parts.at(0) === "shorts" || parts.at(0) === "live")) {
        ytId = String(parts.at(1) || "");
      }
    }
    if (ytId) {
      const autoParams = autoplay ? "&autoplay=1&mute=1&loop=1&playlist=" + ytId : "";
      return {
        kind: "youtube",
        embedUrl: ytEmbedPrefix + ytId + "?rel=0&modestbranding=1&playsinline=1" + autoParams,
      };
    }
    if (host === "vimeo.com" && parts.length > 0) {
      const vmId = String(parts.at(parts.length - 1) || "");
      const vmAuto = autoplay ? "?autoplay=1&muted=1&loop=1" : "";
      return { kind: "youtube", embedUrl: vmEmbedPrefix + vmId + vmAuto };
    }
    const lowerPath = u.pathname.toLowerCase();
    if (lowerPath.endsWith(".mp4") || lowerPath.endsWith(".webm") || lowerPath.endsWith(".ogg")) {
      return { kind: "mp4", embedUrl: normalized };
    }
    return { kind: "external", embedUrl: normalized };
  } catch {
    return { kind: "none", embedUrl: "" };
  }
}

export function playStudioSound(fx?: SoundFxKey | "") {
  if (!fx || typeof window === "undefined") return;
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    const now = ctx.currentTime;
    const map: Record<SoundFxKey, [number, number, OscillatorType]> = {
      whoosh: [220, 620, "sine"],
      pop: [520, 780, "triangle"],
      chime: [660, 990, "sine"],
      bass_drop: [180, 55, "sawtooth"],
      fanfare: [440, 880, "triangle"],
    };
    const cfg = map[fx];
    osc.type = (cfg.at(2) as OscillatorType) || "sine";
    osc.frequency.setValueAtTime(Number(cfg.at(0) || 440), now);
    osc.frequency.exponentialRampToValueAtTime(Number(cfg.at(1) || 660), now + 0.22);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    osc.start(now);
    osc.stop(now + 0.26);
  } catch { /* ignore */ }
}

export function getSeedGrowthPosts(_isHe: boolean): UnifiedGrowthPost[] {
  return [];
}

export function loadPersistentPosts(isHe: boolean): UnifiedGrowthPost[] {
  if (typeof window === "undefined") return getSeedGrowthPosts(isHe);
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function syncFeedFromCloud(isHe: boolean): Promise<UnifiedGrowthPost[]> {
  const local = loadPersistentPosts(isHe);
  try {
    const res = await fetch("/api/feed-hub", { cache: "no-store" });
    if (!res.ok) return local;
    const data = await res.json();
    const remote: UnifiedGrowthPost[] = Array.isArray(data?.posts) ? data.posts : [];
    if (remote.length === 0 && local.length > 0) {
      savePersistentPosts(local);
      return local;
    }
    const mergedMap = new Map<string, UnifiedGrowthPost>();
    [...remote, ...local].forEach((p) => {
      if (p?.id && !mergedMap.has(p.id)) mergedMap.set(p.id, p);
    });
    const merged = Array.from(mergedMap.values());
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
    }
    return merged;
  } catch {
    return local;
  }
}

export function savePersistentPosts(posts: UnifiedGrowthPost[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
    const portfolioSync = posts.flatMap((p) =>
      (p.feedbacks || []).map((f) => ({
        postTitle: p.projectTitle,
        author: f.author,
        text: f.text,
        createdAt: f.createdAt,
      }))
    );
    window.localStorage.setItem("proofcraft_portfolio_feedback_sync", JSON.stringify(portfolioSync));
    window.dispatchEvent(new Event("proofcraft:sync-now"));
    fetch("/api/feed-hub", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ posts }),
    }).catch(() => {});
  } catch { /* quota safe */ }
}

export function loadPlatformImports(isHe: boolean): PlatformImportItem[] {
  const items: PlatformImportItem[] = [...getQuickStarterBlueprints(isHe)];
  if (typeof window === "undefined") return items;
  try {
    const rawAff = window.localStorage.getItem("proofcraft_affiliate_links");
    if (rawAff) {
      const parsed = JSON.parse(rawAff);
      if (Array.isArray(parsed)) {
        parsed.slice(0, 8).forEach((a: { id?: string; title?: string; url?: string; summary?: string }, i: number) => {
          if (a?.title && a?.url) {
            items.unshift({
              id: a.id || ("aff-user-" + i),
              source: "affiliate",
              title: a.title,
              url: a.url,
              summary: a.summary || (isHe ? "קישור שותפים אישי ממרכז השותפים." : "Personal affiliate link from Affiliate Hub."),
              badge: isHe ? "🔥 קישור אישי" : "🔥 My Affiliate",
            });
          }
        });
      }
    }
  } catch { /* ignore */ }
  return items;
}

export async function fetchLivePlatformImports(isHe: boolean): Promise<PlatformImportItem[]> {
  const base = loadPlatformImports(isHe);
  try {
    const profileRes = await getActiveUserProfile();
    if (profileRes?.trackProjects) {
      Object.entries(profileRes.trackProjects).forEach(([lvl, entry]) => {
        if (entry?.url && entry?.title) {
          base.unshift({
            id: "proj-lvl-" + lvl,
            source: "portfolio",
            title: entry.title,
            url: entry.url,
            summary: entry.summary || (isHe ? "פרויקט חי מאומת ברמה " + lvl + " מתוך הסטודיו." : "Verified live project (Tier " + lvl + ") from Studio."),
            badge: isHe ? "🏆 פרויקט רמה " + lvl : "🏆 Tier " + lvl + " Project",
          });
        }
      });
    }
    if (profileRes?.userId) {
      const hub = await fetchAffiliateHubState(profileRes.userId);
      (hub.links || []).slice(0, 8).forEach((rawLnk, idx) => {
        const lnk = rawLnk as unknown as Record<string, string | undefined>;
        const linkUrl = lnk.affiliate_url || lnk.target_url || lnk.url || lnk.destination_url || "";
        const linkTitle = lnk.title || lnk.product_name || lnk.folder_name || (isHe ? "קישור שותפים מאומת" : "Verified Affiliate Link");
        if (linkUrl) {
          base.unshift({
            id: "cloud-aff-" + (lnk.id || idx),
            source: "affiliate",
            title: linkTitle,
            url: linkUrl,
            summary: lnk.summary || lnk.notes || (isHe ? "קישור שותפים פעיל ומאומת מהענן." : "Active verified affiliate link from cloud hub."),
            badge: isHe ? "💎 שותפים מאומת" : "💎 Verified Affiliate",
          });
        }
      });
    }
  } catch { /* fallback to base */ }
  const dedup = new Map<string, PlatformImportItem>();
  base.forEach((item) => {
    if (!dedup.has(item.id)) dedup.set(item.id, item);
  });
  return Array.from(dedup.values());
}

export function getHealthStatus(expiresAt: string): "active" | "expiring" | "expired" {
  const diff = new Date(expiresAt).getTime() - Date.now();
  if (diff <= 0) return "expired";
  if (diff < 48 * 3600 * 1000) return "expiring";
  return "active";
}