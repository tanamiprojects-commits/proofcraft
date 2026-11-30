"use client";
import { triggerStudioSoundFx, SoundFxId } from "@/lib/spatial-marketing-matrix";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ChevronLeft, ChevronRight, Volume2, VolumeX, Play, Pause, ExternalLink,
  ThumbsUp, Edit3, ShieldCheck, Sparkles, Film, Crown, Zap, CheckCircle2, Radio
} from "lucide-react";
import {
  DecodedFeedSlide, SLIDE_TEMPLATES, buildVisualBackdropSvg, playSyntheticAudioBed, resolveVideoEmbedSpec, speakAllFramesSequentially, speakSlideVoiceover, stopSlideVoiceover
} from "@/lib/slide-studio-engine";
import ViralShareBar from "@/components/ViralShareBar";
import FeedBoostButton from "@/components/FeedBoostButton";

export default function FeedCinemaProjector({
  slide, totalSlides, currentIndex, userId, isHe, onPrev, onNext, onEditSlide, onVerifyVote, onReload, onNotify,
}: {
  slide: DecodedFeedSlide; totalSlides: number; currentIndex: number; userId: string | null; isHe: boolean;
  onPrev: () => void; onNext: () => void; onEditSlide: (slide: DecodedFeedSlide) => void;
  onVerifyVote: (slide: DecodedFeedSlide) => void; onReload: () => Promise<void>; onNotify: (msg: string) => void;
}) {
  const [frameIdx, setFrameIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [billboardAutoRotate, setBillboardAutoRotate] = useState(true);
  const [soundOn, setSoundOn] = useState(false);
  const [viewerFocus, setViewerFocus] = useState<"all" | "offer" | "benefits" | "how">("all");
  const [deepShareUrl, setDeepShareUrl] = useState(slide.live_url);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const tpl = SLIDE_TEMPLATES[slide.spec.template] || SLIDE_TEMPLATES.tech_showcase;
  const frames = slide.spec.frames.length > 0 ? slide.spec.frames : [{ imageUrl: "", caption: slide.cleanSummary }];
  const activeFrame = frames[frameIdx % frames.length] || frames;
  const isOwner = Boolean(userId && slide.spec.ownerId && userId === slide.spec.ownerId);
  const frameDurationMs = Math.max(2500, (slide.spec.slideDurationSec || 4) * 1000);

  useEffect(() => {
    setDeepShareUrl(`${window.location.origin}/feed?slide=${encodeURIComponent(slide.id)}`);
  }, [slide.id]);

  useEffect(() => { setFrameIdx(0); setViewerFocus("all"); }, [slide.id]);

  const [advanceSlideTick, setAdvanceSlideTick] = useState(0);
  const [aspectMode, setAspectMode] = useState<"auto" | "mobile" | "wide">("auto");

  useEffect(() => {
    if (advanceSlideTick > 0 && billboardAutoRotate && totalSlides > 1 && !soundOn) {
      onNext();
    }
  }, [advanceSlideTick]);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setFrameIdx((prev) => {
        if (prev + 1 < frames.length) return prev + 1;
        setAdvanceSlideTick((t) => t + 1);
        return 0;
      });
    }, frameDurationMs);
    return () => window.clearInterval(timer);
  }, [playing, frames.length, frameDurationMs]);

  // Auto-Stop Audio & Voiceover at Completion
  useEffect(() => {
    stopSlideVoiceover();
    if (audioRef.current) { audioRef.current.pause(); audioRef.current = null; }
    if (!soundOn) return;
    if (activeFrame.fxId) { triggerStudioSoundFx(activeFrame.fxId as SoundFxId); }

    const finishAudio = () => {
      setSoundOn(false);
      stopSlideVoiceover();
    };

    if (activeFrame.audioUrl) {
      const el = new Audio(activeFrame.audioUrl);
      audioRef.current = el;
      el.onended = finishAudio;
      el.onerror = finishAudio;
      el.play().catch(finishAudio);
      return () => { el.pause(); };
    }

    const stopBed = playSyntheticAudioBed(slide.spec.audioBed);
    const spokenText = activeFrame.caption || slide.spec.voiceScript || slide.cleanSummary;
    speakSlideVoiceover(spokenText, isHe, slide.spec.voiceRate, () => {
      stopBed();
      finishAudio();
    });
    return () => { stopBed(); stopSlideVoiceover(); };
  }, [soundOn, slide.id, frameIdx, activeFrame.audioUrl, activeFrame.caption, slide.spec.audioBed, slide.spec.voiceScript, slide.spec.voiceRate, slide.cleanSummary, isHe]);

  const focusedBody =
    viewerFocus === "offer" ? slide.spec.chapters.offerFocus :
    viewerFocus === "benefits" ? slide.spec.chapters.benefitsFocus :
    viewerFocus === "how" ? slide.spec.chapters.howItWorksFocus :
    slide.cleanSummary;

  const fallbackArt = buildVisualBackdropSvg(
    slide.spec.template === "flash_deal" ? "gold" :
    slide.spec.template === "value_story" ? "emerald" :
    slide.spec.template === "storefront_spotlight" ? "indigo" : "cyber"
  );
  const stageVisual = (activeFrame.imageUrl && !activeFrame.imageUrl.startsWith("/api/og")) ? activeFrame.imageUrl : fallbackArt;
  const isSmartContain = slide.spec.fitMode !== "cover";
  return (
    <section style={{ marginBottom: 22, borderRadius: 26, padding: "clamp(16px, 2.5vw, 24px)", background: "linear-gradient(145deg, #0b101d 0%, #070910 100%)", border: `1.5px solid ${slide.isGold ? "#fbbf24" : tpl.accent + "77"}`, boxShadow: `0 28px 70px -15px rgba(0,0,0,0.9), 0 0 50px -12px ${tpl.accent}45`, position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", top: -90, insetInlineEnd: -90, width: 280, height: 280, borderRadius: "50%", background: `${tpl.accent}22`, filter: "blur(65px)", pointerEvents: "none" }} />

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 12, position: "relative", zIndex: 2 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <span className="badge-pill" style={{ background: `${tpl.accent}24`, color: tpl.accent, fontSize: 11, fontWeight: 900 }}>
            <Film size={12} /> {isHe ? `מקרן חוצות חי · ${currentIndex + 1}/${totalSlides}` : `LIVE BILLBOARD · ${currentIndex + 1}/${totalSlides}`}
          </span>
          {slide.isGold && <span className="badge-pill" style={{ background: "rgba(251,191,36,0.22)", color: "#fbbf24", fontSize: 11, fontWeight: 900 }}><Crown size={11} /> GOLD SPOTLIGHT</span>}
          {slide.price_badge && <span className="badge-pill" style={{ background: "rgba(16,185,129,0.2)", color: "#34d399", fontSize: 11, fontWeight: 900 }}>{slide.price_badge}</span>}
        </div>
        <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
          <button type="button" onClick={() => setAspectMode((m) => m === "auto" ? "mobile" : m === "mobile" ? "wide" : "auto")} className="btn-ghost" style={{ height: 32, padding: "0 10px", fontSize: 11, color: "#a78bfa", borderColor: "rgba(167,139,250,0.4)" }}>
            <span>{aspectMode === "auto" ? (isHe ? "תצוגה: התאמה מלאה" : "Fit: Auto No-Crop") : aspectMode === "mobile" ? (isHe ? "תצוגה: מובייל 9:16" : "Fit: Mobile 9:16") : (isHe ? "תצוגה: מסך רחב" : "Fit: Wide 16:9")}</span>
          </button>
          <button type="button" onClick={() => setBillboardAutoRotate((b) => !b)} className="btn-ghost" style={{ height: 32, padding: "0 10px", fontSize: 11, color: billboardAutoRotate ? "#38bdf8" : "#94a3b8" }} title={isHe ? "מעבר אוטומטי בין כל מודעות המקרן" : "Auto-rotate all billboard slides"}>
            <Radio size={12} /><span>{billboardAutoRotate ? (isHe ? "שידור רציף פעיל" : "Auto-Rotate On") : (isHe ? "שקופית נעולה" : "Locked")}</span>
          </button>
          {isOwner && <button type="button" onClick={() => onEditSlide(slide)} className="btn-ghost" style={{ height: 32, padding: "0 11px", fontSize: 11.5, color: "#fbbf24", borderColor: "rgba(251,191,36,0.4)" }}><Edit3 size={12} /> {isHe ? "ערוך" : "Edit"}</button>}
          <button type="button" onClick={() => setPlaying((p) => !p)} className="btn-ghost" style={{ height: 32, padding: "0 10px", fontSize: 11.5 }}>{playing ? <Pause size={13} /> : <Play size={13} />}</button>
          <button type="button" onClick={() => setSoundOn((s) => !s)} className="btn-primary" style={{ width: "auto", height: 32, padding: "0 14px", fontSize: 11.5, background: soundOn ? "#10b981" : "rgba(30,41,59,0.9)", color: soundOn ? "#052e16" : "#f8fafc", border: "1px solid rgba(255,255,255,0.2)" }}>
            {soundOn ? <Volume2 size={13} /> : <VolumeX size={13} />}
            <span>{soundOn ? (isHe ? "מקריא (ייעצר בסיום)" : "Playing (Auto-Stop)") : (isHe ? "הפעל סאונד וקריינות" : "Play Audio & Voice")}</span>
          </button>
        </div>
      </div>

      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center", marginBottom: 12, position: "relative", zIndex: 2 }}>
        {[
          { id: "all", label: isHe ? "תצוגה מלאה" : "Full Showcase" },
          { id: "offer", label: isHe ? "רק מחיר והטבה" : "Offer & Price" },
          { id: "benefits", label: isHe ? "יתרונות מרכזיים" : "Key Benefits" },
          { id: "how", label: isHe ? "איך מממשים" : "How It Works" },
        ].map((f) => (
          <button key={f.id} type="button" onClick={() => setViewerFocus(f.id as "all" | "offer" | "benefits" | "how")} className={viewerFocus === f.id ? "btn-primary" : "btn-ghost"} style={{ width: "auto", height: 28, padding: "0 12px", fontSize: 11.5 }}>{f.label}</button>
        ))}
      </div>

      <div style={{ display: "flex", gap: 6, marginBottom: 14, position: "relative", zIndex: 2 }}>
        {frames.map((_, idx) => (
          <button key={idx} type="button" onClick={() => setFrameIdx(idx)} style={{ flex: 1, height: 4, borderRadius: 99, border: "none", cursor: "pointer", background: idx === (frameIdx % frames.length) ? tpl.accent : "rgba(255,255,255,0.16)", transition: "all 0.3s ease" }} />
        ))}
      </div>

      <div style={{ position: "relative", borderRadius: 20, overflow: "hidden", background: "rgba(10,14,24,0.85)", border: "1px solid rgba(255,255,255,0.14)", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))", alignItems: "stretch" }}>
        <div style={{ padding: "22px 24px", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 14, zIndex: 2 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 11.5, fontWeight: 800, color: "#cbd5e1", display: "flex", alignItems: "center", gap: 5 }}>
              <ShieldCheck size={14} color="#34d399" /> {slide.author_name} · <strong style={{ color: "#fbbf24" }}>{slide.boost_credits} Boost</strong>
            </span>
            <div style={{ display: "flex", gap: 6 }}>
              <button type="button" onClick={isHe ? onNext : onPrev} className="btn-ghost" style={{ width: 32, height: 32, padding: 0 }}><ChevronRight size={15} /></button>
              <button type="button" onClick={isHe ? onPrev : onNext} className="btn-ghost" style={{ width: 32, height: 32, padding: 0 }}><ChevronLeft size={15} /></button>
            </div>
          </div>

          <div>
            <h2 style={{ fontSize: "clamp(20px, 2.5vw, 26px)", fontWeight: 900, color: "#ffffff", lineHeight: 1.28, marginBottom: 10 }}>{slide.project_title}</h2>
            <p style={{ fontSize: 14, color: "#cbd5e1", lineHeight: 1.6, margin: 0 }}>{focusedBody}</p>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <a href={slide.live_url} target="_blank" rel="noopener noreferrer" className="btn-primary" style={{ width: "auto", height: 44, padding: "0 22px", fontSize: 14, fontWeight: 900, background: tpl.accent, color: "#090A0F", boxShadow: `0 10px 30px ${tpl.accent}66` }}>
              <Sparkles size={15} /><span>{slide.spec.ctaLabel}</span><ExternalLink size={14} />
            </a>
          </div>
        </div>
        <div style={{ position: "relative", minHeight: aspectMode === "mobile" ? 390 : aspectMode === "wide" ? 240 : 300, overflow: "hidden", borderInlineStart: "1px solid rgba(255,255,255,0.1)", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 18, background: "#06080f" }}>
          {/* Blurred Ambient Backdrop for Zero-Crop Fit */}
          <img src={stageVisual} alt="" aria-hidden="true" style={{ position: "absolute", inset: -16, width: "calc(100% + 32px)", height: "calc(100% + 32px)", objectFit: "cover", filter: "blur(22px) brightness(0.45)", opacity: 0.85 }} />

          {/* Sharp Full Image (Never Cropped in Smart Contain Mode) */}
          {slide.spec.mode === "video_overlay" && slide.spec.videoUrl ? (
            <video src={slide.spec.videoUrl} autoPlay loop muted={!soundOn} playsInline style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: aspectMode === "wide" && !isSmartContain ? "cover" : "contain", zIndex: 1 }} />
          ) : (
            <img key={`${slide.id}-${frameIdx}`} src={stageVisual} alt={slide.project_title} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: aspectMode === "wide" && !isSmartContain ? "cover" : "contain", padding: isSmartContain ? 12 : 0, transform: playing ? "scale(1.03)" : "scale(1)", transition: "transform 3.6s ease-out", zIndex: 1 }} />
          )}

          <div style={{ position: "relative", zIndex: 2, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 10.5, fontWeight: 900, padding: "4px 10px", borderRadius: 99, background: "rgba(9,10,15,0.82)", color: tpl.accent, border: `1px solid ${tpl.accent}55` }}>
              <Zap size={11} style={{ display: "inline", marginInlineEnd: 4 }} />
              {isHe ? `שקופית ${(frameIdx % frames.length) + 1}/${frames.length}` : `Slide ${(frameIdx % frames.length) + 1}/${frames.length}`}
            </span>

            {(activeFrame.sticker || slide.spec.stickerText) && (
              <span style={{ fontSize: 11, fontWeight: 900, padding: "4px 12px", borderRadius: 99, background: "linear-gradient(90deg, #fbbf24, #f59e0b)", color: "#090A0F", boxShadow: "0 4px 16px rgba(251,191,36,0.45)" }}>
                {activeFrame.sticker || slide.spec.stickerText}
              </span>
            )}

            <div style={{ display: "flex", alignItems: "flex-end", gap: 3, height: 18, padding: "3px 8px", borderRadius: 99, background: "rgba(9,10,15,0.82)" }}>
              {[6, 12, 8, 14, 7].map((h, i) => (
                <span key={i} style={{ width: 3, height: soundOn ? h : 4, borderRadius: 2, background: soundOn ? "#10b981" : "#64748b", transition: "height 0.25s ease" }} />
              ))}
            </div>
          </div>

          <div style={{ position: "relative", zIndex: 2, padding: "12px 14px", borderRadius: 14, background: "rgba(11,16,29,0.88)", backdropFilter: "blur(10px)", border: "1px solid rgba(255,255,255,0.16)" }}>
            <div style={{ fontSize: 10.5, fontWeight: 800, color: "#34d399", marginBottom: 3 }}>
              <CheckCircle2 size={12} style={{ display: "inline", marginInlineEnd: 4 }} />
              {isHe ? "כתובית מסונכרנת:" : "Synced Caption:"}
            </div>
            <div style={{ fontSize: 13.5, fontWeight: 800, color: "#f8fafc", lineHeight: 1.45 }}>{activeFrame.caption}</div>
          </div>
        </div>
      </div>

      <div style={{ marginTop: 14, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, position: "relative", zIndex: 2 }}>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
          <button type="button" onClick={() => onVerifyVote(slide)} className="btn-ghost" style={{ height: 34, padding: "0 12px", fontSize: 12, color: "#34d399" }}><ThumbsUp size={13} /> {isHe ? "אמת (+2)" : "Verify (+2)"}</button>
          <FeedBoostButton postId={slide.id} postTitle={slide.project_title} currentBoost={slide.boost_credits} userId={userId} isHe={isHe} onBoosted={onReload} onNotify={onNotify} />
          {slide.spec.ownerId && (
            <>
              <Link href={`/portfolio/${slide.spec.ownerId}`} className="btn-ghost" style={{ height: 34, padding: "0 11px", fontSize: 11.5 }}>{isHe ? "תיק עבודות" : "Portfolio"}</Link>
              <Link href={`/deals/${slide.spec.ownerId}`} className="btn-ghost" style={{ height: 34, padding: "0 11px", fontSize: 11.5, color: "#fbbf24" }}>{isHe ? "חנות היוצר" : "Storefront"}</Link>
            </>
          )}
        </div>
        <div style={{ flex: 1, minWidth: 220, maxWidth: 380 }}>
          <ViralShareBar title={slide.project_title} url={deepShareUrl} isHe={isHe} compact />
        </div>
      </div>
    </section>
  );
}