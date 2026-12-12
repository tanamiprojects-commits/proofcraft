import { getActiveUserProfile } from "./cloud-store";
import { fetchAffiliateHubState } from "./affiliate-store";
import { supabase } from "./supabase";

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
  affiliate_link: { labelHe: "קישור שותפים מאומת", labelEn: "Verified Affiliate", accent: "#fcc419", softBg: "rgba(252,196,25,0.12)", ctaHe: "מימוש ההטבה עכשיו", ctaEn: "Claim Deal Now" },
  ai_system: { labelHe: "מערכת AI / מוצר חי", labelEn: "Live AI Product", accent: "#2481cc", softBg: "rgba(36,129,204,0.14)", ctaHe: "פתיחת המערכת", ctaEn: "Launch System" },
  context_pack: { labelHe: "חבילת הקשר / פרומפט", labelEn: "Context Pack", accent: "#9775fa", softBg: "rgba(151,117,250,0.14)", ctaHe: "העתקה ושימוש", ctaEn: "Use Context Pack" },
  pro_service: { labelHe: "שירות / תיק עבודות", labelEn: "Pro Service", accent: "#51cf66", softBg: "rgba(81,207,102,0.12)", ctaHe: "צפייה בתיק ובפרטים", ctaEn: "View Portfolio" },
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
    { id: "bp-affiliate-deal", source: "affiliate", title: isHe ? "הטבת השקה בלעדית + קישור שותפים מאומת" : "Exclusive Launch Deal + Verified Affiliate Link", url: "https://tanami360.com", summary: isHe ? "הצעה ממוקדת המרה עם גילוי נאות מלא, תגית הטבה וקריאה לפעולה ישירה לשיתוף בוואטסאפ." : "Conversion-ready offer with full disclosure, promo badge, and direct WhatsApp sharing CTA.", badge: isHe ? "🔥 קישור שותפים" : "🔥 Affiliate Offer" },
    { id: "bp-ai-paid-service", source: "portfolio", title: isHe ? "בניית מערכת AI / אוטומציה עסקית בהתאמה אישית" : "Custom AI System & Business Automation Build", url: "https://tanami360.com", summary: isHe ? "שירות מקצועי בתשלום לבעלי עסקים — כולל אפיון, פיתוח, והוכחות ביצוע חיות מתוך תיק העבודות." : "Paid professional service for businesses — includes scoping, build, and live portfolio execution proof.", badge: isHe ? "💼 שירות בתשלום • ₪1,490" : "💼 Paid Service • $390" },
    { id: "bp-context-pack", source: "context_studio", title: isHe ? "חבילת הקשר חכמה (Context Pack) לבנייה מהירה" : "Smart Context Pack for Rapid AI Execution", url: "https://tanami360.com", summary: isHe ? "ארכיטקטורת פרומפטים והקשר מוכנה להעתקה מיידית שמקצרת שעות של עבודה מול מודלי AI." : "Ready-to-copy prompt and context architecture that saves hours of AI engineering work.", badge: isHe ? "🧠 חבילת הקשר" : "🧠 Context Pack" },
  ];
}

const IDB_NAME = "proofcraft_media_vault_v1";
const IDB_STORE = "audio_blobs";

function openMediaDb(): Promise<IDBDatabase | null> {
  if (typeof window === "undefined" || !("indexedDB" in window)) return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) db.createObjectStore(IDB_STORE);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch { resolve(null); }
  });
}

export async function savePostAudioMedia(postId: string, dataUrl: string): Promise<void> {
  if (!postId || !dataUrl || !dataUrl.startsWith("data:")) return;
  const db = await openMediaDb();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, "readwrite");
      tx.objectStore(IDB_STORE).put(dataUrl, postId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch { resolve(); }
  });
}

export async function loadPostAudioMedia(postId: string): Promise<string> {
  if (!postId) return "";
  const db = await openMediaDb();
  if (!db) return "";
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, "readonly");
      const req = tx.objectStore(IDB_STORE).get(postId);
      req.onsuccess = () => resolve(typeof req.result === "string" ? req.result : "");
      req.onerror = () => resolve("");
    } catch { resolve(""); }
  });
}

function stripHeavyAudioForSync(posts: UnifiedGrowthPost[]): UnifiedGrowthPost[] {
  return posts.map((p) => {
    const hasHeavyMain = typeof p.audioTrackUrl === "string" && p.audioTrackUrl.startsWith("data:") && p.audioTrackUrl.length > 60000;
    if (hasHeavyMain) { savePostAudioMedia(p.id, p.audioTrackUrl!); }
    const cleanSlides = Array.isArray(p.slides) ? p.slides.map((s, idx) => {
      const hasHeavySlide = typeof s.voiceDataUrl === "string" && s.voiceDataUrl.startsWith("data:") && s.voiceDataUrl.length > 60000;
      if (hasHeavySlide) { savePostAudioMedia(`${p.id}_s${idx}`, s.voiceDataUrl!); }
      return hasHeavySlide ? { ...s, voiceDataUrl: `idb:${p.id}_s${idx}` } : s;
    }) : [];
    return {
      ...p,
      audioTrackUrl: hasHeavyMain ? `idb:${p.id}` : p.audioTrackUrl,
      slides: cleanSlides,
    };
  });
}
const STORAGE_KEY = "proofcraft_unified_feed_v3_clean";
const DELETED_KEY = "proofcraft_deleted_post_ids_v1";

export function normalizeExternalHref(rawUrl?: string): string {
  const trimmed = (rawUrl || "").trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.startsWith("/")) return trimmed;
  if (/^[a-z0-9.-]+\.[a-z]{2,}/i.test(trimmed)) return `https://${trimmed}`;
  return "";
}

export function resolveVideoEmbed(rawUrl?: string, autoplay = false): { kind: "youtube" | "mp4" | "external" | "none"; embedUrl: string } {
  const clean = normalizeExternalHref(rawUrl);
  if (!clean) return { kind: "none", embedUrl: "" };
  let ytId = "";
  try {
    const u = new URL(clean);
    const host = u.hostname.replace(/^www\./, "").toLowerCase();
    const parts = u.pathname.split("/").filter(Boolean);
    if (host === "youtu.be" && parts.length > 0) ytId = String(parts.at(0) || "");
    else if (host === "youtube.com" || host === ["m", "youtube", "com"].join(".")) {
      if (u.searchParams.get("v")) ytId = String(u.searchParams.get("v") || "");
      else if (parts.length >= 2 && (parts.at(0) === "embed" || parts.at(0) === "shorts" || parts.at(0) === "live")) ytId = String(parts.at(1) || "");
    }
    if (ytId) {
      const out = new URL(clean);
      out.protocol = "https:";
      out.hostname = ["www", "youtube", "com"].join(".");
      out.pathname = "/embed/" + ytId;
      out.search = "?rel=0&modestbranding=1&playsinline=1&enablejsapi=1" + (autoplay ? "&autoplay=1&mute=1&loop=1&playlist=" + ytId : "");
      return { kind: "youtube", embedUrl: out.toString() };
    }
    if (host === "vimeo.com" && parts.length > 0) {
      const vmId = String(parts.at(parts.length - 1) || "");
      const out = new URL(clean);
      out.protocol = "https:";
      out.hostname = ["player", "vimeo", "com"].join(".");
      out.pathname = "/video/" + vmId;
      out.search = autoplay ? "?autoplay=1&muted=1&loop=1" : "";
      return { kind: "youtube", embedUrl: out.toString() };
    }
    const lowerPath = u.pathname.toLowerCase();
    if (lowerPath.endsWith(".mp4") || lowerPath.endsWith(".webm") || lowerPath.endsWith(".ogg")) return { kind: "mp4", embedUrl: clean };
    return { kind: "external", embedUrl: clean };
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
    const map: Record<SoundFxKey, [number, number, OscillatorType]> = { whoosh: [220, 620, "sine"], pop: [520, 780, "triangle"], chime: [660, 990, "sine"], bass_drop: [180, 55, "sawtooth"], fanfare: [440, 880, "triangle"] };
    const cfg = map[fx];
    osc.type = (cfg.at(2) as OscillatorType) || "sine";
    osc.frequency.setValueAtTime(Number(cfg.at(0) || 440), now);
    osc.frequency.exponentialRampToValueAtTime(Number(cfg.at(1) || 660), now + 0.22);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    osc.start(now);
    osc.stop(now + 0.26);
  } catch {}
}
export function getSeedGrowthPosts(_isHe: boolean): UnifiedGrowthPost[] { return []; }

function readDeletedIds(): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = window.localStorage.getItem(DELETED_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(arr) ? arr : []);
  } catch { return new Set(); }
}

export function loadPersistentPosts(isHe: boolean): UnifiedGrowthPost[] {
  if (typeof window === "undefined") return getSeedGrowthPosts(isHe);
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    const deleted = readDeletedIds();
    if (!Array.isArray(parsed)) return []; const m = new Map<string, UnifiedGrowthPost>(); parsed.forEach((p) => { if (p?.id && !deleted.has(p.id) && !m.has(p.id)) m.set(p.id, p); }); return Array.from(m.values());
  } catch { return []; }
}

export async function syncFeedFromCloud(isHe: boolean): Promise<UnifiedGrowthPost[]> {
  const local = loadPersistentPosts(isHe);
  const deleted = readDeletedIds();
  try {
    const res = await fetch("/api/feed-hub", { cache: "no-store" });
    if (!res.ok) return local;
    const data = await res.json();
    const remote: UnifiedGrowthPost[] = (Array.isArray(data?.posts) ? data.posts : []).filter((p: UnifiedGrowthPost) => p?.id && !deleted.has(p.id));
    if (remote.length === 0 && local.length > 0) { return local; }
    const mergedMap = new Map<string, UnifiedGrowthPost>();
    [...local, ...remote].forEach((p) => { if (p?.id && !mergedMap.has(p.id)) mergedMap.set(p.id, p); });
    const merged = Array.from(mergedMap.values());
    if (typeof window !== "undefined") window.localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
    return merged;
  } catch { return local; }
}

export function savePersistentPosts(posts: UnifiedGrowthPost[]): void {
  if (typeof window === "undefined") return;
  try {
    const prevRaw = window.localStorage.getItem(STORAGE_KEY);
    const prevList: UnifiedGrowthPost[] = prevRaw ? JSON.parse(prevRaw) : [];
    const nextIds = new Set(posts.map((p) => p.id));
    const deleted = readDeletedIds();
    if (Array.isArray(prevList)) prevList.forEach((oldP) => { if (oldP?.id && !nextIds.has(oldP.id)) deleted.add(oldP.id); });
    window.localStorage.setItem(DELETED_KEY, JSON.stringify(Array.from(deleted).slice(-200)));
    const lightPosts = stripHeavyAudioForSync(posts); window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lightPosts));
    const portfolioSync = posts.flatMap((p) => (p.feedbacks || []).map((f) => ({ postTitle: p.projectTitle, author: f.author, text: f.text, createdAt: f.createdAt })));
    window.localStorage.setItem("proofcraft_portfolio_feedback_sync", JSON.stringify(portfolioSync));
    queueMicrotask(() => window.dispatchEvent(new Event("proofcraft:sync-now")));
    supabase.auth.getSession().then(({ data }) => {
      const token = data?.session?.access_token;
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) headers.Authorization = `Bearer ${token}`;
      fetch("/api/feed-hub", { method: "POST", headers, body: JSON.stringify({ posts: stripHeavyAudioForSync(posts) }) }).catch((e) => console.error("[savePersistentPosts] error:", e));
    }).catch((e) => console.error("[savePersistentPosts] error:", e));
  } catch {}
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => { if (e.key === STORAGE_KEY) queueMicrotask(() => window.dispatchEvent(new Event("proofcraft:sync-now"))); });
}

export function loadPlatformImports(isHe: boolean): PlatformImportItem[] {
  const items: PlatformImportItem[] = [...getQuickStarterBlueprints(isHe)];
  if (typeof window === "undefined") return items;
  try {
    const rawAff = window.localStorage.getItem("proofcraft_affiliate_links");
    if (rawAff) {
      const parsed = JSON.parse(rawAff);
      if (Array.isArray(parsed)) parsed.slice(0, 8).forEach((a: { id?: string; title?: string; url?: string; summary?: string }, i: number) => {
        if (a?.title && a?.url) items.unshift({ id: a.id || ("aff-user-" + i), source: "affiliate", title: a.title, url: a.url, summary: a.summary || (isHe ? "קישור שותפים אישי ממרכז השותפים." : "Personal affiliate link from Affiliate Hub."), badge: isHe ? "🔥 קישור אישי" : "🔥 My Affiliate" });
      });
    }
  } catch {}
  return items;
}

export async function fetchLivePlatformImports(isHe: boolean): Promise<PlatformImportItem[]> {
  const base = loadPlatformImports(isHe);
  try {
    const profileRes = await getActiveUserProfile();
    if (profileRes?.trackProjects) Object.entries(profileRes.trackProjects).forEach(([lvl, entry]) => {
      if (entry?.url && entry?.title) base.unshift({ id: "proj-lvl-" + lvl, source: "portfolio", title: entry.title, url: entry.url, summary: entry.summary || (isHe ? "פרויקט חי מאומת ברמה " + lvl + " מתוך הסטודיו." : "Verified live project (Tier " + lvl + ") from Studio."), badge: isHe ? "🚀 פרויקט רמה " + lvl : "🚀 Tier " + lvl + " Project" });
    });
    if (profileRes?.userId) {
      const hub = await fetchAffiliateHubState(profileRes.userId);
      (hub.links || []).slice(0, 8).forEach((rawLnk, idx) => {
        const lnk = rawLnk as unknown as Record<string, string | undefined>;
        const linkUrl = lnk.affiliate_url || lnk.target_url || lnk.url || lnk.destination_url || "";
        const linkTitle = lnk.title || lnk.product_name || lnk.folder_name || (isHe ? "קישור שותפים מאומת" : "Verified Affiliate Link");
        if (linkUrl) base.unshift({ id: "cloud-aff-" + (lnk.id || idx), source: "affiliate", title: linkTitle, url: linkUrl, summary: lnk.summary || lnk.notes || (isHe ? "קישור שותפים פעיל ומאומת מהענן." : "Active verified affiliate link from cloud hub."), badge: isHe ? "💎 שותפים מאומת" : "💎 Verified Affiliate" });
      });
    }
  } catch {}
  const dedup = new Map<string, PlatformImportItem>();
  base.forEach((item) => { if (!dedup.has(item.id)) dedup.set(item.id, item); });
  return Array.from(dedup.values());
}

export function getHealthStatus(expiresAt: string): "active" | "expiring" | "expired" {
  const diff = new Date(expiresAt).getTime() - Date.now();
  if (diff <= 0) return "expired";
  if (diff < 48 * 3600 * 1000) return "expiring";
  return "active";
}