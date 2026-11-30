export type SlideTemplateId = "flash_deal" | "tech_showcase" | "value_story" | "storefront_spotlight";
export type AudioBedId = "none" | "cyber_pulse" | "luxury_ambient" | "deal_energy";
export type ProductionModeId = "subtitles_only" | "multi_image_motion" | "video_overlay";
export type MotionEffectId = "zoom_in" | "slide_pan" | "crossfade" | "none";
export type MarketingAssetKind = "affiliate_link" | "digital_asset" | "pro_service" | "ai_system";

export interface SlideFrame {
  imageUrl: string;
  caption: string;
  audioUrl?: string;
  fxId?: string;
  sticker?: string;
}

export interface SlideInfoChapters {
  offerFocus: string;
  benefitsFocus: string;
  howItWorksFocus: string;
}

export interface SlideProductionSpec {
  template: SlideTemplateId;
  mode: ProductionModeId;
  motion: MotionEffectId;
  videoUrl: string;
  frames: SlideFrame[];
  audioBed: AudioBedId;
  voiceScript: string;
  voiceRate: number;
  ctaLabel: string;
  fitMode?: "smart_contain" | "cover";
  stickerText?: string;
  slideDurationSec?: number;
  ownerId?: string;
  lastCheckedAt?: string;
  isProtected?: boolean;
  chapters: SlideInfoChapters;
}

export interface DecodedFeedSlide {
  id: string;
  author_name: string;
  track_level: number;
  project_title: string;
  live_url: string;
  cleanSummary: string;
  post_type: string;
  lang_code?: string;
  price_badge?: string;
  boost_credits: number;
  created_at: string;
  isGold: boolean;
  isArchived: boolean;
  daysUntilArchive: number;
  spec: SlideProductionSpec;
}

export const SLIDE_TEMPLATES: Record<SlideTemplateId, { nameHe: string; nameEn: string; accent: string; bgGradient: string; defaultCtaHe: string; defaultCtaEn: string }> = {
  flash_deal: {
    nameHe: "השקת דיל חם (זהב)",
    nameEn: "Flash Deal Launch",
    accent: "#fbbf24",
    bgGradient: "radial-gradient(circle at 20% 20%, rgba(251,191,36,0.24), rgba(10,11,14,0.97) 72%)",
    defaultCtaHe: "תפוס את הדיל המאומת",
    defaultCtaEn: "Claim Verified Deal",
  },
  tech_showcase: {
    nameHe: "הדגמת מוצר AI (טורקיז)",
    nameEn: "AI Tech Showcase",
    accent: "#38bdf8",
    bgGradient: "radial-gradient(circle at 80% 20%, rgba(56,189,248,0.24), rgba(10,11,14,0.97) 72%)",
    defaultCtaHe: "פתח מערכת חיה",
    defaultCtaEn: "Launch Live System",
  },
  value_story: {
    nameHe: "סיפור ערך וכתוביות (ירוק)",
    nameEn: "Value Story & Captions",
    accent: "#34d399",
    bgGradient: "radial-gradient(circle at 50% 10%, rgba(52,211,153,0.22), rgba(10,11,14,0.97) 72%)",
    defaultCtaHe: "גלה את השיטה המלאה",
    defaultCtaEn: "Explore Full Method",
  },
  storefront_spotlight: {
    nameHe: "חלון ראווה לנכס / שירות מקצועי",
    nameEn: "Storefront & Service Spotlight",
    accent: "#a5b4fc",
    bgGradient: "radial-gradient(circle at 30% 80%, rgba(129,140,248,0.24), rgba(10,11,14,0.97) 72%)",
    defaultCtaHe: "בקר בחנות הנכסים",
    defaultCtaEn: "Visit Asset Storefront",
  },
};

export function buildOgSlideImage(title: string, badge: string): string {
  return `/api/og?title=${encodeURIComponent(title || "ProofCraft Showcase")}&badge=${encodeURIComponent(badge || "VERIFIED")}`;
}
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export function encodeSlideSummary(cleanSummary: string, spec: SlideProductionSpec): string {
  const safeClean = (cleanSummary || "").trim().slice(0, 220);
  const safeFrames = spec.frames.slice(0, 6).map((x) => ({
    i: x.imageUrl.startsWith("data:image/") && x.imageUrl.length > 48000 ? "" : x.imageUrl.trim(),
    c: x.caption.trim().slice(0, 90),
    au: x.audioUrl && x.audioUrl.length <= 360000 ? x.audioUrl : "",
    fx: x.fxId || "",
    sk: (x.sticker || "").slice(0, 28),
  }));
  const compact = JSON.stringify({
    t: spec.template,
    m: spec.mode,
    mo: spec.motion,
    vu: (spec.videoUrl || "").trim().slice(0, 180),
    f: safeFrames,
    a: spec.audioBed,
    v: spec.voiceScript.trim().slice(0, 220),
    r: spec.voiceRate || 1,
    cta: spec.ctaLabel.trim().slice(0, 36),
    fm: spec.fitMode || "smart_contain",
    st: (spec.stickerText || "").trim().slice(0, 32),
    dur: spec.slideDurationSec || 4,
    o: spec.ownerId || "",
    lc: spec.lastCheckedAt || new Date().toISOString(),
    pr: Boolean(spec.isProtected),
    ch: {
      of: (spec.chapters?.offerFocus || "").trim().slice(0, 150),
      be: (spec.chapters?.benefitsFocus || "").trim().slice(0, 150),
      hw: (spec.chapters?.howItWorksFocus || "").trim().slice(0, 150),
    },
  });
  return `${safeClean}\n[PC_SLIDE_V1]${compact}[/PC_SLIDE_V1]`;
}

export function decodeFeedPostToSlide(row: {
  id: string; author_name: string; track_level?: number; project_title: string; live_url: string;
  summary: string; post_type?: string; lang_code?: string; price_badge?: string; boost_credits?: number; created_at: string;
}, isHe: boolean): DecodedFeedSlide {
  const raw = row.summary || "";
  const match = raw.match(/\[PC_SLIDE_V1\]([\s\S]*?)\[\/PC_SLIDE_V1\]/);
  const cleanSummary = raw.replace(/\[PC_SLIDE_V1\][\s\S]*?\[\/PC_SLIDE_V1\]/, "").trim();
  const defaultTemplate: SlideTemplateId = row.post_type === "verified_deal" ? "flash_deal" : row.post_type === "deal_bundle" ? "storefront_spotlight" : "tech_showcase";
  const tplMeta = SLIDE_TEMPLATES[defaultTemplate];
  const isSeed = row.id.startsWith("seed-");

  let spec: SlideProductionSpec = {
    template: defaultTemplate,
    mode: "multi_image_motion",
    motion: "zoom_in",
    videoUrl: "",
    frames: [
      { imageUrl: "", caption: cleanSummary.slice(0, 90) || row.project_title },
      { imageUrl: "", caption: isHe ? "לחץ על כפתור הפעולה למעבר מיידי ומאומת" : "Tap CTA button for instant verified access" },
    ],
    audioBed: "none",
    voiceScript: "",
    voiceRate: 1,
    ctaLabel: isHe ? tplMeta.defaultCtaHe : tplMeta.defaultCtaEn,
    ownerId: "",
    lastCheckedAt: row.created_at,
    isProtected: isSeed,
    chapters: {
      offerFocus: row.price_badge ? `${row.price_badge} — ${cleanSummary.slice(0, 100)}` : cleanSummary.slice(0, 130),
      benefitsFocus: cleanSummary || row.project_title,
      howItWorksFocus: isHe ? "קישור מאומת HTTPS · לחץ על הכפתור הראשי למעבר מיידי" : "HTTPS Verified Link · Click CTA button for instant access",
    },
  };

  if (match && match[1]) {
    try {
      const p = JSON.parse(match[1]);
      const validTpl: SlideTemplateId = SLIDE_TEMPLATES[p.t as SlideTemplateId] ? p.t : defaultTemplate;
      const frames: SlideFrame[] = Array.isArray(p.f) && p.f.length > 0
        ? p.f.map((item: { i?: string; c?: string; au?: string; fx?: string; sk?: string }) => ({ imageUrl: item.i || "", caption: item.c || cleanSummary.slice(0, 90), audioUrl: item.au || "", fxId: item.fx || "", sticker: item.sk || "" }))
        : spec.frames;
      spec = {
        template: validTpl,
        mode: p.m || "multi_image_motion",
        motion: p.mo || "zoom_in",
        videoUrl: p.vu || "",
        frames,
        audioBed: p.a || "none",
        voiceScript: p.v || "",
        voiceRate: Number(p.r) || 1,
        ctaLabel: p.cta || (isHe ? SLIDE_TEMPLATES[validTpl].defaultCtaHe : SLIDE_TEMPLATES[validTpl].defaultCtaEn),
        fitMode: p.fm || "smart_contain",
        stickerText: p.st || "",
        slideDurationSec: Number(p.dur) || 4,
        ownerId: p.o || "",
        lastCheckedAt: p.lc || row.created_at,
        isProtected: Boolean(p.pr) || isSeed,
        chapters: {
          offerFocus: p.ch?.of || spec.chapters.offerFocus,
          benefitsFocus: p.ch?.be || spec.chapters.benefitsFocus,
          howItWorksFocus: p.ch?.hw || spec.chapters.howItWorksFocus,
        },
      };
    } catch {}
  }

  const checkedTime = new Date(spec.lastCheckedAt || row.created_at).getTime() || Date.now();
  const elapsed = Math.max(0, Date.now() - checkedTime);
  const isArchived = !spec.isProtected && elapsed > SEVEN_DAYS_MS;
  const daysUntilArchive = spec.isProtected ? 999 : Math.max(0, Math.ceil((SEVEN_DAYS_MS - elapsed) / (24 * 60 * 60 * 1000)));

  return {
    id: row.id, author_name: row.author_name, track_level: row.track_level || 1, project_title: row.project_title,
    live_url: row.live_url, cleanSummary, post_type: row.post_type || "build_proof", lang_code: row.lang_code,
    price_badge: row.price_badge, boost_credits: row.boost_credits || 0, created_at: row.created_at,
    isGold: (row.boost_credits || 0) >= 15, isArchived, daysUntilArchive, spec,
  };
}
export interface GeneratedMarketingKit {
  headlines: string[];
  summary: string;
  ctaLabel: string;
  fitMode?: "smart_contain" | "cover";
  stickerText?: string;
  slideDurationSec?: number;
  voiceScript: string;
  offerFocus: string;
  benefitsFocus: string;
  howItWorksFocus: string;
  whatsappPost: string;
  facebookPost: string;
  telegramPost: string;
}

export function generateSmartMarketingKit(params: {
  kind: MarketingAssetKind;
  name: string;
  benefit: string;
  audience: string;
  price: string;
  url: string;
  isHe: boolean;
}): GeneratedMarketingKit {
  const name = params.name.trim() || (params.isHe ? "הפתרון החדש" : "Smart Solution");
  const benefit = params.benefit.trim() || (params.isHe ? "חוסך זמן יקר ומייצר תוצאות מיידיות" : "Saves time and delivers fast results");
  const audience = params.audience.trim() || (params.isHe ? "כל מי שרוצה להתקדם בלי ניסיון קודם" : "anyone looking for fast results");
  const price = params.price.trim() || (params.isHe ? "הטבה מיוחדת" : "Special Offer");
  const url = params.url.trim() || "https://tanami360.com";

  if (!params.isHe) {
    const headlines = [
      `${name}: ${benefit}`,
      `Built for ${audience} — ${price}`,
      `Stop wasting time: Get ${name} today`,
    ];
    const summary = `Designed specifically for ${audience}. ${name} helps you achieve ${benefit} in minutes without technical complexity.`;
    return {
      headlines,
      summary,
      ctaLabel: params.kind === "pro_service" ? "Book Consultation" : "Get Instant Access",
      voiceScript: `Meet ${name}. Designed for ${audience} who want ${benefit}. Tap now to claim ${price}.`,
      offerFocus: `${price} — Direct verified access to ${name}`,
      benefitsFocus: `${benefit} · Built for ${audience} · Step-by-step guidance`,
      howItWorksFocus: `Click the main button to open ${name} immediately with full safety verification.`,
      whatsappPost: `🔥 *${headlines[0]}*\n\n${summary}\n💎 Offer: ${price}\n👉 Open here: ${url}`,
      facebookPost: `🚀 ${headlines[1]}\n\n${summary}\n\n✅ Why it works: ${benefit}\n🔗 Access directly: ${url}`,
      telegramPost: `⚡ **${name}** (${price})\n${summary}\n\n🔗 ${url}`,
    };
  }

  const headlines = params.kind === "pro_service"
    ? [
        `${name} — ליווי מקצועי שמביא תוצאות (${price})`,
        `מיועד עבור ${audience}: ${benefit}`,
        `הפסיקו לנחש — ${name} עם תוצאות מוכחות`,
      ]
    : params.kind === "affiliate_link"
    ? [
        `דיל מאומת: ${name} — ${benefit} (${price})`,
        `הבחירה החכמה עבור ${audience} — עכשיו ב-${price}`,
        `הזדמנות חמה: ${name} במחיר השקה מיוחד`,
      ]
    : [
        `חדש! ${name} — ${benefit}`,
        `נבנה במיוחד עבור ${audience} (${price})`,
        `איך להשיג ${benefit} בלי ניסיון מוקדם בעזרת ${name}`,
      ];

  const summary = `נבנה במיוחד עבור ${audience}: ${name} מאפשר לך להשיג ${benefit} בצורה פשוטה, מהירה ומאומתת.`;
  const ctaLabel =
    params.kind === "pro_service" ? "תיאום שיחה / קבלת שירות" :
    params.kind === "affiliate_link" ? "תפוס את הדיל המאומת" :
    "הפעל גישה מיידית";

  const voiceScript = `הכירו את ${name}. פתרון חכם עבור ${audience} שרוצים ${benefit}. לחצו עכשיו וקבלו ${price}.`;
  const offerFocus = `${price} — גישה ישירה ומאומתת אל ${name}`;
  const benefitsFocus = `${benefit} · מותאם עבור ${audience} · ללא צורך בידע טכני`;
  const howItWorksFocus = `לוחצים על הכפתור הראשי במקרן ועוברים ישירות אל ${name} בצורה מאובטחת.`;

  return {
    headlines,
    summary,
    ctaLabel,
    voiceScript,
    offerFocus,
    benefitsFocus,
    howItWorksFocus,
    whatsappPost: `🔥 *${headlines[0]}*\n\n${summary}\n💎 הטבה: ${price}\n👉 לכניסה מיידית: ${url}`,
    facebookPost: `🚀 ${headlines[1]}\n\n${summary}\n\n✅ היתרון המרכזי: ${benefit}\n🔗 גישה ישירה כאן: ${url}`,
    telegramPost: `⚡ **${name}** (${price})\n${summary}\n\n🔗 ${url}`,
  };
}

export function playSyntheticAudioBed(bed: AudioBedId): () => void {
  if (typeof window === "undefined" || bed === "none") return () => {};
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return () => {};
  const ctx = new AudioCtx();
  const master = ctx.createGain();
  master.gain.value = 0.045;
  master.connect(ctx.destination);
  const notes = bed === "cyber_pulse" ? [220, 277.18, 329.63, 440] : bed === "luxury_ambient" ? [196, 246.94, 293.66, 392] : [261.63, 329.63, 392, 523.25];
  let step = 0;
  const interval = window.setInterval(() => {
    if (ctx.state === "closed") return;
    const osc = ctx.createOscillator();
    const noteGain = ctx.createGain();
    osc.type = bed === "luxury_ambient" ? "sine" : "triangle";
    osc.frequency.value = notes[step % notes.length];
    noteGain.gain.setValueAtTime(0.001, ctx.currentTime);
    noteGain.gain.exponentialRampToValueAtTime(0.35, ctx.currentTime + 0.08);
    noteGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.75);
    osc.connect(noteGain); noteGain.connect(master); osc.start(); osc.stop(ctx.currentTime + 0.8);
    step++;
  }, 850);
  return () => { window.clearInterval(interval); if (ctx.state !== "closed") ctx.close().catch(() => {}); };
}

export function speakSlideVoiceover(text: string, isHe: boolean, rate = 1, onEnded?: () => void): void {
  if (typeof window === "undefined" || !("speechSynthesis" in window) || !text.trim()) {
    if (onEnded) window.setTimeout(onEnded, 1200);
    return;
  }
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text.trim());
  utter.lang = isHe ? "he-IL" : "en-US";
  utter.rate = Math.min(1.4, Math.max(0.75, rate));
  utter.onend = () => { if (onEnded) onEnded(); };
  utter.onerror = () => { if (onEnded) onEnded(); };
  window.speechSynthesis.speak(utter);
}

export function stopSlideVoiceover(): void {
  if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
}
export function buildVisualBackdropSvg(variant: "cyber" | "gold" | "emerald" | "indigo"): string {
  const palette =
    variant === "gold" ? { c1: "#fbbf24", c2: "#f59e0b", bg: "#0c0a06" } :
    variant === "emerald" ? { c1: "#34d399", c2: "#059669", bg: "#050d0a" } :
    variant === "indigo" ? { c1: "#818cf8", c2: "#4f46e5", bg: "#070812" } :
    { c1: "#38bdf8", c2: "#0284c7", bg: "#050b12" };
  const svg = `<svg xmlns="http://w3.org" width="960" height="540" viewBox="0 0 960 540"><defs><radialGradient id="g1" cx="25%" cy="25%" r="70%"><stop offset="0%" stop-color="${palette.c1}" stop-opacity="0.35"/><stop offset="100%" stop-color="${palette.bg}" stop-opacity="1"/></radialGradient><linearGradient id="g2" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${palette.c2}" stop-opacity="0.22"/><stop offset="100%" stop-color="${palette.c1}" stop-opacity="0.05"/></linearGradient></defs><rect width="960" height="540" fill="${palette.bg}"/><rect width="960" height="540" fill="url(#g1)"/><circle cx="760" cy="140" r="190" fill="url(#g2)"/><circle cx="180" cy="430" r="230" fill="url(#g2)"/><path d="M0 420 Q 320 330 640 430 T 960 390 L 960 540 L 0 540 Z" fill="${palette.c1}" fill-opacity="0.08"/></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
export function resolveVideoEmbedSpec(rawUrl?: string): { kind: "youtube" | "mp4" | "none"; embedUrl: string } {
  const clean = (rawUrl || "").trim();
  if (!clean) return { kind: "none", embedUrl: "" };
  const ytMatch = clean.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{6,15})/);
  if (ytMatch && ytMatch.at(1)) {
    const id = ytMatch.at(1);
    return { kind: "youtube", embedUrl: `https://youtube-nocookie.com{id}?autoplay=1&mute=1&loop=1&playlist=${id}&rel=0` };
  }
  if (clean.startsWith("https://")) {
    return { kind: "mp4", embedUrl: clean };
  }
  return { kind: "none", embedUrl: "" };
}

export function speakAllFramesSequentially(
  frames: SlideFrame[],
  fallbackText: string,
  isHe: boolean,
  rate = 1,
  onFrameChange?: (idx: number) => void,
  onAllFinished?: () => void
): () => void {
  if (typeof window === "undefined") {
    if (onAllFinished) onAllFinished();
    return () => {};
  }
  let cancelled = false;
  let activeAudio: HTMLAudioElement | null = null;
  const list = frames.length > 0 ? frames : [{ imageUrl: "", caption: fallbackText }];

  const playStep = (idx: number) => {
    if (cancelled || idx >= list.length) {
      if (!cancelled && onAllFinished) onAllFinished();
      return;
    }
    if (onFrameChange) onFrameChange(idx);
    const item = list.at(idx);
    if (!item) { playStep(idx + 1); return; }

    if (item.audioUrl) {
      activeAudio = new Audio(item.audioUrl);
      activeAudio.onended = () => playStep(idx + 1);
      activeAudio.onerror = () => playStep(idx + 1);
      activeAudio.play().catch(() => playStep(idx + 1));
      return;
    }

    const line = (item.caption || fallbackText || "").trim();
    if (!line || !("speechSynthesis" in window)) {
      window.setTimeout(() => playStep(idx + 1), 1600);
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(line);
    utter.lang = isHe ? "he-IL" : "en-US";
    utter.rate = Math.min(1.4, Math.max(0.75, rate));
    utter.onend = () => playStep(idx + 1);
    utter.onerror = () => playStep(idx + 1);
    window.speechSynthesis.speak(utter);
  };

  playStep(0);

  return () => {
    cancelled = true;
    if (activeAudio) { activeAudio.pause(); activeAudio = null; }
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  };
}