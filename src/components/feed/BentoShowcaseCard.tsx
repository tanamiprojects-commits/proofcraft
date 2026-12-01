"use client";
import React, { useEffect, useRef, useState } from "react";
import {
  ASSET_META,
  QUICK_FEEDBACK_CHIPS_EN,
  QUICK_FEEDBACK_CHIPS_HE,
  UnifiedGrowthPost,
  getHealthStatus,
  playStudioSound,
  resolveVideoEmbed,
} from "@/lib/unified-growth-engine";

interface BentoShowcaseCardProps {
  post: UnifiedGrowthPost;
  isHe: boolean;
  isAdminMode?: boolean;
  onVerify: (id: string) => void;
  onClickCta: (id: string) => void;
  onShare: (id: string) => void;
  onRenew: (id: string) => void;
  onEdit: (post: UnifiedGrowthPost) => void;
  onDelete?: (id: string) => void;
  onTogglePin?: (id: string) => void;
  onAddFeedback: (id: string, badge: string, text: string) => void;
}

export default function BentoShowcaseCard({
  post,
  isHe,
  isAdminMode,
  onVerify,
  onClickCta,
  onShare,
  onRenew,
  onEdit,
  onDelete,
  onTogglePin,
  onAddFeedback,
}: BentoShowcaseCardProps) {
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [customFeedback, setCustomFeedback] = useState("");
  const [copied, setCopied] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [isHovering, setIsHovering] = useState(false);
  const [fullPlayActive, setFullPlayActive] = useState(false);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const mp4Ref = useRef<HTMLVideoElement | null>(null);

  const meta = ASSET_META[post.assetKind] || ASSET_META.affiliate_link;
  const health = getHealthStatus(post.expiresAt);
  const video = resolveVideoEmbed(post.videoUrl);
  const chips = isHe ? QUICK_FEEDBACK_CHIPS_HE : QUICK_FEEDBACK_CHIPS_EN;
  const slide0 = post.slides && post.slides.length > 0 ? post.slides.at(0) : null;
  const frames = post.timedCaptions || [];

  const ytThumb = video.videoId ? ["https:", "", "://ytimg.com", "vi", video.videoId, "hqdefault.jpg"].join("/") : "";
  const coverImage = post.imageUrl || ytThumb;
  const showActiveVideo = video.kind !== "none" && (fullPlayActive || isHovering);

  useEffect(() => {
    if (frames.length === 0) return;
    const maxSec = Math.max(...frames.map((f) => f.endSec), 6);
    const timer = setInterval(() => {
      setElapsedSec((prev) => (prev + 1 >= maxSec ? 0 : prev + 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [frames]);

  useEffect(() => {
    if (video.kind !== "mp4" || !mp4Ref.current) return;
    if (fullPlayActive) {
      mp4Ref.current.muted = false;
      mp4Ref.current.play().catch(() => {});
    } else if (isHovering) {
      mp4Ref.current.muted = true;
      mp4Ref.current.play().catch(() => {});
    } else {
      mp4Ref.current.pause();
      mp4Ref.current.currentTime = 0;
    }
  }, [isHovering, fullPlayActive, video.kind]);

  const activeFrame = frames.find((f) => elapsedSec >= f.startSec && elapsedSec < f.endSec);
  const displayCaption = activeFrame ? activeFrame.text : post.overlayCaption;
  const displaySticker = activeFrame?.sticker || post.overlaySticker;
  const displayPos = activeFrame?.position || post.overlayPosition;

  const handleToggleAudio = () => {
    if (audioPlaying && audioRef.current) {
      audioRef.current.pause();
      setAudioPlaying(false);
      return;
    }
    if (slide0?.fx) playStudioSound(slide0.fx);
    if (slide0?.voiceDataUrl) {
      const audio = new Audio(slide0.voiceDataUrl);
      audioRef.current = audio;
      audio.onended = () => setAudioPlaying(false);
      audio.play().then(() => setAudioPlaying(true)).catch(() => {});
    }
  };

  const buildViralCopy = () => {
    const hook = post.viralHook ? `${post.viralHook}\n\n` : "";
    return `${hook}✨ ${post.projectTitle} (${post.priceBadge})\n${post.summary}\n\n👇 ${post.ctaLabel || (isHe ? meta.ctaHe : meta.ctaEn)}:\n${post.liveUrl}`;
  };

  const handleWhatsAppShare = () => {
    onShare(post.id);
    if (typeof window !== "undefined") {
      window.open("https://wa.me" + encodeURIComponent(buildViralCopy()), "_blank", "noopener,noreferrer");
    }
  };

  const handleCopyShare = () => {
    onShare(post.id);
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(buildViralCopy()).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };
  const overlayPosStyle: React.CSSProperties =
    displayPos === "top"
      ? { top: "12px" }
      : displayPos === "center"
      ? { top: "50%", transform: "translateY(-50%)" }
      : { bottom: "12px" };

  const activeYoutubeSrc =
    video.kind === "youtube"
      ? video.embedUrl + (fullPlayActive ? "&autoplay=1&mute=0" : "&autoplay=1&mute=1&controls=0")
      : "";

  return (
    <article
      dir={isHe ? "rtl" : "ltr"}
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: "#131a26",
        border: post.pinnedByAdmin ? "1px solid rgba(252,196,25,0.45)" : "1px solid rgba(255,255,255,0.10)",
        borderRadius: "20px",
        padding: "20px",
        color: "#ffffff",
        boxShadow: "0 12px 32px rgba(0,0,0,0.35)",
        gap: "14px",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px", flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" }}>
            <span style={{ color: meta.accent, background: meta.softBg, border: `1px solid ${meta.accent}44`, borderRadius: "999px", padding: "4px 11px", fontSize: "11.5px", fontWeight: 700 }}>
              {isHe ? meta.labelHe : meta.labelEn}
            </span>
            {post.pinnedByAdmin && (
              <span style={{ background: "rgba(252,196,25,0.18)", color: "#fcc419", borderRadius: "999px", padding: "3px 9px", fontSize: "11px", fontWeight: 800 }}>
                📌 {isHe ? "מומלץ" : "Featured"}
              </span>
            )}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <button type="button" onClick={() => onEdit(post)} style={{ background: "rgba(151,117,250,0.18)", border: "1px solid rgba(151,117,250,0.38)", color: "#e6edf7", borderRadius: "999px", padding: "4px 10px", fontSize: "11px", fontWeight: 700, cursor: "pointer" }}>
              ✏️ {isHe ? "ערוך" : "Edit"}
            </button>
            {health !== "active" && (
              <button type="button" onClick={() => onRenew(post.id)} style={{ background: "rgba(252,196,25,0.18)", border: "1px solid rgba(252,196,25,0.4)", color: "#fcc419", borderRadius: "999px", padding: "4px 10px", fontSize: "11px", fontWeight: 700, cursor: "pointer" }}>
                {isHe ? "↻ הארך" : "↻ Renew"}
              </button>
            )}
            <span style={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.12)", color: "#e6edf7", borderRadius: "999px", padding: "4px 10px", fontSize: "11.5px", fontWeight: 600 }}>
              {post.priceBadge}
            </span>
          </div>
        </div>

        <h3 style={{ margin: 0, fontSize: "18px", fontWeight: 800, lineHeight: 1.35, color: "#ffffff" }}>
          {post.projectTitle}
        </h3>
        <p style={{ margin: 0, fontSize: "13.5px", lineHeight: 1.6, color: "#b8c1cf" }}>
          {post.summary}
        </p>

        {(video.kind !== "none" || coverImage || displayCaption) && (
          <div
            onMouseEnter={() => { if (video.kind !== "none") setIsHovering(true); }}
            onMouseLeave={() => { setIsHovering(false); }}
            style={{
              position: "relative",
              overflow: "hidden",
              borderRadius: "14px",
              border: "1px solid rgba(255,255,255,0.14)",
              background: "linear-gradient(145deg, #1e293b, #0b0f17)",
              minHeight: "150px",
            }}
          >
            {showActiveVideo && video.kind === "youtube" ? (
              <iframe
                src={activeYoutubeSrc}
                title={post.projectTitle}
                referrerPolicy="strict-origin-when-cross-origin"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                style={{ width: "100%", aspectRatio: "16 / 9", border: "none", display: "block" }}
              />
            ) : showActiveVideo && video.kind === "mp4" ? (
              <video ref={mp4Ref} src={video.embedUrl} controls={fullPlayActive} playsInline style={{ width: "100%", aspectRatio: "16 / 9", objectFit: "cover", display: "block" }} />
            ) : coverImage ? (
              <img src={coverImage} alt={post.projectTitle} style={{ width: "100%", aspectRatio: "16 / 9", objectFit: "cover", display: "block" }} />
            ) : (
              <div style={{ width: "100%", minHeight: "140px", background: "linear-gradient(135deg, #1e293b, #0f172a)" }} />
            )}

            {video.kind !== "none" && !fullPlayActive && (
              <button
                type="button"
                onClick={() => { setFullPlayActive(true); setIsHovering(false); }}
                style={{
                  position: "absolute",
                  top: "50%",
                  left: "50%",
                  transform: "translate(-50%, -50%)",
                  background: "rgba(11,15,23,0.85)",
                  border: "1px solid rgba(255,255,255,0.3)",
                  color: "#ffffff",
                  borderRadius: "999px",
                  padding: "9px 16px",
                  fontSize: "12.5px",
                  fontWeight: 800,
                  cursor: "pointer",
                  boxShadow: "0 8px 24px rgba(0,0,0,0.55)",
                  zIndex: 4,
                }}
              >
                {isHovering ? (isHe ? "🔊 לחץ לסאונד מלא" : "🔊 Click for Full Sound") : (isHe ? "▶ ניגון מלא" : "▶ Play Video")}
              </button>
            )}

            {fullPlayActive && (
              <button
                type="button"
                onClick={() => { setFullPlayActive(false); setIsHovering(false); }}
                style={{
                  position: "absolute",
                  top: "10px",
                  insetInlineStart: "10px",
                  background: "rgba(11,15,23,0.88)",
                  border: "1px solid rgba(255,255,255,0.25)",
                  color: "#ffffff",
                  borderRadius: "8px",
                  padding: "5px 10px",
                  fontSize: "11px",
                  fontWeight: 700,
                  cursor: "pointer",
                  zIndex: 5,
                }}
              >
                {isHe ? "✕ חזרה לתמונה" : "✕ Back to Cover"}
              </button>
            )}

            {displaySticker && !fullPlayActive && (
              <span style={{ position: "absolute", top: "10px", insetInlineEnd: "10px", background: "#9775fa", color: "#ffffff", borderRadius: "8px", padding: "4px 10px", fontSize: "11px", fontWeight: 800, boxShadow: "0 4px 12px rgba(0,0,0,0.4)", pointerEvents: "none" }}>
                {displaySticker}
              </span>
            )}

            {frames.length > 0 && !fullPlayActive && (
              <span style={{ position: "absolute", top: "10px", insetInlineStart: "10px", background: "rgba(11,15,23,0.78)", color: "#51cf66", borderRadius: "8px", padding: "3px 8px", fontSize: "10.5px", fontWeight: 700, pointerEvents: "none" }}>
                🎬 {elapsedSec}s
              </span>
            )}

            {displayCaption && !fullPlayActive && (
              <div style={{ position: "absolute", insetInline: "12px", ...overlayPosStyle, background: "rgba(11,15,23,0.85)", border: "1px solid rgba(151,117,250,0.35)", borderRadius: "10px", padding: "8px 12px", textAlign: "center", fontSize: "13px", fontWeight: 700, color: "#ffffff", pointerEvents: "none" }}>
                {displayCaption}
              </div>
            )}
          </div>
        )}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: "10px", borderTop: "1px solid rgba(255,255,255,0.08)", paddingTop: "12px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "12px", color: "#7a8699" }}>
          <span style={{ fontWeight: 600 }}>@{post.authorName}</span>
          <span>✓ {post.verifyCount} · 👆 {post.clickCount} · ↗ {post.shareCount}</span>
        </div>

        <div style={{ display: "flex", gap: "8px" }}>
          <a href={post.liveUrl} target="_blank" rel="noopener noreferrer" onClick={() => onClickCta(post.id)} style={{ flex: 1, background: "linear-gradient(135deg, #2481cc, #1c6bb0)", color: "#ffffff", borderRadius: "12px", padding: "12px 16px", textAlign: "center", textDecoration: "none", fontSize: "13.5px", fontWeight: 800, boxShadow: "0 6px 18px rgba(36,129,204,0.35)" }}>
            {post.ctaLabel || (isHe ? meta.ctaHe : meta.ctaEn)}
          </a>
          {(slide0?.fx || slide0?.voiceDataUrl) && (
            <button type="button" onClick={handleToggleAudio} style={{ background: audioPlaying ? "#51cf66" : "rgba(151,117,250,0.18)", border: "1px solid rgba(151,117,250,0.4)", color: audioPlaying ? "#0b0f17" : "#e6edf7", borderRadius: "12px", padding: "0 14px", fontSize: "14px", fontWeight: 800, cursor: "pointer" }} title={isHe ? "השמעת סאונד/קריינות" : "Play Audio"}>
              {audioPlaying ? "⏹" : "🔊"}
            </button>
          )}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "6px" }}>
          <button type="button" onClick={() => onVerify(post.id)} style={{ background: "rgba(81,207,102,0.14)", border: "1px solid rgba(81,207,102,0.3)", color: "#51cf66", borderRadius: "10px", padding: "8px 4px", fontSize: "12px", fontWeight: 700, cursor: "pointer" }}>
            ✓ {isHe ? "אימות" : "Verify"}
          </button>
          <button type="button" onClick={handleWhatsAppShare} style={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.1)", color: "#e6edf7", borderRadius: "10px", padding: "8px 4px", fontSize: "12px", fontWeight: 600, cursor: "pointer" }}>
            WhatsApp
          </button>
          <button type="button" onClick={handleCopyShare} style={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.1)", color: "#e6edf7", borderRadius: "10px", padding: "8px 4px", fontSize: "12px", fontWeight: 600, cursor: "pointer" }}>
            {copied ? (isHe ? "✓ הועתק" : "✓ Copied") : (isHe ? "העתק פוסט" : "Copy Post")}
          </button>
          <button type="button" onClick={() => setFeedbackOpen((v) => !v)} style={{ background: "rgba(151,117,250,0.16)", border: "1px solid rgba(151,117,250,0.35)", color: "#9775fa", borderRadius: "10px", padding: "8px 4px", fontSize: "12px", fontWeight: 700, cursor: "pointer" }}>
            💬 {post.feedbacks.length}
          </button>
        </div>

        {isAdminMode && (
          <div style={{ display: "flex", gap: "6px", background: "rgba(252,196,25,0.08)", border: "1px solid rgba(252,196,25,0.28)", borderRadius: "10px", padding: "8px" }}>
            {onTogglePin && (
              <button type="button" onClick={() => onTogglePin(post.id)} style={{ flex: 1, background: "#1e293b", border: "none", borderRadius: "8px", padding: "6px", color: "#fcc419", fontSize: "11.5px", fontWeight: 700, cursor: "pointer" }}>
                {post.pinnedByAdmin ? (isHe ? "הסר הצמדה" : "Unpin") : (isHe ? "📌 הצמד" : "📌 Pin")}
              </button>
            )}
            {onDelete && (
              <button type="button" onClick={() => onDelete(post.id)} style={{ background: "rgba(255,107,107,0.2)", border: "none", borderRadius: "8px", padding: "6px 12px", color: "#ff6b6b", fontSize: "11.5px", fontWeight: 700, cursor: "pointer" }}>
                🗑️ {isHe ? "מחק" : "Delete"}
              </button>
            )}
          </div>
        )}

        {feedbackOpen && (
          <div style={{ display: "flex", flexDirection: "column", gap: "10px", background: "#0b0f17", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "14px", padding: "12px" }}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
              {chips.map((ch) => (
                <button key={ch.text} type="button" onClick={() => onAddFeedback(post.id, ch.badge, ch.text)} style={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.08)", color: "#b8c1cf", borderRadius: "8px", padding: "6px 10px", fontSize: "11.5px", cursor: "pointer" }}>
                  {ch.badge} {ch.text}
                </button>
              ))}
            </div>
            <div style={{ display: "flex", gap: "6px" }}>
              <input value={customFeedback} onChange={(e) => setCustomFeedback(e.target.value)} placeholder={isHe ? "הוסף פידבק לתיק העבודות..." : "Add quick review..."} style={{ flex: 1, background: "#131a26", border: "1px solid rgba(255,255,255,0.12)", borderRadius: "10px", padding: "8px 10px", color: "#ffffff", fontSize: "12px", outline: "none" }} />
              <button type="button" onClick={() => { if (!customFeedback.trim()) return; onAddFeedback(post.id, "⭐", customFeedback.trim()); setCustomFeedback(""); }} style={{ background: "#9775fa", border: "none", borderRadius: "10px", padding: "8px 14px", color: "#ffffff", fontSize: "12px", fontWeight: 700, cursor: "pointer" }}>
                {isHe ? "שלח" : "Post"}
              </button>
            </div>
            {post.feedbacks.length > 0 && (
              <div style={{ display: "flex", flexDirection: "column", gap: "6px", maxHeight: "120px", overflowY: "auto" }}>
                {post.feedbacks.map((fb) => (
                  <div key={fb.id} style={{ background: "#131a26", borderRadius: "8px", padding: "8px 10px", fontSize: "12px", color: "#b8c1cf" }}>
                    <strong style={{ color: "#ffffff" }}>{fb.badge} {fb.author}: </strong>
                    <span>{fb.text}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </article>
  );
}