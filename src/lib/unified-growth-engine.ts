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
  voiceDataUrl?: string; audioTrackUrl?: string;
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
  slides: StudioSlide[]; audioTrackUrl?: string; extraCaptions?: string[];
  verifyCount: number;
  clickCount: number;
  shareCount: number;
  feedbacks: FeedbackComment[];
  createdAt: string;
  expiresAt: string;
  sourceModule: "affiliate" | "context_studio" | "portfolio" | "manual"; pinnedByAdmin?: boolean; adminHidden?: boolean;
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
const STORAGE_KEY = "proofcraft_unified_feed_v3_clean";
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export function resolveVideoEmbed(rawUrl?: string, autoplay = false): { kind: "youtube" | "mp4" | "external" | "none"; embedUrl: string } {
  const clean = (rawUrl || "").trim();
  if (!clean) return { kind: "none", embedUrl: "" };

  const ytEmbedPrefix = ["https:/", "www.youtube.com", "embed"].join("/") + "/";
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
    } else if (host === "youtube.com" || host === "m.youtube.com") {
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
    osc.type = cfg[2];
    osc.frequency.setValueAtTime(cfg[0], now);
    osc.frequency.exponentialRampToValueAtTime(cfg[1], now + 0.22);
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
    if (!raw) {
      const seeds = getSeedGrowthPosts(isHe);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeds));
      return seeds;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : getSeedGrowthPosts(isHe);
  } catch {
    return getSeedGrowthPosts(isHe);
  }
}

export function savePersistentPosts(posts: UnifiedGrowthPost[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
    const portfolioSync = posts.flatMap((p) =>
      p.feedbacks.map((f) => ({
        postTitle: p.projectTitle,
        author: f.author,
        text: f.text,
        createdAt: f.createdAt,
      }))
    );
    window.localStorage.setItem("proofcraft_portfolio_feedback_sync", JSON.stringify(portfolioSync)); window.dispatchEvent(new Event("proofcraft:sync-now"));
  } catch { /* quota safe */ }
}

export function loadPlatformImports(isHe: boolean): PlatformImportItem[] {
  const items: PlatformImportItem[] = [
    {
      id: "imp-aff-hub",
      source: "affiliate",
      title: isHe ? "קישור שותפים ראשי — Tanami360" : "Main Affiliate Link — Tanami360",
      url: "https://tanami360.com",
      summary: isHe ? "הצטרפו למערכת השותפים וקבלו גישה לכל כלי השיווק האורגניים." : "Join the affiliate system and unlock organic marketing tools.",
      badge: isHe ? "🔥 שותפים" : "🔥 Affiliate",
    },
    {
      id: "imp-ctx-hub",
      source: "context_studio",
      title: isHe ? "חבילת הקשר חכמה — Context Studio" : "Smart Context Pack — Context Studio",
      url: "https://tanami360.com",
      summary: isHe ? "ארכיטקטורת הקשר מוכנה לעבודה מול כל מודל AI ללא שגיאות." : "Ready-to-use context architecture for any AI workflow.",
      badge: isHe ? "💎 הקשר" : "💎 Context",
    },
    {
      id: "imp-port-hub",
      source: "portfolio",
      title: isHe ? "תיק העבודות והוכחות הביצוע שלי" : "My Verified Proof-of-Work Portfolio",
      url: "https://tanami360.com",
      summary: isHe ? "צפו בפרויקטים המאומתים, בדירוג הקהילה ובפידבקים חיים." : "Explore verified projects, community trust score, and live reviews.",
      badge: isHe ? "⭐ תיק עבודות" : "⭐ Portfolio",
    },
  ];
  if (typeof window === "undefined") return items;
  try {
    const rawAff = window.localStorage.getItem("proofcraft_affiliate_links");
    if (rawAff) {
      const parsed = JSON.parse(rawAff);
      if (Array.isArray(parsed)) {
        parsed.slice(0, 8).forEach((a: { id?: string; title?: string; url?: string; summary?: string }, i: number) => {
          if (a?.title && a?.url) {
            items.unshift({
              id: a.id || `aff-user-${i}`,
              source: "affiliate",
              title: a.title,
              url: a.url,
              summary: a.summary || (isHe ? "קישור שותפים מיובא אוטומטית מהאזור האישי." : "Imported directly from your Affiliate hub."),
              badge: isHe ? "🔥 קישור אישי" : "🔥 My Affiliate",
            });
          }
        });
      }
    }
  } catch { /* ignore */ }
  return items;
}

export function getHealthStatus(expiresAt: string): "active" | "expiring" | "expired" {
  const diff = new Date(expiresAt).getTime() - Date.now();
  if (diff <= 0) return "expired";
  if (diff < 48 * 3600 * 1000) return "expiring";
  return "active";
}