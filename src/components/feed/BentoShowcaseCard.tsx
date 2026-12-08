"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ASSET_META,
  QUICK_FEEDBACK_CHIPS_EN,
  QUICK_FEEDBACK_CHIPS_HE,
  UnifiedGrowthPost,
  calculateTrustScore,
  getHealthStatus,
  loadPostAudioMedia,
  playStudioSound,
  normalizeExternalHref,
  resolveVideoEmbed,
} from "@/lib/unified-growth-engine";

interface BentoShowcaseCardProps {
  post: UnifiedGrowthPost;
  isHe: boolean;
  onVerify: (id: string) => void;
  onTrackClick: (id: string) => void;
  onTrackShare: (id: string) => void;
  onRenew: (id: string) => void;
  onAddFeedback: (id: string, badge: string, text: string) => void;
  onDelete?: (id: string) => void;
}

export default function BentoShowcaseCard({
  post,
  isHe,
  onVerify,
  onTrackClick,
  onTrackShare,
  onRenew,
  onAddFeedback,
  onDelete,
}: BentoShowcaseCardProps) {
  const [slideIdx, setSlideIdx] = useState(0);
  const [capIdx, setCapIdx] = useState(0);
  const [playingVoice, setPlayingVoice] = useState(false);
  const [mutedByUser, setMutedByUser] = useState(false);
  const [resolvedVoiceUrl, setResolvedVoiceUrl] = useState("");
  const [showFeedback, setShowFeedback] = useState(false);
  const [customFeedback, setCustomFeedback] = useState("");
  const [copiedMsg, setCopiedMsg] = useState(false);
  const [imgBroken, setImgBroken] = useState(false);
  const [hovered, setHovered] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const [ytSoundActive, setYtSoundActive] = useState(false);

  const sendYtCommand = useCallback((func: string, args: unknown[] = []) => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    try {
      win.postMessage(JSON.stringify({ event: "command", func, args }), "*");
    } catch {}
  }, []);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const meta = ASSET_META[post.assetKind] || ASSET_META.affiliate_link;
  const health = getHealthStatus(post.expiresAt);
  const trustScore = calculateTrustScore(post);
  const hasSlides = Array.isArray(post.slides) && post.slides.length > 0;
  const currentSlide = hasSlides ? post.slides[slideIdx % post.slides.length] : null;
  const previewImgCheck = post.imageUrl || (Array.isArray(post.slides) ? post.slides.find((s) => s.imageUrl)?.imageUrl || "" : "");
  const safeLiveUrl = normalizeExternalHref(post.liveUrl);
  const targetMediaUrl = post.videoUrl || (!previewImgCheck ? safeLiveUrl : "");
  const video = resolveVideoEmbed(targetMediaUrl, true);
  const rawVoiceUrl = post.audioTrackUrl || (Array.isArray(post.slides) ? post.slides.find((s) => s.voiceDataUrl)?.voiceDataUrl || "" : "");

  useEffect(() => {
    let active = true;
    if (!rawVoiceUrl) { setResolvedVoiceUrl(""); return; }
    if (rawVoiceUrl.startsWith("idb:")) {
      const key = rawVoiceUrl.slice(4);
      loadPostAudioMedia(key).then((blobUrl) => { if (active) setResolvedVoiceUrl(blobUrl); });
    } else {
      setResolvedVoiceUrl(rawVoiceUrl);
    }
    return () => { active = false; };
  }, [rawVoiceUrl]);

  const stopAudio = useCallback(() => {
    const cur = audioRef.current;
    if (cur) {
      try {
        cur.pause();
        cur.currentTime = 0;
        cur.onended = null;
        cur.onerror = null;
      } catch {}
      audioRef.current = null;
    }
    setPlayingVoice(false);
  }, []);

  const startAudio = useCallback((url: string) => {
    if (!url || typeof window === "undefined") return;
    stopAudio();
    const audio = new Audio(url);
    audio.playbackRate = 1.0;
    audio.volume = 1.0;
    audioRef.current = audio;
    setPlayingVoice(true);
    audio.onended = () => {
      if (audioRef.current === audio) audioRef.current = null;
      setPlayingVoice(false);
    };
    audio.onerror = () => {
      if (audioRef.current === audio) audioRef.current = null;
      setPlayingVoice(false);
    };
    audio.play().catch(() => {
      if (audioRef.current === audio) audioRef.current = null;
      setPlayingVoice(false);
    });
  }, [stopAudio]);

  useEffect(() => () => stopAudio(), [stopAudio]);
  useEffect(() => {
    const capCount = [post.overlayCaption, ...(post.extraCaptions || [])].filter(Boolean).length;
    if ((!hasSlides || post.slides.length < 2) && capCount < 2) return;
    const timer = setInterval(() => {
      if (hasSlides && post.slides.length >= 2) {
        setSlideIdx((prev) => {
          const nextIdx = (prev + 1) % post.slides.length;
          if (hovered && !mutedByUser && !resolvedVoiceUrl && post.slides[nextIdx]?.fx) {
            playStudioSound(post.slides[nextIdx]?.fx);
          }
          return nextIdx;
        });
      }
      if (capCount >= 2) setCapIdx((prev) => prev + 1);
    }, hovered ? 2200 : 3400);
    return () => clearInterval(timer);
  }, [hasSlides, post.slides, post.overlayCaption, post.extraCaptions, hovered, mutedByUser, resolvedVoiceUrl]);

  function handleMouseEnterCard() {
    setHovered(true);
    if (videoRef.current) {
      videoRef.current.muted = mutedByUser;
      videoRef.current.play().catch(() => {});
    }
    if (video.kind === "youtube") {
      sendYtCommand("playVideo");
      if (!mutedByUser) {
        sendYtCommand("unMute");
        sendYtCommand("setVolume", [100]);
        setYtSoundActive(true);
      }
    }
    if (!mutedByUser && resolvedVoiceUrl) {
      startAudio(resolvedVoiceUrl);
    } else if (!mutedByUser && video.kind !== "youtube" && hasSlides && post.slides[slideIdx]?.fx) {
      playStudioSound(post.slides[slideIdx]?.fx);
    }
  }

  function handleMouseLeaveCard() {
    setHovered(false);
    if (videoRef.current) {
      videoRef.current.pause();
    }
    if (video.kind === "youtube") {
      sendYtCommand("mute");
      sendYtCommand("pauseVideo");
      setYtSoundActive(false);
    }
    stopAudio();
  }

  function handleToggleVoice(e: React.MouseEvent) {
    e.stopPropagation();
    if (video.kind === "youtube") {
      if (ytSoundActive && !mutedByUser) {
        sendYtCommand("mute");
        setYtSoundActive(false);
        setMutedByUser(true);
      } else {
        setMutedByUser(false);
        sendYtCommand("playVideo");
        sendYtCommand("unMute");
        sendYtCommand("setVolume", [100]);
        setYtSoundActive(true);
      }
      return;
    }
    if (!resolvedVoiceUrl) return;
    if (playingVoice) {
      stopAudio();
      setMutedByUser(true);
    } else {
      setMutedByUser(false);
      startAudio(resolvedVoiceUrl);
    }
  }
  function handleShareWhatsApp() {
    onTrackShare(post.id);
    if (!mutedByUser) playStudioSound("whoosh");
    const shareText = `${post.projectTitle}\n${post.summary}\n${post.liveUrl}`;
    const waUrl = "https://wa.me" + "/?text=" + encodeURIComponent(shareText);
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(shareText).catch(() => {});
      setCopiedMsg(true);
      setTimeout(() => setCopiedMsg(false), 2200);
    }
    window.open(waUrl, "_blank", "noopener,noreferrer");
  }

  function handleCustomSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!customFeedback.trim()) return;
    onAddFeedback(post.id, "💬", customFeedback.trim());
    setCustomFeedback("");
    if (!mutedByUser) playStudioSound("chime");
  }

  const allCaptions = [post.overlayCaption, ...(post.extraCaptions || [])].filter(Boolean);
  const cycledCaption = allCaptions.length > 0 ? allCaptions[capIdx % allCaptions.length] : "";
  const activeCaption = currentSlide?.caption || cycledCaption;
  const activeSticker = currentSlide?.sticker || post.overlaySticker;
  const activeImage = currentSlide?.imageUrl || post.imageUrl;
  const chips = isHe ? QUICK_FEEDBACK_CHIPS_HE : QUICK_FEEDBACK_CHIPS_EN;
  const latestFb = Array.isArray(post.feedbacks) ? post.feedbacks.at(0) || null : null;

  return (
    <article
      onMouseEnter={handleMouseEnterCard}
      onMouseLeave={handleMouseLeaveCard}
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: "#131a26",
        border: post.pinnedByAdmin ? "1px solid rgba(252, 196, 25, 0.48)" : "1px solid rgba(148, 163, 184, 0.16)",
        borderRadius: "18px",
        overflow: "hidden",
        boxShadow: hovered ? "0 18px 38px rgba(151, 117, 250, 0.18)" : "0 12px 30px rgba(0, 0, 0, 0.35)",
        transition: "transform 0.2s ease, box-shadow 0.2s ease",
      }}
    >
      <div>
        <div style={{ position: "relative", height: "210px", width: "100%", background: "linear-gradient(135deg, #1e293b 0%, #131a26 55%, #0b0f17 100%)", overflow: "hidden", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "12px" }}>
          {video.kind === "youtube" && <iframe ref={iframeRef} src={video.embedUrl} title={post.projectTitle} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: "none" }} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />}
          {video.kind === "mp4" && <video ref={videoRef} src={video.embedUrl} controls muted={mutedByUser} loop playsInline style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />}
          {video.kind === "external" && (
            <div style={{ position: "absolute", inset: 0, width: "100%", height: "100%", background: "#0b0f17" }}>
              <a href={video.embedUrl} target="_blank" rel="noopener noreferrer" onClick={() => onTrackClick(post.id)} style={{ position: "absolute", inset: 0, zIndex: 1, display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(to top, rgba(11,15,23,0.78), rgba(11,15,23,0.18))", textDecoration: "none" }}>
                <span style={{ background: "rgba(15,23,42,0.9)", border: "1px solid rgba(151,117,250,0.45)", color: "#e2e8f0", borderRadius: "999px", padding: "5px 12px", fontSize: "11px", fontWeight: 700 }}>🔗 {video.embedUrl.replace(/^https?:\/\//, "").slice(0, 32)} ↗</span>
              </a>
            </div>
          )}
          {video.kind === "none" && activeImage && !imgBroken && <img src={activeImage} alt={post.projectTitle} onError={() => setImgBroken(true)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.92 }} />}
          <div style={{ position: "relative", zIndex: 2, display: "flex", alignItems: "center", justifyContent: "space-between", gap: "6px" }}>
            <span style={{ background: "rgba(11, 15, 23, 0.85)", color: meta.accent, border: `1px solid ${meta.accent}55`, borderRadius: "999px", padding: "4px 10px", fontSize: "11px", fontWeight: 700 }}>{isHe ? meta.labelHe : meta.labelEn}</span>
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              {activeSticker && <span style={{ background: "rgba(0,0,0,0.82)", color: "#fcc419", borderRadius: "999px", padding: "3px 10px", fontSize: "11px", fontWeight: 700 }}>{activeSticker}</span>}
              {(resolvedVoiceUrl || rawVoiceUrl || video.kind === "youtube") && (
                <button type="button" onClick={handleToggleVoice} title={playingVoice ? (isHe ? "עצור והשתק סאונד" : "Stop & Mute Audio") : (isHe ? "הפעל סאונד" : "Play Audio")} style={{ background: (playingVoice || ytSoundActive) ? "#ef4444" : mutedByUser ? "#334155" : "#51cf66", color: (playingVoice || ytSoundActive) || mutedByUser ? "#ffffff" : "#0b0f17", border: "1px solid rgba(255,255,255,0.2)", borderRadius: "999px", padding: "4px 10px", fontSize: "11px", fontWeight: 800, cursor: "pointer" }}>
                  {(playingVoice || ytSoundActive) ? (isHe ? "⏹ עצור" : "⏹ Stop") : mutedByUser ? (isHe ? "🔇 מושתק" : "🔇 Muted") : (isHe ? "🔊 סאונד" : "🔊 Audio")}
                </button>
              )}
            </div>
          </div>
          {activeCaption && (
            <div style={{ position: "relative", zIndex: 2, marginTop: post.overlayPosition === "top" ? "6px" : "auto", marginBottom: post.overlayPosition === "center" ? "auto" : "0", textAlign: post.overlayPosition === "center" ? "center" : "inherit" }}>
              <div style={{ background: "rgba(11, 15, 23, 0.88)", border: "1px solid rgba(255,255,255,0.14)", borderRadius: "10px", padding: "6px 10px", fontSize: "12px", fontWeight: 700, color: "#fff" }}>{activeCaption}</div>
            </div>
          )}
        </div>
        <div style={{ padding: "16px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px", fontSize: "11px", color: "#94a3b8", marginBottom: "8px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <span style={{ fontWeight: 700, color: "#cbd5e1" }}>@{post.authorName}</span>
              <span style={{ background: "rgba(81,207,102,0.14)", color: "#51cf66", borderRadius: "999px", padding: "2px 7px", fontSize: "10px", fontWeight: 800 }}>🛡️ {trustScore}%</span>
              {onDelete && <button type="button" onClick={() => { stopAudio(); onDelete(post.id); }} title={isHe ? "מחק כרטיס" : "Delete"} style={{ background: "transparent", border: "none", color: "#64748b", cursor: "pointer", fontSize: "12px", padding: "0 2px" }}>🗑️</button>}
            </div>
            {health === "active" ? <span style={{ color: "#51cf66", fontWeight: 600 }}>● {isHe ? "פעיל" : "Active"}</span> : <button type="button" onClick={() => onRenew(post.id)} style={{ background: "rgba(252,196,25,0.16)", color: "#fcc419", border: "1px solid rgba(252,196,25,0.35)", borderRadius: "6px", padding: "2px 8px", fontSize: "11px", fontWeight: 700, cursor: "pointer" }}>🔄 {isHe ? "הארך 7 ימים" : "Renew 7d"}</button>}
          </div>
          {post.priceBadge && <div style={{ display: "inline-block", background: "rgba(151,117,250,0.14)", color: "#d8b4fe", borderRadius: "6px", padding: "2px 8px", fontSize: "11px", fontWeight: 700, marginBottom: "6px" }}>{post.priceBadge}</div>}
          <h3 style={{ margin: "0 0 6px 0", fontSize: "16px", fontWeight: 800, color: "#ffffff", lineHeight: 1.35 }}>{post.projectTitle}</h3>
          <p style={{ margin: 0, fontSize: "13px", color: "#94a3b8", lineHeight: 1.5, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{post.summary}</p>
        </div>
      </div>

      <div style={{ padding: "14px 16px", borderTop: "1px solid rgba(148,163,184,0.12)", background: "rgba(11,15,23,0.45)", display: "flex", flexDirection: "column", gap: "10px" }}>
        <a href={post.liveUrl} target="_blank" rel="noopener noreferrer" onClick={() => onTrackClick(post.id)} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "6px", background: meta.accent, color: "#0b0f17", fontWeight: 800, fontSize: "13px", padding: "10px 14px", borderRadius: "10px", textDecoration: "none" }}>
          <span>{post.ctaLabel || (isHe ? meta.ctaHe : meta.ctaEn)}</span><span>↗</span>
        </a>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "8px" }}>
          <button type="button" onClick={() => { onVerify(post.id); if (!mutedByUser) playStudioSound("pop"); }} style={{ background: "#131a26", border: "1px solid rgba(81,207,102,0.3)", color: "#51cf66", borderRadius: "8px", padding: "6px", fontSize: "12px", fontWeight: 700, cursor: "pointer" }}>✓ {post.verifyCount}</button>
          <button type="button" onClick={handleShareWhatsApp} style={{ background: "#131a26", border: "1px solid rgba(36,129,204,0.35)", color: "#60a5fa", borderRadius: "8px", padding: "6px", fontSize: "12px", fontWeight: 700, cursor: "pointer" }}>{copiedMsg ? "✓ הועתק" : `📲 ${post.shareCount}`}</button>
          <button type="button" onClick={() => setShowFeedback((p) => !p)} style={{ background: "#131a26", border: "1px solid rgba(151,117,250,0.35)", color: "#c084fc", borderRadius: "8px", padding: "6px", fontSize: "12px", fontWeight: 700, cursor: "pointer" }}>💬 {post.feedbacks.length}</button>
        </div>
        {latestFb && !showFeedback && <div style={{ background: "#131a26", borderRadius: "8px", padding: "7px 10px", fontSize: "11px", color: "#cbd5e1" }}><strong style={{ color: "#c084fc" }}>{latestFb.badge} {latestFb.author}:</strong> {latestFb.text}</div>}
        {showFeedback && (
          <div style={{ background: "#131a26", border: "1px solid rgba(148,163,184,0.15)", borderRadius: "10px", padding: "10px", display: "flex", flexDirection: "column", gap: "8px" }}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "5px" }}>
              {chips.map((ch) => <button key={ch.text} type="button" onClick={() => { onAddFeedback(post.id, ch.badge, ch.text); if (!mutedByUser) playStudioSound("chime"); }} style={{ background: "#1e293b", border: "none", color: "#e2e8f0", borderRadius: "6px", padding: "4px 8px", fontSize: "11px", cursor: "pointer" }}>{ch.badge} {ch.text}</button>)}
            </div>
            <form onSubmit={handleCustomSubmit} style={{ display: "flex", gap: "6px" }}>
              <input value={customFeedback} onChange={(e) => setCustomFeedback(e.target.value)} placeholder={isHe ? "כתוב פידבק לתיק העבודות..." : "Add feedback..."} style={{ flex: 1, background: "#0b0f17", border: "1px solid #334155", borderRadius: "8px", padding: "6px 10px", fontSize: "12px", color: "#fff" }} />
              <button type="submit" style={{ background: "#9775fa", color: "#0b0f17", border: "none", borderRadius: "8px", padding: "0 12px", fontWeight: 800, cursor: "pointer" }}>+</button>
            </form>
          </div>
        )}
      </div>
    </article>
  );
}
