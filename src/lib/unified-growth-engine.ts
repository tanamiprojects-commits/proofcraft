export type GrowthAssetKind = "affiliate_link" | "ai_system" | "context_pack" | "pro_service";
export type OverlayPosition = "bottom" | "center" | "top";
export type SoundFxKey = "whoosh" | "pop" | "chime" | "bass_drop" | "fanfare";

export interface TimedCaptionFrame {
  id: string;
  startSec: number;
  endSec: number;
  text: string;
  sticker: string;
  position: OverlayPosition;
}

export interface StudioSlide {
  id: string;
  imageUrl: string;
  caption: string;
  sticker: string;
  position: OverlayPosition;
  durationSec: number;
  fx?: SoundFxKey | "";
  voiceDataUrl?: string;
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
  timedCaptions?: TimedCaptionFrame[];
  viralHook?: string;
  slides: StudioSlide[];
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

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

export async function processSecureImageUpload(
  file: File,
  isHe: boolean
): Promise<{ ok: boolean; dataUrl?: string; error?: string }> {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return {
      ok: false,
      error: isHe
        ? "סוג קובץ לא מורשה מטעמי אבטחה. ניתן להעלות רק JPG, PNG או WebP."
        : "Unsupported file type. Only JPG, PNG, or WebP are allowed.",
    };
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return {
      ok: false,
      error: isHe
        ? "הקובץ חורג ממגבלת 5MB. בחרו תמונה קלה יותר."
        : "File exceeds 5MB limit.",
    };
  }
  const headBuf = await file.slice(0, 12).arrayBuffer();
  const bytes = new Uint8Array(headBuf);
  const isJpg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const isPng = bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  const isWebp = bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46;
  if (!isJpg && !isPng && !isWebp) {
    return {
      ok: false,
      error: isHe
        ? "חתימת הקובץ נחסמה (הגנה מפני קבצים זדוניים)."
        : "Invalid binary image signature blocked for security.",
    };
  }
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 860;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve({ ok: false, error: "Canvas error" });
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const compressed = canvas.toDataURL("image/webp", 0.78);
        resolve({ ok: true, dataUrl: compressed });
      };
      img.onerror = () => resolve({ ok: false, error: isHe ? "שגיאה בפענוח התמונה" : "Image decode failed" });
      img.src = String(reader.result || "");
    };
    reader.onerror = () => resolve({ ok: false, error: isHe ? "שגיאה בקריאת הקובץ" : "File read error" });
    reader.readAsDataURL(file);
  });
}
const STORAGE_KEY = "proofcraft_unified_feed_v2";
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export function resolveVideoEmbed(rawUrl?: string): { kind: "youtube" | "mp4" | "none"; embedUrl: string; videoId?: string } {
  const clean = (rawUrl || "").replace(/^['"\s]+|['"\s]+$/g, "");
  if (!clean) return { kind: "none", embedUrl: "" };
  const yt = clean.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  const bare = clean.match(/^([a-zA-Z0-9_-]{11})(?:\?.*)?$/);
  const ytId = yt?.at(1) || bare?.at(1);
  if (ytId) {
    const base = ["https:", "", "://youtube.com", "embed", ytId].join("/");
    return { kind: "youtube", embedUrl: base + "?rel=0&modestbranding=1&playsinline=1", videoId: ytId };
  }
  const vm = clean.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vm?.at(1)) {
    const vBase = ["https:", "", "://vimeo.com", "video", String(vm.at(1))].join("/");
    return { kind: "youtube", embedUrl: vBase };
  }
  if (/^https?:\/\//i.test(clean) && /\.(mp4|webm|ogg)(\?|$)/i.test(clean)) {
    return { kind: "mp4", embedUrl: clean };
  }
  return { kind: "none", embedUrl: "" };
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
    const [startFreq, endFreq, oscType] = map[fx];
    osc.type = oscType;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + 0.22);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    osc.start(now);
    osc.stop(now + 0.26);
  } catch { /* ignore */ }
}

export function getSeedGrowthPosts(isHe: boolean): UnifiedGrowthPost[] {
  const now = Date.now();
  return [
    {
      id: "seed-aff-1",
      authorName: "Tanami360",
      projectTitle: isHe ? "תבנית השקת קישור שותפים + הטבת AI" : "Affiliate Launch + AI Bonus Template",
      summary: isHe
        ? "דוגמה חיה: ייבא קישור שותפים בלחיצה, הוסף מדבקת הטבה וכתוביות מתחלפות, ושתף לוואטסאפ."
        : "Live example: Import an affiliate link in one click, add timed captions, and share organically.",
      liveUrl: "https://tanami360.com",
      assetKind: "affiliate_link",
      priceBadge: isHe ? "🔥 הטבה מאומתת" : "🔥 Verified Deal",
      ctaLabel: isHe ? "מימוש ההטבה עכשיו" : "Claim Deal Now",
      imageUrl: "",
      videoUrl: "",
      overlayCaption: isHe ? "חוסכים זמן ומייצרים הכנסה מקישורים מאומתים" : "Monetize verified links in 3 clicks",
      overlaySticker: "🔥 VIP",
      overlayPosition: "bottom",
      timedCaptions: [
        { id: "tc-1", startSec: 0, endSec: 4, text: isHe ? "🚀 הזדמנות בלעדית ל-24 השעות הקרובות" : "🚀 Exclusive 24h Opportunity", sticker: "🔥 VIP", position: "bottom" },
        { id: "tc-2", startSec: 4, endSec: 9, text: isHe ? "💎 לחצו על הכפתור למטה לקבלת ההטבה המלאה" : "💎 Tap below to unlock full bonus", sticker: "🎁 בונוס", position: "bottom" },
      ],
      viralHook: isHe ? "גיליתי כלי שחוסך שעות עבודה ומייצר תוצאות מיידיות 👇" : "Found a tool that saves hours and delivers instant results 👇",
      slides: [],
      verifyCount: 14,
      clickCount: 42,
      shareCount: 9,
      feedbacks: [
        { id: "fb-1", author: "דניאל", badge: "💎", text: isHe ? "הצעה משתלמת וברורה מאוד" : "Clear high-value offer", createdAt: new Date(now - 3600000).toISOString() },
      ],
      createdAt: new Date(now - 86400000).toISOString(),
      expiresAt: new Date(now + SEVEN_DAYS_MS).toISOString(),
      sourceModule: "affiliate",
      pinnedByAdmin: true,
    },
    {
      id: "seed-ctx-2",
      authorName: "ProofCraft Studio",
      projectTitle: isHe ? "חבילת הקשר חכמה לבניית דפי נחיתה" : "Smart Context Pack for Landing Pages",
      summary: isHe
        ? "חבילת פרומפטים מוכנה מ-Context Studio — מוכנה לשכפול, אימות קהילתי והטמעה בתיק העבודות."
        : "Ready-to-clone Context Studio pack synced with your public portfolio.",
      liveUrl: "https://tanami360.com",
      assetKind: "context_pack",
      priceBadge: isHe ? "💎 מוכן להעתקה" : "💎 Ready to Copy",
      ctaLabel: isHe ? "פתיחה ב-Context Studio" : "Open Context Studio",
      imageUrl: "",
      videoUrl: "",
      overlayCaption: isHe ? "תבנית הקשר מלאה בלחיצה אחת" : "Full context template in one click",
      overlaySticker: "💎 PRO",
      overlayPosition: "bottom",
      timedCaptions: [],
      slides: [],
      verifyCount: 19,
      clickCount: 61,
      shareCount: 15,
      feedbacks: [],
      createdAt: new Date(now - 172800000).toISOString(),
      expiresAt: new Date(now + SEVEN_DAYS_MS).toISOString(),
      sourceModule: "context_studio",
    },
  ];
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
    window.localStorage.setItem("proofcraft_portfolio_feedback_sync", JSON.stringify(portfolioSync));
    fetch("/api/admin-governance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "sync_unified_feed",
        count: posts.length,
        updatedAt: new Date().toISOString(),
        postsSummary: posts.map((p) => ({
          id: p.id,
          title: p.projectTitle,
          liveUrl: p.liveUrl,
          assetKind: p.assetKind,
          verifyCount: p.verifyCount,
          clickCount: p.clickCount,
          pinnedByAdmin: !!p.pinnedByAdmin,
          adminHidden: !!p.adminHidden,
        })),
      }),
    }).catch(() => {});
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
const ALLOWED_AUDIO_TYPES = ["audio/mpeg", "audio/mp3", "audio/wav", "audio/ogg", "audio/webm", "audio/mp4", "audio/x-m4a"];
const MAX_AUDIO_BYTES = 3 * 1024 * 1024;

export async function processSecureAudioUpload(
  file: File,
  isHe: boolean
): Promise<{ ok: boolean; dataUrl?: string; fileName?: string; error?: string }> {
  const extOk = /\.(mp3|wav|ogg|m4a|webm)$/i.test(file.name);
  if (!ALLOWED_AUDIO_TYPES.includes(file.type) && !extOk) {
    return {
      ok: false,
      error: isHe
        ? "סוג קובץ שמע לא מורשה. ניתן להעלות רק MP3, WAV, OGG או M4A."
        : "Unsupported audio format. Use MP3, WAV, OGG, or M4A.",
    };
  }
  if (file.size > MAX_AUDIO_BYTES) {
    return {
      ok: false,
      error: isHe
        ? "קובץ השמע חורג ממגבלת 3MB. בחרו קטע קצר יותר."
        : "Audio file exceeds 3MB limit.",
    };
  }
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve({ ok: true, dataUrl: String(reader.result || ""), fileName: file.name });
    reader.onerror = () => resolve({ ok: false, error: isHe ? "שגיאה בקריאת קובץ השמע" : "Audio read error" });
    reader.readAsDataURL(file);
  });
}