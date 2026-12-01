"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  BENTO_PRESETS,
  BentoCardSpec,
  BentoPresetId,
  BentoSlideFrame,
  BentoSoundFx,
  DecodedBentoPost,
  STUDIO_BACKGROUNDS,
  STUDIO_CAPTION_PACKS,
  encodeBentoSummary,
  playBentoFx,
  resolveCleanMediaEmbed,
} from "@/lib/bento-feed-engine";

export interface AffiliateQuickItem {
  id: string;
  title: string;
  url: string;
  summary?: string;
}

export interface BentoCardBuilderProps {
  isHe: boolean;
  isOpen?: boolean;
  editingPost?: DecodedBentoPost | null;
  initialPost?: DecodedBentoPost | null;
  userId?: string | null;
  userName?: string;
  userPostCount?: number;
  affiliateLinks?: AffiliateQuickItem[];
  onSaved: (payload: {
    id?: string;
    author_name: string;
    project_title: string;
    live_url: string;
    summary: string;
    post_type: string;
    price_badge: string | null;
  }) => Promise<void> | void;
  onCancel?: () => void;
  onClose?: () => void;
  onNotify?: (msg: string) => void;
}

export default function BentoCardBuilder({
  isHe,
  isOpen = true,
  editingPost,
  initialPost,
  userName,
  affiliateLinks = [],
  onSaved,
  onCancel,
  onClose,
  onNotify,
}: BentoCardBuilderProps) {
  const activeEdit = editingPost ?? initialPost ?? null;
  const handleDismiss = onCancel ?? onClose ?? (() => {});

  const [authorName, setAuthorName] = useState(activeEdit?.author_name || userName || "");
  const [title, setTitle] = useState(activeEdit?.project_title || "");
  const [liveUrl, setLiveUrl] = useState(activeEdit?.live_url || "");
  const [summary, setSummary] = useState(activeEdit?.cleanSummary || "");
  const [priceBadge, setPriceBadge] = useState(activeEdit?.price_badge || "");
  const [preset, setPreset] = useState<BentoPresetId>(activeEdit?.spec.preset || "ai_build");
  const [imageUrl, setImageUrl] = useState(activeEdit?.spec.imageUrl || "");
  const [videoUrl, setVideoUrl] = useState(activeEdit?.spec.videoUrl || "");
  const [videoOverlayText, setVideoOverlayText] = useState("");
  const [videoSticker, setVideoSticker] = useState("");
  const [ctaLabel, setCtaLabel] = useState(
    activeEdit?.spec.ctaLabel || (isHe ? BENTO_PRESETS.ai_build.defaultCtaHe : BENTO_PRESETS.ai_build.defaultCtaEn)
  );
  const [frames, setFrames] = useState<BentoSlideFrame[]>(activeEdit?.spec.frames || []);
  const [previewIdx, setPreviewIdx] = useState(0);
  const [previewPlaying, setPreviewPlaying] = useState(false);
  const [recordingIdx, setRecordingIdx] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    if (!activeEdit) {
      setCtaLabel(isHe ? BENTO_PRESETS[preset].defaultCtaHe : BENTO_PRESETS[preset].defaultCtaEn);
    }
  }, [preset, isHe, activeEdit]);

  useEffect(() => {
    if (!previewPlaying || frames.length === 0) return;
    const cur = frames.at(previewIdx) || frames.at(0);
    if (cur?.fxId) playBentoFx(cur.fxId);
    if (cur?.voiceDataUrl) new Audio(cur.voiceDataUrl).play().catch(() => {});
    const t = window.setTimeout(() => {
      setPreviewIdx((p) => (p + 1) % frames.length);
    }, Math.max(2000, (cur?.durationSec || 4) * 1000));
    return () => window.clearTimeout(t);
  }, [previewPlaying, previewIdx, frames]);

  const makeBgDataUrl = (bgKey: string) => {
    const bg = STUDIO_BACKGROUNDS[bgKey] || STUDIO_BACKGROUNDS.cyber_navy;
    const c1 = bgKey === "royal_gold" ? "#d97706" : bgKey === "emerald_pro" ? "#10b981" : bgKey === "neon_violet" ? "#8b5cf6" : bgKey === "crimson_alert" ? "#ef4444" : "#0284c7";
    const svg = `<svg xmlns="http://w3.org" width="800" height="450"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#090d16"/><stop offset="100%" stop-color="${c1}"/></linearGradient></defs><rect width="800" height="450" fill="url(#g)"/></svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  };

  const compressLocalImage = (file: File, cb: (dataUrl: string) => void) => {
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
          cb(canvas.toDataURL("image/jpeg", 0.65));
        }
      };
      img.src = String(reader.result || "");
    };
    reader.readAsDataURL(file);
  };

  const addSlideFrame = (presetBg = "cyber_navy", presetCaption = "") => {
    if (frames.length >= 6) return;
    setFrames((prev) => [
      ...prev,
      { imageUrl: makeBgDataUrl(presetBg), caption: presetCaption, durationSec: 4, fxId: "whoosh", voiceDataUrl: "" },
    ]);
  };

  const updateFrame = (idx: number, patch: Partial<BentoSlideFrame>) => {
    setFrames((prev) => prev.map((f, i) => (i === idx ? { ...f, ...patch } : f)));
  };

  const removeFrame = (idx: number) => {
    setFrames((prev) => prev.filter((_, i) => i !== idx));
    setPreviewIdx(0);
  };

  const toggleVoiceRecord = async (idx: number) => {
    if (recordingIdx === idx && recorderRef.current) {
      recorderRef.current.stop();
      setRecordingIdx(null);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      chunksRef.current = [];
      mr.ondataavailable = (ev) => { if (ev.data.size > 0) chunksRef.current.push(ev.data); };
      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        const fr = new FileReader();
        fr.onloadend = () => updateFrame(idx, { voiceDataUrl: String(fr.result || "") });
        fr.readAsDataURL(blob);
        stream.getTracks().forEach((t) => t.stop());
      };
      recorderRef.current = mr;
      mr.start();
      setRecordingIdx(idx);
    } catch {
      setErrorMsg(isHe ? "אין גישה למיקרופון בדפדפן" : "Microphone access denied");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !liveUrl.trim()) {
      setErrorMsg(isHe ? "יש למלא כותרת וקישור יעד" : "Title and target URL are required");
      return;
    }
    setSaving(true);
    setErrorMsg("");
    try {
      const mergedFrames = [...frames];
      if (videoOverlayText.trim() || videoSticker.trim()) {
        mergedFrames.unshift({
          imageUrl: imageUrl || makeBgDataUrl("cyber_navy"),
          caption: [videoSticker.trim(), videoOverlayText.trim()].filter(Boolean).join(" • "),
          durationSec: 4,
          fxId: "chime",
          voiceDataUrl: "",
        });
      }
      const spec: BentoCardSpec = {
        preset,
        imageUrl,
        videoUrl,
        ctaLabel,
        sourceModule: activeEdit?.spec.sourceModule || "external",
        frames: mergedFrames.slice(0, 6).filter((f) => f.imageUrl.trim() || f.caption.trim()),
        feedbackNotes: activeEdit?.spec.feedbackNotes || [],
      };
      const encodedSummary = encodeBentoSummary(summary, spec);
      const postType = preset === "hot_deal" ? "verified_deal" : preset === "content_pack" ? "deal_bundle" : "build_proof";
      await onSaved({
        id: activeEdit?.id,
        author_name: authorName.trim() || (isHe ? "יוצר מאומת" : "Verified Builder"),
        project_title: title.trim(),
        live_url: liveUrl.trim(),
        summary: encodedSummary,
        post_type: postType,
        price_badge: priceBadge.trim() || videoSticker.trim() || null,
      });
      if (onNotify) onNotify(isHe ? "הכרטיס נשמר בהצלחה!" : "Card saved!");
    } finally {
      setSaving(false);
    }
  };
  if (!isOpen) return null;
  const mediaPreview = resolveCleanMediaEmbed(videoUrl);
  const accent = BENTO_PRESETS[preset].accent;
  const durations = Array.of(2, 3, 4, 6, 8);
  const activePreviewFrame = frames.at(previewIdx) || frames.at(0);

  return (
    <form onSubmit={handleSubmit} dir={isHe ? "rtl" : "ltr"} style={{ background: "linear-gradient(145deg, rgba(15,23,42,0.97), rgba(9,13,24,0.99))", border: `1px solid ${accent}66`, borderRadius: "20px", padding: "20px", marginBottom: "24px", boxShadow: "0 20px 50px rgba(0,0,0,0.5)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px", flexWrap: "wrap", gap: "10px" }}>
        <h3 style={{ margin: 0, fontSize: "1.15rem", fontWeight: 800, color: "#f8fafc" }}>
          {activeEdit ? (isHe ? "✏️ עריכת כרטיס ותבנית" : "✏️ Edit Card & Template") : (isHe ? "🎬 אולפן יצירת סרטון וכרטיס שיווק מאפס" : "🎬 Scratch Video & Marketing Card Studio")}
        </h3>
        <button type="button" onClick={handleDismiss} style={{ background: "transparent", border: "1px solid #334155", color: "#94a3b8", borderRadius: "10px", padding: "6px 12px", cursor: "pointer" }}>{isHe ? "סגור" : "Close"}</button>
      </div>

      {affiliateLinks.length > 0 && (
        <div style={{ marginBottom: "12px", padding: "10px", borderRadius: "12px", background: "rgba(251,191,36,0.08)", border: "1px solid rgba(251,191,36,0.25)" }}>
          <div style={{ fontSize: "0.8rem", color: "#fbbf24", fontWeight: 700, marginBottom: "6px" }}>{isHe ? "⚡ ייבוא מהיר מקישורי השותפים:" : "⚡ Quick Import Affiliate:"}</div>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            {affiliateLinks.slice(0, 5).map((item) => (
              <button key={item.id} type="button" onClick={() => { setPreset("hot_deal"); setTitle(item.title); setLiveUrl(item.url); if (item.summary) setSummary(item.summary); }} style={{ fontSize: "0.78rem", padding: "5px 10px", borderRadius: "8px", background: "#1e293b", color: "#f8fafc", border: "1px solid #475569", cursor: "pointer" }}>+ {item.title}</button>
            ))}
          </div>
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: "8px", marginBottom: "12px" }}>
        {(Object.keys(BENTO_PRESETS) as BentoPresetId[]).map((pid) => {
          const p = BENTO_PRESETS[pid];
          const active = preset === pid;
          return (
            <button key={pid} type="button" onClick={() => setPreset(pid)} style={{ padding: "9px", borderRadius: "12px", border: active ? `2px solid ${p.accent}` : "1px solid #1e293b", background: active ? `${p.accent}18` : "rgba(15,23,42,0.7)", color: "#f8fafc", textAlign: "start", cursor: "pointer", fontWeight: active ? 700 : 500, fontSize: "0.82rem" }}>
              {isHe ? p.labelHe : p.labelEn}
            </button>
          );
        })}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "10px", marginBottom: "10px" }}>
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={isHe ? "כותרת הכרטיס / ההצעה *" : "Card Title *"} style={{ padding: "10px 12px", borderRadius: "10px", background: "#0f172a", border: "1px solid #334155", color: "#fff" }} />
        <input value={liveUrl} onChange={(e) => setLiveUrl(e.target.value)} placeholder={isHe ? "קישור יעד (https://...) *" : "Target URL *"} style={{ padding: "10px 12px", borderRadius: "10px", background: "#0f172a", border: "1px solid #334155", color: "#fff" }} />
        <input value={authorName} onChange={(e) => setAuthorName(e.target.value)} placeholder={isHe ? "שם המפרסם / מותג" : "Author / Brand"} style={{ padding: "10px 12px", borderRadius: "10px", background: "#0f172a", border: "1px solid #334155", color: "#fff" }} />
        <input value={ctaLabel} onChange={(e) => setCtaLabel(e.target.value)} placeholder={isHe ? "טקסט כפתור פעולה (CTA)" : "CTA Button Text"} style={{ padding: "10px 12px", borderRadius: "10px", background: "#0f172a", border: "1px solid #334155", color: "#fff" }} />
      </div>

      <textarea value={summary} onChange={(e) => setSummary(e.target.value)} rows={2} placeholder={isHe ? "תיאור שיווקי קצר..." : "Short description..."} style={{ width: "100%", padding: "10px 12px", borderRadius: "10px", background: "#0f172a", border: "1px solid #334155", color: "#fff", marginBottom: "12px" }} />

      <div style={{ padding: "12px", borderRadius: "14px", background: "rgba(15,23,42,0.85)", border: "1px solid #334155", marginBottom: "14px" }}>
        <div style={{ fontSize: "0.86rem", fontWeight: 800, color: "#38bdf8", marginBottom: "8px" }}>
          {isHe ? "🎥 מצב 1: סרטון YouTube / MP4 + שכבת-על של כתוביות ומדבקות" : "🎥 Mode 1: YouTube / MP4 Video + Caption & Sticker Overlay"}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "8px", marginBottom: "8px" }}>
          <input value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} placeholder={isHe ? "קישור YouTube / Shorts / Vimeo / MP4" : "YouTube / Shorts / Vimeo / MP4 URL"} style={{ padding: "8px 10px", borderRadius: "9px", background: "#1e293b", border: "1px solid #475569", color: "#fff", fontSize: "0.84rem" }} />
          <input value={videoOverlayText} onChange={(e) => setVideoOverlayText(e.target.value)} placeholder={isHe ? "כתובית שיווקית שתוצג מעל הסרטון..." : "Overlay caption on top of video..."} style={{ padding: "8px 10px", borderRadius: "9px", background: "#1e293b", border: "1px solid #475569", color: "#fff", fontSize: "0.84rem" }} />
          <input value={videoSticker} onChange={(e) => { setVideoSticker(e.target.value); setPriceBadge(e.target.value); }} placeholder={isHe ? "מדבקה זוהרת (למשל: 🔥 מבצע השקה)" : "Glowing Sticker (e.g. 🔥 Hot Launch)"} style={{ padding: "8px 10px", borderRadius: "9px", background: "#1e293b", border: "1px solid #475569", color: "#fff", fontSize: "0.84rem" }} />
        </div>

        {mediaPreview.kind === "youtube" && (
          <div style={{ position: "relative", borderRadius: "12px", overflow: "hidden", border: "1px solid #475569", background: "#020617", height: "210px" }}>
            <iframe src={mediaPreview.url} title="YouTube Preview" referrerPolicy="strict-origin-when-cross-origin" style={{ width: "100%", height: "100%", border: 0 }} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
            {videoSticker && (
              <span style={{ position: "absolute", top: "10px", insetInlineEnd: "10px", background: accent, color: "#090d16", padding: "4px 12px", borderRadius: "999px", fontWeight: 900, fontSize: "0.8rem", boxShadow: "0 4px 14px rgba(0,0,0,0.5)", pointerEvents: "none" }}>
                {videoSticker}
              </span>
            )}
            {videoOverlayText && (
              <div style={{ position: "absolute", bottom: "12px", insetInlineStart: "12px", insetInlineEnd: "12px", background: "rgba(9,13,24,0.88)", color: "#f8fafc", padding: "8px 14px", borderRadius: "10px", border: `1px solid ${accent}66`, fontWeight: 700, fontSize: "0.88rem", textAlign: "center", pointerEvents: "none" }}>
                {videoOverlayText}
              </div>
            )}
          </div>
        )}
      </div>
      <div style={{ padding: "14px", borderRadius: "14px", background: "rgba(30,41,59,0.45)", border: "1px solid #334155", marginBottom: "14px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px", flexWrap: "wrap", gap: "8px" }}>
          <strong style={{ color: "#e2e8f0", fontSize: "0.92rem" }}>
            {isHe ? `✨ מצב 2: יצירת סרטון שקופיות מאפס (רקעים, כתוביות מובנות וקול — ${frames.length}/6)` : `✨ Mode 2: Create Video from Scratch (${frames.length}/6)`}
          </strong>
          <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
            {frames.length > 0 && (
              <button type="button" onClick={() => setPreviewPlaying((p) => !p)} style={{ padding: "6px 12px", borderRadius: "9px", background: previewPlaying ? "#ef4444" : "#10b981", color: "#fff", fontWeight: 800, border: 0, cursor: "pointer", fontSize: "0.8rem" }}>
                {previewPlaying ? (isHe ? "⏹ עצור תצוגה" : "⏹ Stop") : (isHe ? "▶ נגן תצוגה מקדימה" : "▶ Play Preview")}
              </button>
            )}
            {frames.length < 6 && (
              <button type="button" onClick={() => addSlideFrame("cyber_navy", "")} style={{ padding: "6px 12px", borderRadius: "9px", background: accent, color: "#090d16", fontWeight: 800, border: 0, cursor: "pointer", fontSize: "0.8rem" }}>
                {isHe ? "+ הוסף שקופית חדשה" : "+ Add Slide"}
              </button>
            )}
          </div>
        </div>

        <div style={{ marginBottom: "10px" }}>
          <div style={{ fontSize: "0.76rem", color: "#94a3b8", marginBottom: "5px" }}>{isHe ? "🎯 הוסף שקופית מוכנה בלחיצה לכל מטרה:" : "🎯 Quick Add Ready Slide by Goal:"}</div>
          <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
            {STUDIO_CAPTION_PACKS.map((cp, i) => (
              <button key={i} type="button" onClick={() => { addSlideFrame(i === 1 ? "royal_gold" : i === 2 ? "neon_violet" : "cyber_navy", isHe ? cp.textHe : cp.textEn); if (!priceBadge) setPriceBadge(cp.stickerHe); }} style={{ padding: "5px 10px", borderRadius: "8px", background: "#0f172a", color: "#e2e8f0", border: "1px solid #334155", fontSize: "0.76rem", cursor: "pointer" }}>
                {isHe ? cp.tagHe : cp.tagEn}
              </button>
            ))}
          </div>
        </div>

        {activePreviewFrame && (
          <div style={{ position: "relative", height: "190px", borderRadius: "12px", overflow: "hidden", marginBottom: "12px", border: `1px solid ${accent}66`, background: "#050811" }}>
            <img src={activePreviewFrame.imageUrl} alt="" style={{ width: "100%", height: "100%", objectFit: "contain" }} />
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", padding: "16px", background: "rgba(0,0,0,0.28)" }}>
              <div style={{ background: "rgba(9,13,24,0.85)", color: "#fff", padding: "10px 18px", borderRadius: "12px", border: `1px solid ${accent}88`, fontWeight: 800, fontSize: "1rem", textAlign: "center", maxWidth: "88%" }}>
                {activePreviewFrame.caption || (isHe ? "הקלד כתובית לשקופית למטה..." : "Enter slide caption below...")}
              </div>
            </div>
            <span style={{ position: "absolute", top: "8px", insetInlineStart: "10px", background: "rgba(9,13,24,0.8)", color: accent, padding: "2px 8px", borderRadius: "8px", fontSize: "0.74rem", fontWeight: 700 }}>
              {isHe ? `תצוגה מקדימה: שקופית ${previewIdx + 1}/${frames.length}` : `Preview: ${previewIdx + 1}/${frames.length}`}
            </span>
          </div>
        )}

        <div style={{ display: "grid", gap: "10px" }}>
          {frames.map((fr, idx) => (
            <div key={idx} style={{ padding: "10px", borderRadius: "12px", background: "#0f172a", border: "1px solid #1e293b", display: "grid", gap: "8px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "6px", flexWrap: "wrap" }}>
                <span style={{ color: accent, fontWeight: 800, fontSize: "0.82rem" }}>#{idx + 1}</span>
                <select onChange={(e) => { if (e.target.value) updateFrame(idx, { imageUrl: makeBgDataUrl(e.target.value) }); }} defaultValue="" style={{ padding: "5px 8px", borderRadius: "8px", background: "#1e293b", border: "1px solid #475569", color: "#fbbf24", fontSize: "0.78rem" }}>
                  <option value="">{isHe ? "🎨 בחר רקע מובנה..." : "🎨 Built-in Background..."}</option>
                  {Object.keys(STUDIO_BACKGROUNDS).map((k) => (
                    <option key={k} value={k}>{isHe ? STUDIO_BACKGROUNDS[k].labelHe : STUDIO_BACKGROUNDS[k].labelEn}</option>
                  ))}
                </select>
                <input value={fr.imageUrl.startsWith("data:") ? "" : fr.imageUrl} onChange={(e) => updateFrame(idx, { imageUrl: e.target.value })} placeholder={isHe ? "או הדבק קישור תמונה..." : "Or paste image URL..."} style={{ flex: 1, minWidth: "140px", padding: "6px 10px", borderRadius: "8px", background: "#1e293b", border: "1px solid #334155", color: "#fff", fontSize: "0.8rem" }} />
                <input type="file" accept="image/*" onChange={(e) => { const f = e.target.files?.item(0); if (f) compressLocalImage(f, (url) => updateFrame(idx, { imageUrl: url })); }} style={{ fontSize: "0.72rem", color: "#94a3b8", maxWidth: "135px" }} />
                <button type="button" onClick={() => removeFrame(idx)} style={{ background: "rgba(239,68,68,0.15)", color: "#f87171", border: "1px solid rgba(239,68,68,0.3)", borderRadius: "8px", padding: "4px 8px", cursor: "pointer", fontSize: "0.78rem" }}>✕</button>
              </div>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
                <input value={fr.caption} onChange={(e) => { updateFrame(idx, { caption: e.target.value }); setPreviewIdx(idx); }} placeholder={isHe ? "כתובית מסונכרנת לשקופית..." : "Synced caption..."} style={{ flex: 2, minWidth: "170px", padding: "6px 10px", borderRadius: "8px", background: "#1e293b", border: "1px solid #334155", color: "#fff", fontSize: "0.82rem" }} />
                <select value={fr.durationSec} onChange={(e) => updateFrame(idx, { durationSec: Number(e.target.value) })} style={{ padding: "6px 8px", borderRadius: "8px", background: "#1e293b", border: "1px solid #334155", color: "#fff", fontSize: "0.8rem" }}>
                  {durations.map((sec) => (<option key={sec} value={sec}>{sec}s</option>))}
                </select>
                <select value={fr.fxId || ""} onChange={(e) => { const v = e.target.value as BentoSoundFx | ""; updateFrame(idx, { fxId: v }); if (v) playBentoFx(v); }} style={{ padding: "6px 8px", borderRadius: "8px", background: "#1e293b", border: "1px solid #334155", color: "#fff", fontSize: "0.8rem" }}>
                  <option value="">{isHe ? "ללא אפקט" : "No FX"}</option>
                  <option value="whoosh">Whoosh</option>
                  <option value="pop">Pop</option>
                  <option value="chime">Chime</option>
                  <option value="bass_drop">Bass Drop</option>
                  <option value="fanfare">Fanfare</option>
                </select>
                <button type="button" onClick={() => toggleVoiceRecord(idx)} style={{ padding: "6px 10px", borderRadius: "8px", background: recordingIdx === idx ? "#ef4444" : "#1e293b", color: "#fff", border: "1px solid #475569", cursor: "pointer", fontSize: "0.78rem" }}>
                  {recordingIdx === idx ? (isHe ? "⏹ עצור" : "⏹ Stop") : (isHe ? "🎙️ הקלט" : "🎙️ Record")}
                </button>
                {fr.voiceDataUrl && (
                  <>
                    <button type="button" onClick={() => new Audio(fr.voiceDataUrl).play()} style={{ padding: "6px 8px", borderRadius: "8px", background: "#059669", color: "#fff", border: 0, cursor: "pointer", fontSize: "0.76rem" }}>▶</button>
                    <button type="button" onClick={() => updateFrame(idx, { voiceDataUrl: "" })} style={{ padding: "6px 8px", borderRadius: "8px", background: "#334155", color: "#cbd5e1", border: 0, cursor: "pointer", fontSize: "0.76rem" }}>🗑</button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {errorMsg && <div style={{ color: "#f87171", fontSize: "0.85rem", marginBottom: "10px" }}>{errorMsg}</div>}
      <button type="submit" disabled={saving} style={{ width: "100%", padding: "12px", borderRadius: "12px", background: accent, color: "#090d16", fontWeight: 900, fontSize: "0.98rem", border: 0, cursor: "pointer" }}>
        {saving ? (isHe ? "שומר..." : "Saving...") : (isHe ? "🚀 פרסם כרטיס לפיד המקומי" : "🚀 Publish Card to Feed")}
      </button>
    </form>
  );
}