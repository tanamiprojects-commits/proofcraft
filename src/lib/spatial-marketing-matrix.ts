export type MarketingStrategyId = "fomo" | "pas" | "authority" | "aida";
export type StageViewportId = "mobile" | "feed" | "desktop";
export type StudioModuleId = "asset" | "copy" | "blueprints" | "media" | "remarketing";
export type SoundFxId = "whoosh" | "pop" | "bass_drop" | "chime" | "success_fanfare";

export interface SpatialCampaignState {
  assetKind: "affiliate" | "digital" | "service" | "ai_app";
  productName: string;
  coreBenefit: string;
  painPoint: string;
  priceBadge: string;
  destinationUrl: string;
  strategy: MarketingStrategyId;
  hookText: string;
  valueText: string;
  proofText: string;
  ctaText: string;
  accentColor: string;
  showCountdown: boolean;
  scarcityUnits: number;
  soundProfile: "energetic" | "luxury" | "silent"; videoClipUrl?: string; selectedFx?: SoundFxId;
  fitMode?: "smart_contain" | "cover";
  stickerText?: string;
  slideDurationSec?: number;
  frames: { caption: string; imageUrl: string; audioUrl?: string; fxId?: string; sticker?: string }[];
}

export const STRATEGY_META: Record<MarketingStrategyId, { labelHe: string; labelEn: string; compassHe: string }> = {
  fomo: {
    labelHe: "דחיפות ומחסור (FOMO)",
    labelEn: "Urgency & FOMO",
    compassHe: "מצפן ביצוע: שימוש בדחיפות ומלאי מוגבל מעלה לחיצות מיידיות ב-34% אצל גולשים מתלבטים.",
  },
  pas: {
    labelHe: "פתרון כאב מיידי (PAS)",
    labelEn: "Problem-Agitate-Solve",
    compassHe: "מצפן ביצוע: פתיחה בבעיה מוכרת יוצרת הזדהות מיידית ומובילה לפתרון שלך.",
  },
  authority: {
    labelHe: "סמכות ויוקרה (Authority)",
    labelEn: "Authority & Trust",
    compassHe: "מצפן ביצוע: הדגשת אימות ומקצועיות בונה אמון גבוה בשירותים ומוצרי פרימיום.",
  },
  aida: {
    labelHe: "ערך ישיר ותועלת (AIDA)",
    labelEn: "Direct Value (AIDA)",
    compassHe: "מצפן ביצוע: הצגת התועלת המרכזית תוך 3 שניות עוצרת גלילה בנייד.",
  },
};

const COPY_BANK: Record<MarketingStrategyId, { hooks: string[]; values: string[]; proofs: string[]; ctas: string[] }> = {
  fomo: {
    hooks: [
      "הזדמנות אחרונה: {P} במחיר שלא יחזור ({B})",
      "עצור הכל — הגישה המיוחדת אל {P} נסגרת בקרוב",
      "רק היום: קבלו את {P} ותיהנו מ-{V}",
    ],
    values: [
      "במקום להמשיך לבזבז זמן על {PAIN}, קבלו {V} תוך דקות ספורות.",
      "הדרך המהירה ביותר להשיג {V} בלי לנחש ובלי ניסיון קודם.",
      "חוסך שעות של עבודה ומבטל לחלוטין את {PAIN}.",
    ],
    proofs: [
      "מאומת ובדוק · נותרו מקומות אחרונים בהטבת ההשקה ({B})",
      "דירוג קהילה 4.9/5 · גישה מיידית ומאובטחת",
      "מאות משתמשים כבר שדרגו היום — אל תישארו מאחור",
    ],
    ctas: ["תפוס את ההטבה עכשיו", "שריין גישה מיידית", "הפעל את הדיל לפני שיסתיים"],
  },
  pas: {
    hooks: [
      "נמאס לך להתמודד לבד עם {PAIN}?",
      "למה רוב האנשים נתקעים בגלל {PAIN} — ואיך {P} פותר את זה",
      "הסוף לתסכול של {PAIN}: הכירו את {P}",
    ],
    values: [
      "{P} נבנה במיוחד כדי להעניק לך {V} צעד-אחר-צעד.",
      "מערכת חכמה שהופכת את {PAIN} לתהליך פשוט שמייצר {V}.",
      "בלי ידע טכני ובלי סיבוכים — פשוט {V} מהרגע הראשון.",
    ],
    proofs: [
      "מוכח בשטח · פתרון מלא ומאומת ({B})",
      "הדרכה מובנית כלולה · תוצאות מדידות מהיום הראשון",
      "נבדק ואושר על ידי קהילת היוצרים",
    ],
    ctas: ["פתור את הבעיה עכשיו", "נסה את {P} בחינם", "התחל צעד-אחר-צעד"],
  },
  authority: {
    hooks: [
      "הסטנדרט המקצועי החדש: {P}",
      "כך מקצוענים משיגים {V} בעזרת {P}",
      "מערכת מאומתת: {P} ({B})",
    ],
    values: [
      "ארכיטקטורה מדויקת המעניקה לך {V} ללא תלות ב-{PAIN}.",
      "כל הכלים, התבניות והנתונים במקום אחד כדי להבטיח {V}.",
      "שליטה מלאה, אבטחה גבוהה ותוצאות עקביות של {V}.",
    ],
    proofs: [
      "אימות HTTPS מלא · בקרת איכות קפדנית ({B})",
      "נבנה בסטנדרט SaaS מתקדם · זמינות 24/7",
      "בחירת העורכים של ProofCraft & Tanami360",
    ],
    ctas: ["פתח סביבת עבודה", "גישה למערכת המאומתת", "צפה בהוכחת הביצוע"],
  },
  aida: {
    hooks: [
      "חדש! {P} — הדרך החכמה אל {V}",
      "איך להשיג {V} בפחות מ-3 דקות עם {P}",
      "גלו את {P}: פתרון שלם עבור {V}",
    ],
    values: [
      "במקום להתעכב בגלל {PAIN}, הפעילו עכשיו את {P} ותקבלו {V}.",
      "תבניות מוכנות, ליווי מלא ותוצאות מיידיות של {V}.",
      "מתאים גם למתחילים ללא שום ניסיון מוקדם.",
    ],
    proofs: [
      "זמין עכשיו בהטבה מיוחדת: {B}",
      "ללא התחייבות · הפעלה בלחיצת כפתור",
      "כולל מדריך מלא ודוגמאות חיות",
    ],
    ctas: ["התחל עכשיו", "קבל גישה מיידית", "גלה איך זה עובד"],
  },
};
function interpolateBlock(tpl: string, state: SpatialCampaignState): string {
  return tpl
    .replace(/\{P\}/g, state.productName.trim() || "המערכת החכמה")
    .replace(/\{V\}/g, state.coreBenefit.trim() || "חיסכון בזמן ותוצאות מיידיות")
    .replace(/\{PAIN\}/g, state.painPoint.trim() || "בזבוז זמן וניסוי וטעייה")
    .replace(/\{B\}/g, state.priceBadge.trim() || "גישה מיוחדת");
}

export function remixCampaignAngle(state: SpatialCampaignState, strategyOverride?: MarketingStrategyId, seedOffset = 0): SpatialCampaignState {
  const strat = strategyOverride || state.strategy;
  const bank = COPY_BANK[strat];
  const idx = (Math.floor(Date.now() / 100) + seedOffset) % 3;
  const hookText = interpolateBlock(bank.hooks[idx % bank.hooks.length], state);
  const valueText = interpolateBlock(bank.values[(idx + 1) % bank.values.length], state);
  const proofText = interpolateBlock(bank.proofs[(idx + 2) % bank.proofs.length], state);
  const ctaText = interpolateBlock(bank.ctas[idx % bank.ctas.length], state);
  return {
    ...state,
    strategy: strat,
    hookText,
    valueText,
    proofText,
    ctaText,
    frames: state.frames.length > 0
      ? state.frames.map((f, i) => (i === 0 ? { ...f, caption: hookText } : i === 1 ? { ...f, caption: valueText } : f))
      : [{ caption: hookText, imageUrl: "" }, { caption: valueText, imageUrl: "" }],
  };
}

export function buildRemarketingSuite(state: SpatialCampaignState) {
  const link = state.destinationUrl.trim() || "https://tanami360.com";
  return {
    whatsappInitial: `🔥 *${state.hookText}*\n\n${state.valueText}\n✅ ${state.proofText}\n👉 ${state.ctaText}: ${link}`,
    whatsappFollowUp: `👋 ראית את *${state.productName || "ההצעה"}* מוקדם יותר? נשארו עוד ${state.scarcityUnits} מקומות בהטבת ${state.priceBadge || "ההשקה"}.\nלכניסה ישירה לפני שנסגר: ${link}`,
    socialPost: `🚀 ${state.hookText}\n\n${state.valueText}\n\n💎 ${state.proofText}\n🔗 ${link}`,
    embedSnippet: `<a href="${link}" target="_blank" rel="noopener">${state.hookText} — ${state.ctaText}</a>`,
  };
}

export function triggerStudioSoundFx(fx: SoundFxId): void {
  if (typeof window === "undefined") return;
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;
  const ctx = new AudioCtx();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);
  const now = ctx.currentTime;

  if (fx === "pop") {
    osc.type = "sine";
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(980, now + 0.08);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.start(now);
    osc.stop(now + 0.1);
  } else if (fx === "bass_drop") {
    osc.type = "triangle";
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.28);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc.start(now);
    osc.stop(now + 0.32);
  } else if (fx === "chime") {
    osc.type = "sine";
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.setValueAtTime(1174.66, now + 0.09);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    osc.start(now);
    osc.stop(now + 0.36);
  } else if (fx === "success_fanfare") {
    osc.type = "triangle";
    osc.frequency.setValueAtTime(523.25, now);
    osc.frequency.setValueAtTime(659.25, now + 0.1);
    osc.frequency.setValueAtTime(783.99, now + 0.2);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    osc.start(now);
    osc.stop(now + 0.46);
  } else {
    osc.type = "sine";
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.16);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.start(now);
    osc.stop(now + 0.2);
  }
  window.setTimeout(() => { if (ctx.state !== "closed") ctx.close().catch(() => {}); }, 450);
}
export interface StudioBlueprintItem {
  id: string;
  badgeHe: string;
  titleHe: string;
  descHe: string;
  preset: Partial<SpatialCampaignState>;
}

export const STUDIO_BLUEPRINTS: StudioBlueprintItem[] = [
  {
    id: "all_in_one",
    badgeHe: "הדגמה מלאה · הכל כלול",
    titleHe: "1. תבנית-על: תמונות נעות + סאונד + כתוביות",
    descHe: "מדגימה את כל יכולות הסטודיו בשקופית אחת: רקעים מתחלפים, כתוביות חיות וסאונד.",
    preset: {
      assetKind: "ai_app",
      productName: "ProofCraft Studio OS",
      coreBenefit: "הפקת קמפיין שיווקי שלם תוך 60 שניות",
      painPoint: "בזבוז שעות על עיצוב וכתיבה",
      priceBadge: "ALL-IN-ONE · חינם",
      strategy: "aida",
      hookText: "הכירו את הדרך המהירה להפיק פרסום קולנועי שמביא לקוחות",
      valueText: "שילוב מלא של תמונות נעות, כתוביות חדות וסאונד שמעלה את אחוז הלחיצות.",
      proofText: "מאומת ובדוק · כולל תבניות מוכנות לכל מטרה",
      ctaText: "הפעל את המערכת עכשיו",
      accentColor: "#38bdf8",
      showCountdown: true,
      scarcityUnits: 5,
      soundProfile: "energetic",
    },
  },
  {
    id: "affiliate_fomo",
    badgeHe: "קישורי שותפים · המרות גבוהות",
    titleHe: "2. דיל חם / קישור שותפים (FOMO + טיימר)",
    descHe: "מותאם למוצרים, מבצעים וקישורי שותפים עם דחיפות מיידית.",
    preset: {
      assetKind: "affiliate",
      productName: "חבילת ההטבות המלאה",
      coreBenefit: "חיסכון של 50% במחיר השקה בלעדי",
      painPoint: "תשלום מחיר מלא ללא צורך",
      priceBadge: "50% הנחה · לזמן מוגבל",
      strategy: "fomo",
      hookText: "הזדמנות אחרונה: חבילת ההטבות המלאה ב-50% הנחה בלבד!",
      valueText: "קישור מאומת שנבדק בקפידה — תפסו את ההטבה לפני שהמלאי נגמר.",
      proofText: "דירוג קהילה 4.9/5 · גישה ישירה ומאובטחת",
      ctaText: "תפוס את הדיל עכשיו",
      accentColor: "#fbbf24",
      showCountdown: true,
      scarcityUnits: 3,
      soundProfile: "energetic",
    },
  },
  {
    id: "pro_service",
    badgeHe: "שירות מקצועי / ייעוץ",
    titleHe: "3. שירות מקצועי וליווי עסקי (סמכות ויוקרה)",
    descHe: "עיצוב רגוע ויוקרתי שמייצר אמון ופניות איכותיות מלקוחות.",
    preset: {
      assetKind: "service",
      productName: "ליווי אישי לבניית נכסים דיגיטליים",
      coreBenefit: "תוצאות מדידות תוך 14 יום צעד-אחר-צעד",
      painPoint: "חוסר ידע טכני וחשש להתחיל לבד",
      priceBadge: "פגישת אפיון מתנה",
      strategy: "authority",
      hookText: "ליווי אישי לבניית נכסים דיגיטליים — מהרעיון לתוצאה",
      valueText: "מערכת מוכחת שמלווה אותך שלב-אחר-שלב עד להשקה מלאה.",
      proofText: "נבנה בסטנדרט מקצועי · ליווי צמוד למתחילים",
      ctaText: "שריין שיחת היכרות",
      accentColor: "#8b5cf6",
      showCountdown: false,
      scarcityUnits: 4,
      soundProfile: "luxury",
    },
  },
  {
    id: "silent_mobile",
    badgeHe: "מותאם לנייד · ללא סאונד",
    titleHe: "4. מצגת תמונות וכתוביות בלבד (Silent Story)",
    descHe: "מושלם לגולשים בסמארטפון שקוראים כתוביות ללא הפעלת קול.",
    preset: {
      assetKind: "digital",
      productName: "המדריך המעשי להכנסה מקישורים",
      coreBenefit: "התחלה מהירה ב-₪0 עם תבניות מוכנות",
      painPoint: "מידע מפוזר ומבלבל ברשת",
      priceBadge: "100% חינם",
      strategy: "pas",
      hookText: "נמאס לך ללכת לאיבוד? הנה המדריך המעשי להכנסה מקישורים",
      valueText: "כל השלבים מסודרים במקום אחד — פשוט להעתיק, להתאים ולהפעיל.",
      proofText: "קריא וברור בנייד · גישה מיידית בלחיצה",
      ctaText: "קבל גישה למדריך",
      accentColor: "#10b981",
      showCountdown: false,
      scarcityUnits: 10,
      soundProfile: "silent",
    },
  },
];