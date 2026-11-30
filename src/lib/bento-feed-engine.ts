export type BentoPresetId = "hot_deal" | "ai_build" | "pro_service" | "content_pack";
export type BentoSoundFx = "whoosh" | "pop" | "chime" | "bass_drop" | "fanfare";

export interface BentoSlideFrame {
  imageUrl: string;
  caption: string;
  durationSec: number;
  fxId?: BentoSoundFx | "";
  voiceDataUrl?: string;
}

export interface BentoCardSpec {
  preset: BentoPresetId;
  imageUrl: string;
  videoUrl: string;
  ctaLabel: string;
  ownerId?: string;
  sourceModule?: "affiliate" | "workspace" | "context-studio" | "vault" | "external";
  frames?: BentoSlideFrame[];
  feedbackNotes?: { author: string; text: string; createdAt: string }[];
}

export interface DecodedBentoPost {
  id: string;
  author_name: string;
  project_title: string;
  live_url: string;
  cleanSummary: string;
  post_type: string;
  price_badge: string | null;
  boost_credits: number;
  created_at: string;
  isFeatured: boolean;
  spec: BentoCardSpec;
}

export const BENTO_PRESETS: Record<BentoPresetId, {
  labelHe: string; labelEn: string; accent: string; defaultCtaHe: string; defaultCtaEn: string; badgeHe: string;
}> = {
  hot_deal: {
    labelHe: "דיל חם / קישור שותפים", labelEn: "Hot Deal / Affiliate",
    accent: "#fbbf24", defaultCtaHe: "תפוס את ההטבה", defaultCtaEn: "Claim Deal", badgeHe: "🔥 דיל מאומת",
  },
  ai_build: {
    labelHe: "השקת מערכת / אפליקציית AI", labelEn: "AI App / System Launch",
    accent: "#38bdf8", defaultCtaHe: "פתח מערכת חיה", defaultCtaEn: "Launch App", badgeHe: "🚀 מערכת פעילה",
  },
  pro_service: {
    labelHe: "שירות מקצועי / ייעוץ", labelEn: "Pro Service / Consulting",
    accent: "#34d399", defaultCtaHe: "לפרטים ותיאום", defaultCtaEn: "Book / Details", badgeHe: "⭐ שירות מומלץ",
  },
  content_pack: {
    labelHe: "חבילת תוכן / תבנית הקשר", labelEn: "Content Pack / Template",
    accent: "#a78bfa", defaultCtaHe: "צפה בחבילה", defaultCtaEn: "View Pack", badgeHe: "💎 חבילת פרימיום",
  },
};

export function playBentoFx(fx?: BentoSoundFx | string): void {
  if (typeof window === "undefined" || !fx) return;
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;
  const ctx = new AudioCtx();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);
  const now = ctx.currentTime;
  if (fx === "whoosh") {
    osc.type = "sine";
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.22);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.start(now); osc.stop(now + 0.25);
  } else if (fx === "chime") {
    osc.type = "sine";
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.setValueAtTime(1174, now + 0.09);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
    osc.start(now); osc.stop(now + 0.35);
  } else if (fx === "bass_drop") {
    osc.type = "triangle";
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.3);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
    osc.start(now); osc.stop(now + 0.33);
  } else if (fx === "fanfare") {
    osc.type = "triangle";
    osc.frequency.setValueAtTime(523, now);
    osc.frequency.setValueAtTime(659, now + 0.1);
    osc.frequency.setValueAtTime(784, now + 0.2);
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
    osc.start(now); osc.stop(now + 0.43);
  } else {
    osc.type = "sine";
    osc.frequency.setValueAtTime(540, now);
    osc.frequency.exponentialRampToValueAtTime(920, now + 0.11);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    osc.start(now); osc.stop(now + 0.14);
  }
}

export function resolveCleanMediaEmbed(rawUrl?: string): { kind: "youtube" | "mp4" | "none"; url: string; videoId?: string } {
  const clean = (rawUrl || "").trim();
  if (!clean) return { kind: "none", url: "" };
  const yt = clean.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  if (yt && yt.at(1)) {
    const id = yt.at(1);
    return { kind: "youtube", videoId: id, url: `https://youtube.com{id}?rel=0&modestbranding=1&playsinline=1` };
  }
  if (clean.startsWith("https://") && /\.(mp4|webm|ogg)(\?|$)/i.test(clean)) {
    return { kind: "mp4", url: clean };
  }
  return { kind: "none", url: "" };
}
export function buildBentoBackdropArt(preset: BentoPresetId): string {
  const colors =
    preset === "hot_deal" ? { c1: "#fbbf24", c2: "#f59e0b", bg: "#0d0b07" } :
    preset === "pro_service" ? { c1: "#34d399", c2: "#059669", bg: "#060e0b" } :
    preset === "content_pack" ? { c1: "#a78bfa", c2: "#7c3aed", bg: "#0a0812" } :
    { c1: "#38bdf8", c2: "#0284c7", bg: "#060b12" };
  const svg = `<svg xmlns="http://w3.org" width="800" height="450" viewBox="0 0 800 450"><defs><radialGradient id="g" cx="30%" cy="25%" r="75%"><stop offset="0%" stop-color="${colors.c1}" stop-opacity="0.34"/><stop offset="100%" stop-color="${colors.bg}" stop-opacity="1"/></radialGradient></defs><rect width="800" height="450" fill="${colors.bg}"/><rect width="800" height="450" fill="url(#g)"/><circle cx="640" cy="110" r="150" fill="${colors.c2}" fill-opacity="0.16"/><circle cx="150" cy="360" r="180" fill="${colors.c1}" fill-opacity="0.12"/></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const BENTO_MARKER = "\n<!--BENTO_JSON:";

export function stripAllLegacyMarkers(raw: string): string {
  return (raw || "")
    .split(BENTO_MARKER).at(0)!
    .split("<!--BENTO_JSON:").at(0)!
    .split("\n<!--SLIDE_STUDIO_JSON:").at(0)!
    .split("<!--SLIDE_STUDIO_JSON:").at(0)!
    .replace(/<!--[\s\S]*?-->/g, "")
    .trim();
}

export function encodeBentoSummary(summary: string, spec: BentoCardSpec): string {
  const clean = stripAllLegacyMarkers(summary);
  const safeFrames = (spec.frames || []).slice(0, 6).map((f) => ({
    i: f.imageUrl.startsWith("data:image/") && f.imageUrl.length > 65000 ? "" : f.imageUrl.trim(),
    c: (f.caption || "").trim().slice(0, 90),
    d: Math.min(10, Math.max(2, Number(f.durationSec) || 4)),
    fx: f.fxId || "",
    v: f.voiceDataUrl && f.voiceDataUrl.length <= 280000 ? f.voiceDataUrl : "",
  }));
  const compact = {
    pr: spec.preset,
    im: spec.imageUrl.startsWith("data:image/") && spec.imageUrl.length > 75000 ? "" : spec.imageUrl.trim(),
    vd: spec.videoUrl.trim().slice(0, 180),
    cta: spec.ctaLabel.trim().slice(0, 32),
    ow: spec.ownerId || "",
    src: spec.sourceModule || "external",
    fr: safeFrames,
    fb: (spec.feedbackNotes || []).slice(-6),
  };
  return `${clean}${BENTO_MARKER}${JSON.stringify(compact)}-->`;
}

export function decodeBentoRow(row: {
  id: string; author_name: string; project_title: string; live_url: string;
  summary: string; post_type: string; price_badge?: string | null; boost_credits?: number; created_at?: string;
}, isHe: boolean): DecodedBentoPost {
  const raw = row.summary || "";
  const cleanSummary = stripAllLegacyMarkers(raw);
  const defaultPreset: BentoPresetId =
    row.post_type === "verified_deal" ? "hot_deal" :
    row.post_type === "deal_bundle" ? "content_pack" : "ai_build";

  let spec: BentoCardSpec = {
    preset: defaultPreset,
    imageUrl: "",
    videoUrl: "",
    ctaLabel: isHe ? BENTO_PRESETS[defaultPreset].defaultCtaHe : BENTO_PRESETS[defaultPreset].defaultCtaEn,
    frames: [],
    feedbackNotes: [],
  };

  const markerIdx = raw.indexOf(BENTO_MARKER);
  if (markerIdx !== -1) {
    const jsonPart = raw.slice(markerIdx + BENTO_MARKER.length).replace(/-->$/, "");
    try {
      const p = JSON.parse(jsonPart);
      const validPr: BentoPresetId = p.pr && p.pr in BENTO_PRESETS ? p.pr : defaultPreset;
      spec = {
        preset: validPr,
        imageUrl: p.im || "",
        videoUrl: p.vd || "",
        ctaLabel: p.cta || (isHe ? BENTO_PRESETS[validPr].defaultCtaHe : BENTO_PRESETS[validPr].defaultCtaEn),
        ownerId: p.ow || undefined,
        sourceModule: p.src || "external",
        frames: Array.isArray(p.fr) ? p.fr.map((x: { i?: string; c?: string; d?: number; fx?: string; v?: string }) => ({
          imageUrl: x.i || "", caption: x.c || "", durationSec: Number(x.d) || 4, fxId: (x.fx || "") as BentoSoundFx | "", voiceDataUrl: x.v || "",
        })) : [],
        feedbackNotes: Array.isArray(p.fb) ? p.fb : [],
      };
    } catch { /* fallback */ }
  }

  const boost = Number(row.boost_credits || 0);
  return {
    id: row.id,
    author_name: row.author_name || "Builder",
    project_title: row.project_title,
    live_url: row.live_url,
    cleanSummary,
    post_type: row.post_type || "build_proof",
    price_badge: row.price_badge || null,
    boost_credits: boost,
    created_at: row.created_at || new Date().toISOString(),
    isFeatured: boost >= 15,
    spec,
  };
}

export function buildViralShareKit(post: DecodedBentoPost, feedUrl: string, isHe: boolean) {
  const pitch = isHe
    ? `🚀 *${post.project_title}*\n${post.cleanSummary}\n\n✨ לצפייה, אימות ושכפול התבנית בקהילת ProofCraft:\n${feedUrl}`
    : `🚀 *${post.project_title}*\n${post.cleanSummary}\n\n✨ View & clone this template on ProofCraft:\n${feedUrl}`;
  return {
    whatsappUrl: `https://whatsapp.com{encodeURIComponent(pitch)}`,
    telegramUrl: `https://t.me{encodeURIComponent(feedUrl)}&text=${encodeURIComponent(post.project_title)}`,
    facebookUrl: `https://facebook.com{encodeURIComponent(feedUrl)}`,
    linkedinUrl: `https://linkedin.com{encodeURIComponent(feedUrl)}`,
    copyText: pitch,
  };
}