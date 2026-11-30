"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  BENTO_PRESETS,
  DecodedBentoPost,
  buildBentoBackdropArt,
  buildViralShareKit,
  playBentoFx,
  resolveCleanMediaEmbed,
} from "@/lib/bento-feed-engine";

interface BentoShowcaseCardProps {
  post: DecodedBentoPost;
  isHe: boolean;
  onVerifyBoost?: (postId: string) => void;
  onCloneTemplate?: (post: DecodedBentoPost) => void;
  onAddFeedback?: (postId: string, note: string) => void;
}

export default function BentoShowcaseCard({
  post,
  isHe,
  onVerifyBoost,
  onCloneTemplate,
  onAddFeedback,
}: BentoShowcaseCardProps) {
  const preset = BENTO_PRESETS[post.spec.preset] || BENTO_PRESETS.ai_build;
  const frames = post.spec.frames || [];
  const hasSlides = frames.length > 0;

  const [slideIdx, setSlideIdx] = useState(0);
  const [soundOn, setSoundOn] = useState(false);
  const [ytFailed, setYtFailed] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [noteInput, setNoteInput] = useState("");
  const [copied, setCopied] = useState(false);
  const [feedUrl, setFeedUrl] = useState("https://tanami360.com");
  const voiceAudioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setFeedUrl(`${window.location.origin}/feed`);
    }
  }, []);

  useEffect(() => {
    if (!hasSlides || frames.length <= 1) return;
    const current = frames.at(slideIdx) || frames.at(0);
    const ms = Math.max(2000, (current?.durationSec || 4) * 1000);
    const timer = window.setTimeout(() => {
      setSlideIdx((prev) => (prev + 1) % frames.length);
    }, ms);
    return () => window.clearTimeout(timer);
  }, [hasSlides, frames, slideIdx]);

  useEffect(() => {
    if (!soundOn || !hasSlides) return;
    const current = frames.at(slideIdx);
    if (!current) return;
    if (current.fxId) playBentoFx(current.fxId);
    if (voiceAudioRef.current) {
      voiceAudioRef.current.pause();
      voiceAudioRef.current = null;
    }
    if (current.voiceDataUrl) {
      const a = new Audio(current.voiceDataUrl);
      voiceAudioRef.current = a;
      a.play().catch(() => {});
    }
    return () => {
      if (voiceAudioRef.current) {
        voiceAudioRef.current.pause();
      }
    };
  }, [slideIdx, soundOn, hasSlides, frames]);

  const activeFrame = hasSlides ? frames.at(slideIdx) || frames.at(0) : null;
  const displayImage =
    (activeFrame?.imageUrl && !activeFrame.imageUrl.startsWith("/api/og") ? activeFrame.imageUrl : "") ||
    (post.spec.imageUrl && !post.spec.imageUrl.startsWith("/api/og") ? post.spec.imageUrl : "") ||
    buildBentoBackdropArt(post.spec.preset);

  const media = resolveCleanMediaEmbed(post.spec.videoUrl);
  const shareKit = buildViralShareKit(post, feedUrl, isHe);

  const handleCopyShare = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(shareKit.copyText).catch(() => {});
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleSendNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteInput.trim() || !onAddFeedback) return;
    onAddFeedback(post.id, noteInput.trim());
    setNoteInput("");
  };
  return (
    <article
      dir={isHe ? "rtl" : "ltr"}
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        background: "linear-gradient(160deg, rgba(15,23,42,0.92), rgba(9,13,24,0.96))",
        border: post.isFeatured ? `1px solid ${preset.accent}88` : "1px solid rgba(51,65,85,0.65)",
        borderRadius: "20px",
        overflow: "hidden",
        boxShadow: post.isFeatured ? `0 12px 36px ${preset.accent}22` : "0 10px 28px rgba(0,0,0,0.35)",
      }}
    >
      <div style={{ position: "relative", width: "100%", height: "220px", background: "#050811", overflow: "hidden", flexShrink: 0 }}>
        {media.kind === "youtube" && !ytFailed ? (
          <iframe
            src={media.url}
            title={post.project_title} referrerPolicy="strict-origin-when-cross-origin"
            onError={() => setYtFailed(true)}
            style={{ width: "100%", height: "100%", border: 0 }}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : media.kind === "mp4" ? (
          <video src={media.url} controls playsInline style={{ width: "100%", height: "100%", objectFit: "contain", background: "#050811" }} />
        ) : (
          <>
            <img src={displayImage} alt="" aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", filter: "blur(22px) brightness(0.45)", transform: "scale(1.15)" }} />
            <img src={displayImage} alt="" style={{ position: "relative", width: "100%", height: "100%", objectFit: "contain", zIndex: 1 }} />
            {ytFailed && post.spec.videoUrl && (
              <a href={post.spec.videoUrl} target="_blank" rel="noopener noreferrer" style={{ position: "absolute", top: "10px", insetInlineEnd: "10px", zIndex: 3, background: "rgba(15,23,42,0.88)", color: "#fbbf24", border: "1px solid #fbbf2455", padding: "4px 10px", borderRadius: "999px", fontSize: "0.75rem", textDecoration: "none", fontWeight: 700 }}>
                {isHe ? "▶ צפה ב-YouTube" : "▶ Watch on YouTube"}
              </a>
            )}
          </>
        )}

        <div style={{ position: "absolute", top: "10px", insetInlineStart: "10px", zIndex: 2, display: "flex", gap: "6px", flexWrap: "wrap" }}>
          <span style={{ background: "rgba(9,13,24,0.85)", color: preset.accent, border: `1px solid ${preset.accent}55`, padding: "3px 10px", borderRadius: "999px", fontSize: "0.74rem", fontWeight: 700 }}>
            {preset.badgeHe}
          </span>
          {post.price_badge && (
            <span style={{ background: preset.accent, color: "#090d16", padding: "3px 10px", borderRadius: "999px", fontSize: "0.74rem", fontWeight: 800 }}>
              {post.price_badge}
            </span>
          )}
        </div>

        {hasSlides && (
          <div style={{ position: "absolute", bottom: "8px", insetInlineStart: "10px", insetInlineEnd: "10px", zIndex: 3, display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px", background: "rgba(9,13,24,0.82)", padding: "5px 10px", borderRadius: "10px", backdropFilter: "blur(6px)" }}>
            <span style={{ color: "#f8fafc", fontSize: "0.78rem", fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {activeFrame?.caption || `${slideIdx + 1}/${frames.length}`}
            </span>
            <div style={{ display: "flex", alignItems: "center", gap: "6px", flexShrink: 0 }}>
              <button type="button" onClick={() => setSoundOn((s) => !s)} style={{ background: soundOn ? preset.accent : "#1e293b", color: soundOn ? "#090d16" : "#f8fafc", border: 0, borderRadius: "7px", padding: "2px 8px", fontSize: "0.75rem", fontWeight: 700, cursor: "pointer" }}>
                {soundOn ? "🔊" : "🔇"}
              </button>
              <span style={{ color: "#94a3b8", fontSize: "0.72rem" }}>{slideIdx + 1}/{frames.length}</span>
            </div>
          </div>
        )}
      </div>

      <div style={{ display: "flex", flexDirection: "column", flex: 1, padding: "16px", gap: "10px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.78rem", color: "#94a3b8" }}>
          <span>@{post.author_name}</span>
          <span>⚡ {post.boost_credits}</span>
        </div>

        <h3 style={{ margin: 0, fontSize: "1.05rem", fontWeight: 800, color: "#f8fafc", lineHeight: 1.35 }}>
          {post.project_title}
        </h3>

        <p style={{ margin: 0, fontSize: "0.86rem", color: "#cbd5e1", lineHeight: 1.5, display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden", minHeight: "3.9em" }}>
          {post.cleanSummary || (isHe ? "תבנית פעילה ומאומתת בקהילת ProofCraft." : "Verified active template on ProofCraft.")}
        </p>

        <div style={{ marginTop: "auto", paddingTop: "10px", borderTop: "1px solid rgba(51,65,85,0.45)", display: "flex", flexDirection: "column", gap: "8px" }}>
          <a href={post.live_url} target="_blank" rel="noopener noreferrer" style={{ display: "block", textAlign: "center", padding: "10px", borderRadius: "11px", background: preset.accent, color: "#090d16", fontWeight: 800, fontSize: "0.88rem", textDecoration: "none" }}>
            {post.spec.ctaLabel || (isHe ? preset.defaultCtaHe : preset.defaultCtaEn)} ↗
          </a>

          <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center" }}>
            <button type="button" onClick={() => onVerifyBoost && onVerifyBoost(post.id)} style={{ padding: "5px 9px", borderRadius: "8px", background: "rgba(52,211,153,0.14)", color: "#34d399", border: "1px solid rgba(52,211,153,0.3)", fontSize: "0.76rem", fontWeight: 700, cursor: "pointer" }}>
              {isHe ? "✓ אמת (+2)" : "✓ Verify (+2)"}
            </button>
            <button type="button" onClick={() => onCloneTemplate && onCloneTemplate(post)} style={{ padding: "5px 9px", borderRadius: "8px", background: "#1e293b", color: "#e2e8f0", border: "1px solid #334155", fontSize: "0.76rem", cursor: "pointer" }}>
              {isHe ? "📋 שכפל" : "📋 Clone"}
            </button>
            <button type="button" onClick={() => setShowComments((s) => !s)} style={{ padding: "5px 9px", borderRadius: "8px", background: "#1e293b", color: "#e2e8f0", border: "1px solid #334155", fontSize: "0.76rem", cursor: "pointer" }}>
              💬 {(post.spec.feedbackNotes || []).length}
            </button>
            <a href={shareKit.whatsappUrl} target="_blank" rel="noopener noreferrer" title="WhatsApp" style={{ padding: "5px 8px", borderRadius: "8px", background: "#064e3b", color: "#6ee7b7", fontSize: "0.76rem", textDecoration: "none" }}>WA</a>
            <button type="button" onClick={handleCopyShare} style={{ padding: "5px 8px", borderRadius: "8px", background: "#1e293b", color: "#94a3b8", border: "1px solid #334155", fontSize: "0.75rem", cursor: "pointer" }}>
              {copied ? "✓" : "🔗"}
            </button>
          </div>

          {showComments && (
            <div style={{ marginTop: "6px", padding: "8px", borderRadius: "10px", background: "#0f172a", border: "1px solid #1e293b" }}>
              <div style={{ maxHeight: "90px", overflowY: "auto", display: "grid", gap: "4px", marginBottom: "6px" }}>
                {(post.spec.feedbackNotes || []).map((n, i) => (
                  <div key={i} style={{ fontSize: "0.75rem", color: "#cbd5e1" }}>
                    <strong style={{ color: preset.accent }}>{n.author}: </strong>{n.text}
                  </div>
                ))}
              </div>
              <form onSubmit={handleSendNote} style={{ display: "flex", gap: "6px" }}>
                <input value={noteInput} onChange={(e) => setNoteInput(e.target.value)} placeholder={isHe ? "הוסף פידבק..." : "Add feedback..."} style={{ flex: 1, padding: "5px 8px", borderRadius: "7px", background: "#1e293b", border: "1px solid #334155", color: "#fff", fontSize: "0.76rem" }} />
                <button type="submit" style={{ padding: "5px 10px", borderRadius: "7px", background: preset.accent, color: "#090d16", fontWeight: 700, border: 0, fontSize: "0.76rem", cursor: "pointer" }}>+</button>
              </form>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}