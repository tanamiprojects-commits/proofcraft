"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  Sparkles, Volume2, Plus, Trash2, Link2, Upload, Wand2, Copy, Check,
  ArrowUp, ArrowDown, Play, Pause, Rocket, X, RefreshCw, ArrowLeft, ArrowRight, HelpCircle
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useStudioLang } from "@/lib/i18n-engine";
import { sanitizePlainText } from "@/lib/security-utils";
import {
  DecodedFeedSlide, buildOgSlideImage, buildVisualBackdropSvg, encodeSlideSummary,
  playSyntheticAudioBed, resolveVideoEmbedSpec, speakAllFramesSequentially, speakSlideVoiceover, stopSlideVoiceover
} from "@/lib/slide-studio-engine";
import {
  MarketingStrategyId, STRATEGY_META, STUDIO_BLUEPRINTS, StudioBlueprintItem, SpatialCampaignState,
  SoundFxId, buildRemarketingSuite, remixCampaignAngle, triggerStudioSoundFx
} from "@/lib/spatial-marketing-matrix";

interface UserAffLinkOption { id: string; slug: string; product_title: string; price_display: string; product_summary: string; }

const INITIAL_CAMPAIGN: SpatialCampaignState = {
  assetKind: "affiliate",
  productName: "המוצר / השירות שלי",
  coreBenefit: "חיסכון בזמן ותוצאות מהירות בלי ניסיון קודם",
  painPoint: "עבודה ידנית מתישה וניסוי וטעייה",
  priceBadge: "הטבה מיוחדת",
  destinationUrl: "https://tanami360.com",
  strategy: "fomo",
  hookText: "הזדמנות חמה: המוצר / השירות שלי במחיר שלא יחזור",
  valueText: "קבלו פתרון מוכן וברור שמייצר תוצאות תוך דקות בלי ידע טכני.",
  proofText: "מאומת ובדוק · כולל הדרכה מלאה צעד-אחר-צעד",
  ctaText: "קבל גישה עכשיו",
  accentColor: "#10b981",
  showCountdown: true,
  scarcityUnits: 5,
  soundProfile: "energetic",
  videoClipUrl: "",
  selectedFx: "whoosh", fitMode: "smart_contain" as "smart_contain" | "cover", stickerText: "מאומת 100%", slideDurationSec: 4,
  frames: [
    { caption: "שקופית 1: ההבטחה המרכזית שלך ב-3 שניות", imageUrl: buildVisualBackdropSvg("cyber") },
    { caption: "שקופית 2: איך זה חוסך זמן וכסף מהיום הראשון", imageUrl: buildVisualBackdropSvg("gold") },
  ],
};

export default function SlideEditorModal({
  isOpen, onClose, userId, userName, editingSlide, isDuplicate, userSlideCount, onSaved, onNotify,
}: {
  isOpen: boolean; onClose: () => void; userId: string | null; userName: string;
  editingSlide: DecodedFeedSlide | null; isDuplicate?: boolean; userSlideCount: number;
  isHe?: boolean; onSaved: () => void; onNotify: (msg: string) => void;
}) {
  const { isHe, dir, toggleLang } = useStudioLang();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [st, setSt] = useState<SpatialCampaignState>(INITIAL_CAMPAIGN);
  const [previewIdx, setPreviewIdx] = useState(0);
  const [previewPlaying, setPreviewPlaying] = useState(true);
  const [previewSound, setPreviewSound] = useState(false); const previewAudioRef = React.useRef<HTMLAudioElement | null>(null);
  const [remixSeed, setRemixSeed] = useState(0);
  const [copiedKey, setCopiedKey] = useState("");
  const [myLinks, setMyLinks] = useState<UserAffLinkOption[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) { setPreviewSound(false); stopSlideVoiceover(); return; }
    setStep(editingSlide && !isDuplicate ? 2 : 1);
    setPreviewIdx(0);
    setPreviewPlaying(true);
    setPreviewSound(false);
    if (userId) {
      supabase.from("aff_links").select("id, slug, product_title, price_display, product_summary").eq("user_id", userId).limit(25).then(({ data }) => {
        if (data) setMyLinks(data as UserAffLinkOption[]);
      });
    }
    if (editingSlide) {
      setSt({
        ...INITIAL_CAMPAIGN,
        productName: editingSlide.project_title,
        coreBenefit: editingSlide.spec.chapters?.benefitsFocus || editingSlide.cleanSummary,
        priceBadge: editingSlide.price_badge || "VERIFIED",
        destinationUrl: editingSlide.live_url,
        hookText: editingSlide.project_title,
        valueText: editingSlide.cleanSummary,
        proofText: editingSlide.spec.chapters?.howItWorksFocus || INITIAL_CAMPAIGN.proofText,
        ctaText: editingSlide.spec.ctaLabel || "פתח גישה",
        videoClipUrl: editingSlide.spec.videoUrl || "",
        frames: editingSlide.spec.frames.length > 0 ? editingSlide.spec.frames : INITIAL_CAMPAIGN.frames,
      });
    } else {
      setSt(remixCampaignAngle(INITIAL_CAMPAIGN, "fomo", 1));
    }
  }, [isOpen, editingSlide, isDuplicate, userId]);

  useEffect(() => {
    if (!isOpen || !previewPlaying || st.frames.length <= 1) return;
    const t = window.setInterval(() => setPreviewIdx((p) => (p + 1) % st.frames.length), 3200);
    return () => window.clearInterval(t);
  }, [isOpen, previewPlaying, st.frames.length]);

  useEffect(() => {
    stopSlideVoiceover();
    if (previewAudioRef.current) { previewAudioRef.current.pause(); previewAudioRef.current = null; }
    if (!isOpen || !previewSound) return;
    const fxNow = st.frames[previewIdx % Math.max(1, st.frames.length)]?.fxId; if (fxNow) triggerStudioSoundFx(fxNow as SoundFxId);

    const finish = () => { setPreviewSound(false); stopSlideVoiceover(); };
    const curFrame = st.frames[previewIdx % Math.max(1, st.frames.length)];

    if (curFrame?.audioUrl) {
      const el = new Audio(curFrame.audioUrl);
      previewAudioRef.current = el;
      el.onended = finish;
      el.onerror = finish;
      el.play().catch(finish);
      return () => { el.pause(); };
    }

    const bed = st.soundProfile === "energetic" ? "deal_energy" : st.soundProfile === "luxury" ? "luxury_ambient" : "none";
    const stopBed = playSyntheticAudioBed(bed);
    const scriptToRead = curFrame?.caption || `${st.hookText}. ${st.valueText}`;
    speakSlideVoiceover(scriptToRead, isHe, 1, () => {
      stopBed();
      finish();
    });
    return () => { stopBed(); stopSlideVoiceover(); };
  }, [isOpen, previewSound, previewIdx, st.frames, st.soundProfile, st.hookText, st.valueText, isHe]);
  const handleApplyBlueprint = (bp: StudioBlueprintItem) => {
    setSt((prev) => ({
      ...prev,
      ...bp.preset,
      productName: bp.preset.productName || prev.productName,
      coreBenefit: bp.preset.coreBenefit || prev.coreBenefit,
      priceBadge: bp.preset.priceBadge || prev.priceBadge,
      hookText: bp.preset.hookText || prev.hookText,
      valueText: bp.preset.valueText || prev.valueText,
      proofText: bp.preset.proofText || prev.proofText,
      ctaText: bp.preset.ctaText || prev.ctaText,
      accentColor: bp.preset.accentColor || prev.accentColor,
      soundProfile: bp.preset.soundProfile || prev.soundProfile,
      frames: bp.preset.frames || prev.frames,
    }));
    triggerStudioSoundFx("whoosh");
    setStep(2);
    onNotify(isHe ? `התבנית "${bp.titleHe}" נטענה! עברנו לשלב 2 להתאמת הטקסטים.` : "Blueprint loaded!");
  };

  const handleRemix = (strat?: MarketingStrategyId) => {
    const nextSeed = remixSeed + 1;
    setRemixSeed(nextSeed);
    setSt((prev) => remixCampaignAngle(prev, strat || prev.strategy, nextSeed));
    triggerStudioSoundFx("pop");
  };

  const handleImportLink = (linkId: string) => {
    const found = myLinks.find((l) => l.id === linkId);
    if (!found) return;
    const fullUrl = `${window.location.origin}/go/${found.slug}`;
    const updated: SpatialCampaignState = {
      ...st,
      assetKind: "affiliate",
      productName: found.product_title,
      coreBenefit: found.product_summary || found.product_title,
      priceBadge: found.price_display || "DEAL",
      destinationUrl: fullUrl,
    };
    setSt(remixCampaignAngle(updated, "fomo", 2));
    triggerStudioSoundFx("chime");
    setStep(2);
    onNotify(isHe ? "הקישור יובא בהצלחה! עברנו לשלב 2 לעריכת המסר." : "Link imported!");
  };

  const handleUploadFrame = (idx: number, file?: File) => {
    if (!file) return;
    if (file.size > 12 * 1024 * 1024) {
      onNotify(isHe ? "הקובץ גדול מדי (מקסימום 12MB לפני דחיסה)." : "File too large.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const maxW = 720;
        const scale = img.width > maxW ? maxW / img.width : 1;
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const compressed = canvas.toDataURL("image/jpeg", 0.65);
          setSt((prev) => ({
            ...prev,
            frames: prev.frames.map((f, i) => (i === idx ? { ...f, imageUrl: compressed } : f)),
          }));
          triggerStudioSoundFx("pop");
        }
      };
      img.src = String(reader.result || "");
    };
    reader.readAsDataURL(file);
  };

  const handleUploadFrameAudio = (idx: number, file?: File) => {
    if (!file) return;
    const allowed = ["audio/mpeg", "audio/mp3", "audio/wav", "audio/ogg", "audio/webm"];
    if (!allowed.includes(file.type)) {
      onNotify(isHe ? "סוג קובץ לא מורשה — העלה MP3, WAV או OGG בלבד." : "Allowed: MP3, WAV, OGG only.");
      return;
    }
    if (file.size > 350 * 1024) {
      onNotify(isHe ? "קובץ השמע גדול מדי (מקסימום 350KB לפריים לשמירה על מהירות הדף)." : "Max audio size 350KB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      setSt((prev) => ({
        ...prev,
        frames: prev.frames.map((f, i) => (i === idx ? { ...f, audioUrl: dataUrl } : f)),
      }));
      triggerStudioSoundFx("chime");
      onNotify(isHe ? `קטע הקול הוצמד לשקופית ${idx + 1}!` : "Audio attached to frame!");
    };
    reader.readAsDataURL(file);
  };

  const moveFrame = (idx: number, dirMove: -1 | 1) => {
    const target = idx + dirMove;
    if (target < 0 || target >= st.frames.length) return;
    const copy = [...st.frames];
    const tmp = copy[idx];
    copy[idx] = copy[target];
    copy[target] = tmp;
    setSt({ ...st, frames: copy });
    triggerStudioSoundFx("pop");
  };

  const copyText = (key: string, val: string) => {
    navigator.clipboard.writeText(val);
    setCopiedKey(key);
    triggerStudioSoundFx("pop");
    setTimeout(() => setCopiedKey(""), 2000);
  };

  const handlePublish = async () => {
    if (!userId) { onNotify(isHe ? "יש להתחבר כדי לפרסם לפיד." : "Sign in to publish."); return; }
    const cleanTitle = sanitizePlainText(st.hookText).slice(0, 90);
    const cleanSummary = sanitizePlainText(st.valueText).slice(0, 220);
    const cleanUrl = st.destinationUrl.trim();
    if (!cleanTitle || !cleanUrl.startsWith("https://")) {
      onNotify(isHe ? "חזור לשלב 2 וודא שהכותרת מלאה והקישור מתחיל ב-https://" : "Check title & HTTPS URL.");
      return;
    }
    setSaving(true);
    const validFrames = st.frames
      .filter((f) => f.caption.trim() || f.imageUrl.trim())
      .map((f) => ({
        imageUrl: f.imageUrl.trim() || buildVisualBackdropSvg("cyber"),
        caption: sanitizePlainText(f.caption || cleanSummary).slice(0, 90),
        audioUrl: f.audioUrl || "", fxId: f.fxId || "", sticker: f.sticker || "",
      }));
    const encoded = encodeSlideSummary(cleanSummary, {
      template: st.accentColor === "#fbbf24" ? "flash_deal" : st.accentColor === "#8b5cf6" ? "storefront_spotlight" : "tech_showcase",
      mode: st.videoClipUrl?.trim() ? "video_overlay" : "multi_image_motion",
      motion: "zoom_in",
      videoUrl: (st.videoClipUrl || "").trim().slice(0, 180),
      frames: validFrames.length > 0 ? validFrames : [{ imageUrl: buildVisualBackdropSvg("cyber"), caption: cleanTitle }],
      audioBed: st.soundProfile === "energetic" ? "deal_energy" : st.soundProfile === "luxury" ? "luxury_ambient" : "none",
      voiceScript: sanitizePlainText(`${st.hookText}. ${st.valueText}`).slice(0, 220),
      voiceRate: 1,
      ctaLabel: sanitizePlainText(st.ctaText || "קבל גישה").slice(0, 36),
      fitMode: (st as SpatialCampaignState & { fitMode?: "smart_contain" | "cover" }).fitMode || "smart_contain",
      stickerText: sanitizePlainText((st as SpatialCampaignState & { stickerText?: string }).stickerText || "").slice(0, 32),
      slideDurationSec: Number((st as SpatialCampaignState & { slideDurationSec?: number }).slideDurationSec) || 4,
      ownerId: userId,
      lastCheckedAt: new Date().toISOString(),
      isProtected: editingSlide?.spec.isProtected || false,
      chapters: {
        offerFocus: sanitizePlainText(`${st.priceBadge} — ${st.hookText}`).slice(0, 150),
        benefitsFocus: cleanSummary.slice(0, 150),
        howItWorksFocus: sanitizePlainText(st.proofText).slice(0, 150),
      },
    });
    const postType = st.assetKind === "affiliate" ? "verified_deal" : st.assetKind === "ai_app" ? "build_proof" : "deal_bundle";
    const payload = {
      author_name: sanitizePlainText(userName || "Builder").slice(0, 40),
      track_level: 1, project_title: cleanTitle, live_url: cleanUrl, summary: encoded,
      post_type: postType, lang_code: isHe ? "he" : "en", price_badge: sanitizePlainText(st.priceBadge).slice(0, 28) || null,
    };
    const res = (editingSlide && !isDuplicate)
      ? await supabase.from("feed_posts").update(payload).eq("id", editingSlide.id)
      : await supabase.from("feed_posts").insert({ ...payload, boost_credits: userSlideCount === 0 ? 15 : 3 });
    setSaving(false);
    if (res.error) { onNotify(res.error.message); return; }
    triggerStudioSoundFx("success_fanfare");
    onNotify(isHe ? "הפרסום עלה בהצלחה למקרן הראשי בפיד!" : "Published to live feed!");
    onSaved();
    onClose();
  };
  if (!isOpen || typeof document === "undefined") return null;

  const remarketing = buildRemarketingSuite(st);
  const activeFrame = st.frames[previewIdx % Math.max(1, st.frames.length)] || { caption: st.hookText, imageUrl: buildVisualBackdropSvg("cyber") };
  const stepTitles = [
    { num: 1 as const, titleHe: "שלב 1: תבנית / מקור", titleEn: "Step 1: Template" },
    { num: 2 as const, titleHe: "שלב 2: מסר וקישור", titleEn: "Step 2: Message" },
    { num: 3 as const, titleHe: "שלב 3: וידאו, תמונות וסאונד", titleEn: "Step 3: Media & FX" },
    { num: 4 as const, titleHe: "שלב 4: תצוגה מקדימה ופרסום", titleEn: "Step 4: Preview & Launch" },
  ];

  return createPortal(
    <div dir={dir} role="dialog" aria-modal="true" style={{ position: "fixed", inset: 0, zIndex: 9999, background: "#090A0F", color: "#f8fafc", display: "flex", flexDirection: "column", overflow: "hidden" }}>
      <header style={{ height: 60, padding: "0 20px", background: "#101522", borderBottom: "1px solid rgba(255,255,255,0.08)", display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
        <button type="button" onClick={onClose} style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, padding: "6px 12px", color: "#cbd5e1", fontSize: 12.5, fontWeight: 800, display: "flex", alignItems: "center", gap: 6, cursor: "pointer" }}>
          <X size={15} /><span>{isHe ? "סגור סטודיו" : "Close Studio"}</span>
        </button>
        <div style={{ fontSize: 14.5, fontWeight: 900, color: "#fff" }}>{isHe ? "אולפן יצירת קמפיין שיווקי מודרך (4 צעדים פשוטים)" : "Guided 4-Step Marketing Studio"}</div>
        <button type="button" onClick={toggleLang} className="btn-ghost" style={{ height: 34, padding: "0 12px", fontSize: 12, fontWeight: 800 }}>{isHe ? "English" : "עברית"}</button>
      </header>

      <div style={{ padding: "10px 20px", background: "#0c101a", borderBottom: "1px solid rgba(255,255,255,0.07)", display: "flex", justifyContent: "center", gap: 8, flexWrap: "wrap", flexShrink: 0 }}>
        {stepTitles.map((s) => (
          <button key={s.num} type="button" onClick={() => { setStep(s.num); triggerStudioSoundFx("pop"); }} style={{ padding: "7px 14px", borderRadius: 99, border: step === s.num ? "1.5px solid #10b981" : "1px solid rgba(255,255,255,0.1)", background: step === s.num ? "rgba(16,185,129,0.18)" : "rgba(255,255,255,0.03)", color: step === s.num ? "#34d399" : "#94a3b8", fontSize: 12.5, fontWeight: 900, cursor: "pointer" }}>
            {isHe ? s.titleHe : s.titleEn}
          </button>
        ))}
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: "24px 20px" }}>
        <div style={{ maxWidth: 960, margin: "0 auto", display: "grid", gap: 18 }}>
          {step === 1 && (
            <div style={{ display: "grid", gap: 16 }}>
              <div style={{ padding: 16, borderRadius: 16, background: "rgba(56,189,248,0.08)", border: "1px solid rgba(56,189,248,0.3)", fontSize: 13.5, color: "#e2e8f0", lineHeight: 1.65 }}>
                <HelpCircle size={16} color="#38bdf8" style={{ display: "inline", marginInlineEnd: 6 }} />
                <strong>{isHe ? "איך הדף הזה עובד ולמה הוא משמש?" : "How this studio works:"}</strong>{" "}
                {isHe ? "כאן בונים תוך 2 דקות מודעה חיה לפיד (עם סרטון תמונות נעות, כתוביות וסאונד) שמביאה גולשים לקישור השותפים, לנכס הדיגיטלי או לשירות שלך. בחר תבנית מוכנה למטה או ייבא קישור שותפים קיים:" : "Build a live motion slide for your link or asset in 4 simple steps."}
              </div>

              {myLinks.length > 0 && (
                <div style={{ padding: 14, borderRadius: 14, background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.3)" }}>
                  <label style={{ display: "block", fontSize: 12.5, fontWeight: 900, color: "#34d399", marginBottom: 6 }}>
                    <Link2 size={14} style={{ display: "inline", marginInlineEnd: 5 }} />
                    {isHe ? "אפשרות א׳ (הכי מהירה): בחר קישור שותפים שכבר יצרת בדף השותפים:" : "Option A: Import your Affiliate Link:"}
                  </label>
                  <select className="field-input" defaultValue="" onChange={(e) => handleImportLink(e.target.value)} style={{ height: 40 }}>
                    <option value="" disabled>{isHe ? "בחר קישור שותפים למילוי אוטומטי..." : "Select affiliate link..."}</option>
                    {myLinks.map((l) => <option key={l.id} value={l.id}>{l.product_title} {l.price_display ? `(${l.price_display})` : ""}</option>)}
                  </select>
                </div>
              )}

              <div style={{ fontSize: 14, fontWeight: 900, color: "#fbbf24" }}>{isHe ? "אפשרות ב׳: בחר תבנית שיווק מקצועית מוכנה לעריכה (לחץ לטעינה):" : "Option B: Pick a Ready Marketing Blueprint:"}</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 12 }}>
                {STUDIO_BLUEPRINTS.map((bp) => (
                  <div key={bp.id} style={{ padding: 16, borderRadius: 16, background: "#111624", border: `1px solid ${bp.preset.accentColor || "#38bdf8"}55`, display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 10 }}>
                    <div>
                      <span style={{ fontSize: 10.5, fontWeight: 900, padding: "3px 9px", borderRadius: 99, background: `${bp.preset.accentColor || "#38bdf8"}22`, color: bp.preset.accentColor || "#38bdf8" }}>{bp.badgeHe}</span>
                      <h3 style={{ fontSize: 15, fontWeight: 900, color: "#fff", marginTop: 8, marginBottom: 6 }}>{bp.titleHe}</h3>
                      <p style={{ fontSize: 12.5, color: "#94a3b8", margin: 0, lineHeight: 1.55 }}>{bp.descHe}</p>
                    </div>
                    <button type="button" onClick={() => handleApplyBlueprint(bp)} className="btn-primary" style={{ height: 38, fontSize: 12.5, background: bp.preset.accentColor || "#10b981", color: "#090A0F", fontWeight: 900 }}>
                      {isHe ? "בחר תבנית זו ועבור לשלב 2" : "Use Blueprint → Step 2"}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
          {step === 2 && (
            <div style={{ display: "grid", gap: 14, padding: 20, borderRadius: 18, background: "#111624", border: "1px solid rgba(255,255,255,0.1)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                <div>
                  <h3 style={{ fontSize: 16, fontWeight: 900, margin: 0 }}>{isHe ? "שלב 2: עריכת המסר השיווקי והקישור (ללא צורך בניסיון)" : "Step 2: Edit Message & Destination Link"}</h3>
                  <p style={{ fontSize: 12.5, color: "#94a3b8", margin: "4px 0 0" }}>{isHe ? "ערוך כל שדה בחופשיות או לחץ על כפתורי הזווית השיווקית לניסוח מחדש אוטומטי." : "Edit fields or remix angle automatically."}</p>
                </div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {(Object.keys(STRATEGY_META) as MarketingStrategyId[]).map((sid) => (
                    <button key={sid} type="button" onClick={() => handleRemix(sid)} className="btn-ghost" style={{ height: 32, padding: "0 10px", fontSize: 11.5, borderColor: st.strategy === sid ? "#10b981" : "rgba(255,255,255,0.14)", color: st.strategy === sid ? "#34d399" : "#cbd5e1" }}>
                      <Wand2 size={12} /> {STRATEGY_META[sid].labelHe}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 12 }}>
                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#cbd5e1", marginBottom: 4 }}>{isHe ? "שם המוצר / השירות / הנכס:" : "Product / Service Name:"}</label>
                  <input className="field-input" value={st.productName} onChange={(e) => setSt({ ...st, productName: e.target.value })} />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#cbd5e1", marginBottom: 4 }}>{isHe ? "תגית מחיר או הטבה (למשל: חינם / 50% הנחה):" : "Price / Offer Badge:"}</label>
                  <input className="field-input" value={st.priceBadge} onChange={(e) => setSt({ ...st, priceBadge: e.target.value })} />
                </div>
              </div>

              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#fbbf24", marginBottom: 4 }}>{isHe ? "כותרת ראשית גדולה במקרן (ההבטחה שתופסת את העין):" : "Main Headline:"}</label>
                <input className="field-input" value={st.hookText} onChange={(e) => setSt({ ...st, hookText: e.target.value })} />
              </div>

              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#cbd5e1", marginBottom: 4 }}>{isHe ? "תיאור התועלת (למה כדאי לגולש ללחוץ עכשיו):" : "Benefit Description:"}</label>
                <textarea className="field-input" rows={2} value={st.valueText} onChange={(e) => setSt({ ...st, valueText: e.target.value })} />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 12 }}>
                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#34d399", marginBottom: 4 }}>{isHe ? "קישור היעד (חובה להתחיל ב-https:// — לכאן יגיעו הלוחצים):" : "Destination HTTPS URL:"}</label>
                  <input className="field-input" type="url" value={st.destinationUrl} onChange={(e) => setSt({ ...st, destinationUrl: e.target.value })} placeholder="https://..." />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#cbd5e1", marginBottom: 4 }}>{isHe ? "הטקסט על כפתור הפעולה:" : "Action Button Text:"}</label>
                  <input className="field-input" value={st.ctaText} onChange={(e) => setSt({ ...st, ctaText: e.target.value })} />
                </div>
              </div>
            </div>
          )}
          {step === 3 && (
            <div style={{ display: "grid", gap: 14, padding: 20, borderRadius: 18, background: "#111624", border: "1px solid rgba(255,255,255,0.1)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                <div>
                  <h3 style={{ fontSize: 16, fontWeight: 900, margin: 0 }}>{isHe ? `שלב 3: וידאו, תמונות, כתוביות וסאונד לכל שקופית (${st.frames.length}/6)` : `Step 3: Per-Slide Media, Captions & Audio (${st.frames.length}/6)`}</h3>
                  <p style={{ fontSize: 12.5, color: "#94a3b8", margin: "4px 0 0" }}>{isHe ? "לכל שקופית ניתן להצמיד תמונה, כתובית, קובץ קול MP3/WAV, אפקט קולי ומדבקה, ולשנות את הסדר בחצים." : "Attach image, caption, audio, FX & sticker per slide."}</p>
                </div>
                {st.frames.length < 6 && (
                  <button type="button" onClick={() => setSt({ ...st, frames: [...st.frames, { caption: "", imageUrl: buildVisualBackdropSvg("emerald"), audioUrl: "", fxId: "", sticker: "" }] })} className="btn-primary" style={{ width: "auto", height: 34, padding: "0 12px", fontSize: 12, background: "#38bdf8", color: "#090A0F", fontWeight: 900 }}>
                    <Plus size={14} /> {isHe ? "הוסף שקופית" : "Add Slide"}
                  </button>
                )}
              </div>

              <div style={{ display: "grid", gap: 10 }}>
                {st.frames.map((f, idx) => (
                  <div key={idx} style={{ padding: 12, borderRadius: 14, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.12)", display: "grid", gap: 8 }}>
                    <div style={{ display: "grid", gridTemplateColumns: "auto 60px 1fr auto", gap: 8, alignItems: "center" }}>
                      <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                        <button type="button" disabled={idx === 0} onClick={() => moveFrame(idx, -1)} className="btn-ghost" style={{ width: 26, height: 22, padding: 0 }}><ArrowUp size={12} /></button>
                        <button type="button" disabled={idx === st.frames.length - 1} onClick={() => moveFrame(idx, 1)} className="btn-ghost" style={{ width: 26, height: 22, padding: 0 }}><ArrowDown size={12} /></button>
                      </div>
                      <div style={{ width: 60, height: 44, borderRadius: 8, overflow: "hidden", background: "#090A0F", border: "1px solid rgba(255,255,255,0.18)" }}>
                        <img src={f.imageUrl || buildVisualBackdropSvg("cyber")} alt="" style={{ width: "100%", height: "100%", objectFit: "contain" }} />
                      </div>
                      <input className="field-input" value={f.caption} onChange={(e) => setSt({ ...st, frames: st.frames.map((x, i) => i === idx ? { ...x, caption: e.target.value } : x) })} placeholder={isHe ? `כתובית + הקראה קולית לשקופית ${idx + 1}...` : `Caption & Voiceover for slide ${idx + 1}...`} style={{ height: 38, fontSize: 12.5 }} />
                      {st.frames.length > 1 && <button type="button" onClick={() => setSt({ ...st, frames: st.frames.filter((_, i) => i !== idx) })} className="btn-ghost" style={{ width: 32, height: 38, padding: 0, color: "#f87171" }}><Trash2 size={14} /></button>}
                    </div>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
                      <label className="btn-ghost" style={{ height: 30, padding: "0 9px", fontSize: 11, cursor: "pointer", color: "#38bdf8" }}>
                        <Upload size={12} /><span>{f.imageUrl.startsWith("data:image/jpeg") ? (isHe ? "✓ תמונה הועלתה" : "✓ Image") : (isHe ? "העלה תמונה" : "Upload Image")}</span>
                        <input type="file" accept="image/*" style={{ display: "none" }} onChange={(e) => handleUploadFrame(idx, e.target.files?.item(0) || undefined)} />
                      </label>
                      <label className="btn-ghost" style={{ height: 30, padding: "0 9px", fontSize: 11, cursor: "pointer", color: f.audioUrl ? "#34d399" : "#fbbf24" }}>
                        <Volume2 size={12} /><span>{f.audioUrl ? (isHe ? "✓ קובץ קול הוצמד" : "✓ Audio") : (isHe ? "העלה קול MP3/WAV" : "Upload Audio")}</span>
                        <input type="file" accept="audio/mpeg,audio/wav,audio/ogg,audio/webm" style={{ display: "none" }} onChange={(e) => handleUploadFrameAudio(idx, e.target.files?.item(0) || undefined)} />
                      </label>
                      <select className="field-input" value={f.fxId || ""} onChange={(e) => { const v = e.target.value; setSt({ ...st, frames: st.frames.map((x, i) => i === idx ? { ...x, fxId: v } : x) }); if (v) triggerStudioSoundFx(v as SoundFxId); }} style={{ width: "auto", height: 30, fontSize: 11, padding: "0 8px" }}>
                        <option value="">{isHe ? "אפקט קולי לפריים: ללא" : "Frame FX: None"}</option>
                        <option value="whoosh">Whoosh (מעבר)</option>
                        <option value="pop">Pop (הקפצה)</option>
                        <option value="chime">Chime (פעמון)</option>
                        <option value="bass_drop">Bass Drop (הדגשה)</option>
                        <option value="success_fanfare">Fanfare (הצלחה)</option>
                      </select>
                      <select className="field-input" value={f.sticker || ""} onChange={(e) => setSt({ ...st, frames: st.frames.map((x, i) => i === idx ? { ...x, sticker: e.target.value } : x) })} style={{ width: "auto", height: 30, fontSize: 11, padding: "0 8px" }}>
                        <option value="">{isHe ? "מדבקת פריים: ברירת מחדל" : "Sticker: Default"}</option>
                        <option value="מאומת 100% ✓">מאומת 100% ✓</option>
                        <option value="מבצע בזק 🔥">מבצע בזק 🔥</option>
                        <option value="הטבה בלעדית 💎">הטבה בלעדית 💎</option>
                        <option value="חדש בסטודיו 🚀">חדש בסטודיו 🚀</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 10 }}>
                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#38bdf8", marginBottom: 4 }}>{isHe ? "התאמת תמונה למסך:" : "Screen Fit:"}</label>
                  <select className="field-input" value={st.fitMode || "smart_contain"} onChange={(e) => setSt({ ...st, fitMode: e.target.value as "smart_contain" | "cover" })} style={{ height: 38 }}>
                    <option value="smart_contain">{isHe ? "תמונה מלאה ללא חיתוך + רקע משלים" : "Full Image No-Crop + Ambient Fill"}</option>
                    <option value="cover">{isHe ? "מילוי מלא של המסך (Cover)" : "Full Bleed Cover"}</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#fbbf24", marginBottom: 4 }}>{isHe ? "מדבקה שיווקית ראשית:" : "Main Sticker:"}</label>
                  <select className="field-input" value={st.stickerText || ""} onChange={(e) => setSt({ ...st, stickerText: e.target.value })} style={{ height: 38 }}>
                    <option value="מאומת 100% ✓">✓ מאומת 100%</option>
                    <option value="מבצע בזק 🔥">🔥 מבצע בזק</option>
                    <option value="בחירת העורכים ⭐">⭐ בחירת העורכים</option>
                    <option value="מלאי מוגבל ⏳">⏳ מלאי מוגבל</option>
                    <option value="">{isHe ? "ללא מדבקה" : "None"}</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#cbd5e1", marginBottom: 4 }}>{isHe ? "משך כל שקופית:" : "Slide Duration:"}</label>
                  <select className="field-input" value={st.slideDurationSec || 4} onChange={(e) => setSt({ ...st, slideDurationSec: Number(e.target.value) })} style={{ height: 38 }}>
                    <option value={3}>3 שניות</option>
                    <option value={4}>4 שניות</option>
                    <option value={6}>6 שניות</option>
                    <option value={8}>8 שניות</option>
                  </select>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 12 }}>
                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#cbd5e1", marginBottom: 4 }}>{isHe ? "מוזיקת רקע וקריינות:" : "Music & Voiceover:"}</label>
                  <select className="field-input" value={st.soundProfile} onChange={(e) => setSt({ ...st, soundProfile: e.target.value as "energetic" | "luxury" | "silent" })} style={{ height: 38 }}>
                    <option value="energetic">{isHe ? "אנרגטי ומהיר + קריינות" : "Energetic + Voice"}</option>
                    <option value="luxury">{isHe ? "יוקרתי ורגוע + קריינות" : "Luxury + Voice"}</option>
                    <option value="silent">{isHe ? "ללא סאונד (שקט)" : "Muted"}</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#38bdf8", marginBottom: 4 }}>{isHe ? "קישור סרטון שיתוף (YouTube / Shorts / MP4):" : "Video Share Link (YouTube / MP4):"}</label>
                  <input className="field-input" value={st.videoClipUrl || ""} onChange={(e) => setSt({ ...st, videoClipUrl: e.target.value })} placeholder="https://youtube.com... או MP4" style={{ height: 38 }} />
                </div>
                <div style={{ padding: 10, borderRadius: 12, background: "rgba(251,191,36,0.08)", border: "1px solid rgba(251,191,36,0.35)", fontSize: 11.5, color: "#fde68a", lineHeight: 1.5 }}>
                  <strong>{isHe ? "🛡️ הגנת זכויות יוצרים:" : "🛡️ Copyright Guard:"}</strong>{" "}
                  {isHe ? "סרטון חיצוני מוטמע דרך נגן השיתוף הרשמי עם שכבת הכתוביות שלך. ודא רישיון שימוש מסחרי או קישור שיתוף רשמי." : "External video embeds via official player. Ensure commercial/sharing rights."}
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div style={{ display: "grid", gap: 16 }}>
              <div style={{ padding: 20, borderRadius: 20, background: "linear-gradient(145deg, #0e1424 0%, #090c14 100%)", border: `1.5px solid ${st.accentColor}` }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
                  <span style={{ fontSize: 12, fontWeight: 900, color: st.accentColor }}>
                    {isHe ? `תצוגה מקדימה חיה · שקופית ${(previewIdx % Math.max(1, st.frames.length)) + 1}/${st.frames.length}` : `LIVE PREVIEW · SLIDE ${(previewIdx % Math.max(1, st.frames.length)) + 1}/${st.frames.length}`}
                  </span>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button type="button" onClick={() => setPreviewPlaying((p) => !p)} className="btn-ghost" style={{ height: 32, padding: "0 11px", fontSize: 11.5 }}>
                      {previewPlaying ? <Pause size={13} /> : <Play size={13} />} {previewPlaying ? (isHe ? "השהה" : "Pause") : (isHe ? "הפעל" : "Play")}
                    </button>
                    <button type="button" onClick={() => setPreviewSound((s) => !s)} className="btn-primary" style={{ width: "auto", height: 32, padding: "0 13px", fontSize: 11.5, background: previewSound ? "#10b981" : "#1e293b", color: previewSound ? "#052e16" : "#fff" }}>
                      <Volume2 size={13} /> {previewSound ? (isHe ? "מקריא (ייעצר בסיום)" : "Playing") : (isHe ? "בדוק סאונד וקריינות" : "Test Audio")}
                    </button>
                  </div>
                </div>
                <div style={{ position: "relative", borderRadius: 16, overflow: "hidden", minHeight: 280, padding: 20, display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#06080f", border: "1px solid rgba(255,255,255,0.14)" }}>
                  <img src={activeFrame.imageUrl || buildVisualBackdropSvg("cyber")} alt="" aria-hidden="true" style={{ position: "absolute", inset: -16, width: "calc(100% + 32px)", height: "calc(100% + 32px)", objectFit: "cover", filter: "blur(20px) brightness(0.42)" }} />
                                    {(() => {
                    const vid = resolveVideoEmbedSpec(st.videoClipUrl);
                    if (vid.kind === "youtube") {
                      return <iframe src={vid.embedUrl} title="Preview Video" allow="autoplay; encrypted-media" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: "none", opacity: 0.85 }} />;
                    }
                    if (vid.kind === "mp4") {
                      return <video src={vid.embedUrl} autoPlay loop muted playsInline style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: st.fitMode === "cover" ? "cover" : "contain", opacity: 0.85 }} />;
                    }
                    return <img src={activeFrame.imageUrl || buildVisualBackdropSvg("cyber")} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: st.fitMode === "cover" ? "cover" : "contain", padding: st.fitMode === "cover" ? 0 : 12, opacity: 0.78 }} />;
                  })()}

                  <div style={{ position: "relative", zIndex: 2, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                    <span style={{ fontSize: 11, fontWeight: 900, padding: "3px 10px", borderRadius: 99, background: `${st.accentColor}26`, color: st.accentColor }}>{st.priceBadge}</span>
                    {(activeFrame.sticker || st.stickerText) && (
                      <span style={{ fontSize: 11, fontWeight: 900, padding: "4px 12px", borderRadius: 99, background: "#fbbf24", color: "#090A0F" }}>{activeFrame.sticker || st.stickerText}</span>
                    )}
                  </div>

                  <div style={{ position: "relative", zIndex: 2, margin: "14px 0", textShadow: "0 2px 12px rgba(0,0,0,0.9)" }}>
                    <h3 style={{ fontSize: 21, fontWeight: 900, color: "#fff", marginBottom: 6 }}>{st.hookText}</h3>
                    <p style={{ fontSize: 13.5, color: "#e2e8f0", margin: 0 }}>{st.valueText}</p>
                  </div>

                  <div style={{ position: "relative", zIndex: 2, padding: "10px 14px", borderRadius: 12, background: "rgba(9,12,20,0.88)", border: "1px solid rgba(255,255,255,0.15)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                    <span style={{ fontSize: 13, fontWeight: 800, color: "#34d399" }}>{activeFrame.caption || st.proofText}</span>
                    <span style={{ padding: "6px 16px", borderRadius: 99, background: st.accentColor, color: "#090A0F", fontSize: 12.5, fontWeight: 900 }}>{st.ctaText}</span>
                  </div>
                </div>
              </div>

              <div style={{ padding: 16, borderRadius: 16, background: "#111624", border: "1px solid rgba(255,255,255,0.1)", display: "grid", gap: 8 }}>
                <div style={{ fontSize: 13, fontWeight: 900, color: "#34d399" }}>{isHe ? "חבילת הפצה אורגנית מוכנה:" : "Organic Distribution Kit:"}</div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 8 }}>
                  {[
                    { key: "wa1", label: isHe ? "העתק פוסט לוואטסאפ" : "Copy WhatsApp", val: remarketing.whatsappInitial },
                    { key: "soc", label: isHe ? "העתק פוסט לפייסבוק / טלגרם" : "Copy Social Post", val: remarketing.socialPost },
                    { key: "wa2", label: isHe ? "העתק הודעת תזכורת למתלבטים" : "Copy Follow-Up", val: remarketing.whatsappFollowUp },
                  ].map((item) => (
                    <button key={item.key} type="button" onClick={() => copyText(item.key, item.val)} className="btn-ghost" style={{ justifyContent: "space-between", height: 38, fontSize: 12 }}>
                      <span>{item.label}</span>
                      {copiedKey === item.key ? <Check size={14} color="#10b981" /> : <Copy size={14} />}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <footer style={{ height: 68, padding: "0 20px", background: "#101522", borderTop: "1px solid rgba(255,255,255,0.08)", display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
        <button type="button" disabled={step === 1} onClick={() => setStep((s) => Math.max(1, s - 1) as 1 | 2 | 3 | 4)} className="btn-ghost" style={{ height: 40, padding: "0 18px", fontSize: 13, opacity: step === 1 ? 0.4 : 1 }}>
          {isHe ? <ArrowRight size={15} /> : <ArrowLeft size={15} />}<span>{isHe ? "השלב הקודם" : "Previous"}</span>
        </button>
        {step < 4 ? (
          <button type="button" onClick={() => { setStep((s) => Math.min(4, s + 1) as 1 | 2 | 3 | 4); triggerStudioSoundFx("pop"); }} className="btn-primary" style={{ width: "auto", height: 42, padding: "0 24px", fontSize: 13.5, fontWeight: 900, background: "#38bdf8", color: "#090A0F" }}>
            <span>{isHe ? "המשך לשלב הבא" : "Next Step"}</span>{isHe ? <ArrowLeft size={15} /> : <ArrowRight size={15} />}
          </button>
        ) : (
          <button type="button" disabled={saving} onClick={handlePublish} className="btn-primary" style={{ width: "auto", height: 44, padding: "0 26px", fontSize: 14, fontWeight: 900, background: "#10b981", color: "#052e16", boxShadow: "0 0 24px rgba(16,185,129,0.45)" }}>
            <Rocket size={16} /><span>{saving ? (isHe ? "מפרסם לפיד..." : "Publishing...") : (isHe ? "פרסם למקרן הראשי בפיד עכשיו!" : "Publish to Live Feed Now!")}</span>
          </button>
        )}
      </footer>
    </div>,
    document.body
  );
}