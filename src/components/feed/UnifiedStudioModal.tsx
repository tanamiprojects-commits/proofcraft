"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  ASSET_META,
  GrowthAssetKind,
  OverlayPosition,
  PlatformImportItem,
  SoundFxKey,
  StudioSlide,
  UnifiedGrowthPost,
  loadPlatformImports,
  playStudioSound,
  resolveVideoEmbed,
} from "@/lib/unified-growth-engine";

export interface UnifiedStudioModalProps {
  open: boolean;
  isHe: boolean;
  onClose: () => void;
  onPublish: (post: UnifiedGrowthPost, isEdit: boolean) => void;
  initialImport?: PlatformImportItem | null;
  imports?: PlatformImportItem[];
  editingPost?: UnifiedGrowthPost | null;
}

const STICKERS = ["🔥 VIP", "💎 PRO", "🚀 חדש", "✅ מאומת", "🎁 בונוס", "⚡ מוגבל"];
const FX_OPTIONS: { key: SoundFxKey | ""; labelHe: string; labelEn: string }[] = [
  { key: "", labelHe: "ללא אפקט", labelEn: "No FX" },
  { key: "whoosh", labelHe: "מעבר Whoosh", labelEn: "Whoosh" },
  { key: "pop", labelHe: "קליק Pop", labelEn: "Pop" },
  { key: "chime", labelHe: "פעמון Chime", labelEn: "Chime" },
  { key: "fanfare", labelHe: "פתיח Fanfare", labelEn: "Fanfare" },
];

export default function UnifiedStudioModal({
  open,
  isHe,
  onClose,
  onPublish,
  initialImport,
  imports: externalImports,
  editingPost,
}: UnifiedStudioModalProps) {
  const [imports, setImports] = useState<PlatformImportItem[]>([]);
  const [mediaMode, setMediaMode] = useState<"image" | "video" | "slides">("image");
  const [assetKind, setAssetKind] = useState<GrowthAssetKind>("affiliate_link");
  const [sourceModule, setSourceModule] = useState<"affiliate" | "context_studio" | "portfolio" | "manual">("manual");

  const [authorName] = useState("Tanami360 Creator");
  const [projectTitle, setProjectTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [liveUrl, setLiveUrl] = useState("https://tanami360.com");
  const [priceBadge, setPriceBadge] = useState(isHe ? "🔥 הטבה מאומתת" : "🔥 Verified Offer");
  const [ctaLabel, setCtaLabel] = useState("");

  const [imageUrl, setImageUrl] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [overlayCaption, setOverlayCaption] = useState("");
  const [overlaySticker, setOverlaySticker] = useState("🔥 VIP");
  const [overlayPosition, setOverlayPosition] = useState<OverlayPosition>("bottom");
  const [selectedFx, setSelectedFx] = useState<SoundFxKey | "">("chime");

  const [slides, setSlides] = useState<StudioSlide[]>([
    { id: "sl-1", imageUrl: "", caption: isHe ? "הבעיה שכולם נתקלים בה..." : "The problem everyone faces...", sticker: "⚡", position: "center", durationSec: 3, fx: "whoosh" },
    { id: "sl-2", imageUrl: "", caption: isHe ? "הפתרון המהיר בלחיצה אחת" : "The 1-click smart solution", sticker: "🚀", position: "bottom", durationSec: 4, fx: "fanfare" },
  ]);

  const [recording, setRecording] = useState(false);
  const [voiceDataUrl, setVoiceDataUrl] = useState(""); const [audioTrackUrl, setAudioTrackUrl] = useState(""); const [audioFileName, setAudioFileName] = useState(""); const [extraCaptions, setExtraCaptions] = useState<string[]>([]);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    if (!open) return;
    setImports(externalImports && externalImports.length > 0 ? externalImports : loadPlatformImports(isHe));
  }, [open, isHe, externalImports]);

  useEffect(() => {
    if (!initialImport) return;
    applyImport(initialImport);
  }, [initialImport]);

  useEffect(() => {
    if (!editingPost) return;
    setProjectTitle(editingPost.projectTitle);
    setSummary(editingPost.summary);
    setLiveUrl(editingPost.liveUrl);
    setAssetKind(editingPost.assetKind);
    setPriceBadge(editingPost.priceBadge);
    setCtaLabel(editingPost.ctaLabel);
    setImageUrl(editingPost.imageUrl);
    setVideoUrl(editingPost.videoUrl);
    setOverlayCaption(editingPost.overlayCaption);
    setOverlaySticker(editingPost.overlaySticker);
    setOverlayPosition(editingPost.overlayPosition);
    if (editingPost.videoUrl) setMediaMode("video");
    else if (editingPost.slides && editingPost.slides.length > 0) {
      setMediaMode("slides");
      setSlides(editingPost.slides);
    } else setMediaMode("image");
  }, [editingPost]);

  function applyImport(item: PlatformImportItem) {
    setProjectTitle(item.title);
    setSummary(item.summary);
    setLiveUrl(item.url);
    setPriceBadge(item.badge);
    setSourceModule(item.source);
    if (item.source === "affiliate") setAssetKind("affiliate_link");
    else if (item.source === "context_studio") setAssetKind("context_pack");
    else setAssetKind("pro_service");
    playStudioSound("pop");
  }

  async function toggleVoiceRecord() {
    if (recording && recorderRef.current) {
      recorderRef.current.stop();
      setRecording(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      chunksRef.current = [];
      rec.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      rec.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        const reader = new FileReader();
        reader.onloadend = () => {
          if (typeof reader.result === "string") setVoiceDataUrl(reader.result);
        };
        reader.readAsDataURL(blob);
        stream.getTracks().forEach((t) => t.stop());
      };
      recorderRef.current = rec;
      rec.start();
      setRecording(true);
    } catch {
      alert(isHe ? "לא זוהה מיקרופון או שאין הרשאה בדפדפן." : "Microphone unavailable.");
    }
  }

  function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>, targetSlideIdx?: number) {
    const file = e.target.files?.item(0);
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      if (typeof targetSlideIdx === "number") {
        setSlides((prev) => prev.map((s, idx) => (idx === targetSlideIdx ? { ...s, imageUrl: dataUrl } : s)));
      } else {
        setImageUrl(dataUrl);
      }
    };
    reader.readAsDataURL(file);
  }
  function handleCreateSubmit(e: React.FormEvent) {
    e.preventDefault();
    const meta = ASSET_META[assetKind];
    const now = Date.now();
    const activeSlides =
      mediaMode === "slides"
        ? slides.map((s, i) => (i === 0 && voiceDataUrl ? { ...s, voiceDataUrl } : s))
        : voiceDataUrl
        ? [{ id: "voice-1", imageUrl, caption: overlayCaption || projectTitle, sticker: overlaySticker, position: overlayPosition, durationSec: 5, fx: selectedFx, voiceDataUrl }]
        : [];

    const basePost: UnifiedGrowthPost = {
      id: editingPost ? editingPost.id : "post-" + now,
      authorName: editingPost ? editingPost.authorName : authorName,
      projectTitle: projectTitle.trim() || (isHe ? "הצעה מיוחדת — Tanami360" : "Featured Offer"),
      summary: summary.trim() || (isHe ? "נכס מאומת מוכן לשיתוף אורגני וקבלת פידבק." : "Verified asset ready for sharing."),
      liveUrl: liveUrl.trim() || "https://tanami360.com",
      assetKind,
      priceBadge: priceBadge.trim() || "🔥 VIP",
      ctaLabel: ctaLabel.trim() || (isHe ? meta.ctaHe : meta.ctaEn),
      imageUrl: mediaMode === "image" ? imageUrl : "",
      videoUrl: mediaMode === "video" ? videoUrl : "",
      overlayCaption: overlayCaption.trim(),
      overlaySticker,
      overlayPosition,
      slides: activeSlides, audioTrackUrl: audioTrackUrl || voiceDataUrl, extraCaptions: extraCaptions.map((c) => c.trim()).filter(Boolean),
      verifyCount: editingPost ? editingPost.verifyCount : 1,
      clickCount: editingPost ? editingPost.clickCount : 0,
      shareCount: editingPost ? editingPost.shareCount : 0,
      feedbacks: editingPost ? editingPost.feedbacks : [],
      createdAt: editingPost ? editingPost.createdAt : new Date(now).toISOString(),
      expiresAt: new Date(now + 7 * 24 * 60 * 60 * 1000).toISOString(),
      sourceModule,
    };

    playStudioSound(selectedFx || "fanfare");
    onPublish(basePost, Boolean(editingPost));
    onClose();
  }

  if (!open) return null;
  const meta = ASSET_META[assetKind];
  const videoPreview = resolveVideoEmbed(videoUrl, true);
  const inputStyle: React.CSSProperties = {
    width: "100%",
    background: "#0b0f17",
    border: "1px solid #334155",
    borderRadius: "10px",
    padding: "9px 12px",
    fontSize: "13px",
    color: "#ffffff",
    outline: "none",
    boxSizing: "border-box",
  };

  return (
    <div
      dir={isHe ? "rtl" : "ltr"}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        background: "rgba(3, 7, 18, 0.84)",
        backdropFilter: "blur(8px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "980px",
          maxHeight: "90vh",
          overflowY: "auto",
          background: "#131a26",
          border: "1px solid rgba(151, 117, 250, 0.35)",
          borderRadius: "20px",
          padding: "22px",
          color: "#f8fafc",
          boxShadow: "0 24px 60px rgba(0,0,0,0.65)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid #1e293b", paddingBottom: "14px", marginBottom: "16px" }}>
          <div>
            <h2 style={{ margin: 0, fontSize: "19px", fontWeight: 900, color: "#ffffff" }}>
              {isHe ? "🎬 אולפן יצירה ועריכת שכבות-על (Zero-Friction Studio)" : "🎬 Live Overlay & Growth Asset Studio"}
            </h2>
            <p style={{ margin: "4px 0 0 0", fontSize: "12px", color: "#94a3b8" }}>
              {isHe ? "1. ייבא נכס או הדבק קישור • 2. הוסף כתובית ומדבקה • 3. פרסם לפיד" : "1. Import asset • 2. Add caption & sticker • 3. Publish"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{ background: "#1e293b", border: "1px solid #334155", color: "#cbd5e1", borderRadius: "10px", padding: "7px 14px", fontSize: "12px", fontWeight: 700, cursor: "pointer" }}
          >
            ✕ {isHe ? "סגור" : "Close"}
          </button>
        </div>

        <div style={{ background: "#0b0f17", border: "1px solid rgba(151,117,250,0.25)", borderRadius: "12px", padding: "12px", marginBottom: "16px" }}>
          <div style={{ fontSize: "12px", fontWeight: 700, color: "#d8b4fe", marginBottom: "8px" }}>
            {isHe ? "⚡ תחנת ייבוא מהיר (לחץ למילוי אוטומטי):" : "⚡ 1-Click Smart Import:"}
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
            {imports.map((imp) => (
              <button
                key={imp.id}
                type="button"
                onClick={() => applyImport(imp)}
                style={{ background: "#1e293b", border: "1px solid #334155", color: "#e2e8f0", borderRadius: "8px", padding: "6px 12px", fontSize: "12px", fontWeight: 600, cursor: "pointer" }}
              >
                {imp.badge} · {imp.title}
              </button>
            ))}
          </div>
        </div>
        <form onSubmit={handleCreateSubmit} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "20px" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "8px" }}>
              {(Object.keys(ASSET_META) as GrowthAssetKind[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setAssetKind(k)}
                  style={{
                    background: assetKind === k ? "rgba(151,117,250,0.22)" : "#0b0f17",
                    border: assetKind === k ? "1px solid #9775fa" : "1px solid #1e293b",
                    color: assetKind === k ? "#ffffff" : "#94a3b8",
                    borderRadius: "10px",
                    padding: "8px",
                    fontSize: "12px",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  {isHe ? ASSET_META[k].labelHe : ASSET_META[k].labelEn}
                </button>
              ))}
            </div>

            <input value={projectTitle} onChange={(e) => setProjectTitle(e.target.value)} placeholder={isHe ? "כותרת ראשית מושכת (חובה)" : "Headline"} style={inputStyle} required />
            <input value={liveUrl} onChange={(e) => setLiveUrl(e.target.value)} placeholder={isHe ? "קישור שותפים / מוצר (https://...)" : "Target URL"} style={inputStyle} required />
            <textarea value={summary} onChange={(e) => setSummary(e.target.value)} rows={2} placeholder={isHe ? "תיאור קצר: מה הערך שהגולש מקבל?" : "Short description..."} style={inputStyle} />

            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "6px", background: "#0b0f17", padding: "6px", borderRadius: "10px" }}>
              {(["image", "video", "slides"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMediaMode(m)}
                  style={{
                    background: mediaMode === m ? "#9775fa" : "transparent",
                    color: mediaMode === m ? "#0b0f17" : "#94a3b8",
                    border: "none",
                    borderRadius: "8px",
                    padding: "7px",
                    fontSize: "12px",
                    fontWeight: 800,
                    cursor: "pointer",
                  }}
                >
                  {m === "image" ? (isHe ? "🖼️ תמונה" : "🖼️ Image") : m === "video" ? (isHe ? "🎥 וידאו" : "🎥 Video") : (isHe ? "🎞️ שקופיות" : "🎞️ Slides")}
                </button>
              ))}
            </div>

            {mediaMode === "image" && (
              <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                <input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder={isHe ? "הדבק קישור לתמונה או העלה ->" : "Image URL or upload ->"} style={inputStyle} />
                <label style={{ background: "#1e293b", border: "1px solid #334155", color: "#d8b4fe", borderRadius: "10px", padding: "9px 12px", fontSize: "12px", fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap" }}>
                  {isHe ? "📁 העלאה" : "📁 Upload"}
                  <input type="file" accept="image/*" onChange={(e) => handleFileUpload(e)} style={{ display: "none" }} />
                </label>
              </div>
            )}

            {mediaMode === "video" && (
              <input value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} placeholder={isHe ? "קישור YouTube / Shorts / Vimeo / MP4 או קישור אתר חיצוני" : "YouTube / Vimeo / MP4 / External URL"} style={inputStyle} />
            )}

            {mediaMode === "slides" && (
              <div style={{ display: "flex", flexDirection: "column", gap: "6px", background: "#0b0f17", padding: "10px", borderRadius: "10px" }}>
                {slides.map((sl, idx) => (
                  <div key={sl.id} style={{ display: "flex", flexWrap: "wrap", gap: "6px", alignItems: "center", background: "#131a26", padding: "6px", borderRadius: "8px" }}>
                    <span style={{ fontSize: "11px", fontWeight: 800, color: "#c084fc" }}>#{idx + 1}</span>
                    <input value={sl.caption} onChange={(e) => setSlides((p) => p.map((s, i) => (i === idx ? { ...s, caption: e.target.value } : s)))} style={{ ...inputStyle, flex: 1, minWidth: "140px" }} />
                    <label style={{ background: "#1e293b", color: "#cbd5e1", borderRadius: "6px", padding: "5px 8px", fontSize: "11px", cursor: "pointer" }} title={isHe ? "תמונה לפריים" : "Frame Image"}>
                      🖼️
                      <input type="file" accept="image/*" onChange={(e) => handleFileUpload(e, idx)} style={{ display: "none" }} />
                    </label>
                    <select
                      value={sl.fx || ""}
                      onChange={(e) => { const v = e.target.value as SoundFxKey | ""; setSlides((p) => p.map((s, i) => (i === idx ? { ...s, fx: v } : s))); playStudioSound(v); }}
                      style={{ ...inputStyle, width: "auto", padding: "5px 8px", fontSize: "11px" }}
                      title={isHe ? "סאונד לפריים זה" : "Frame Sound FX"}
                    >
                      {FX_OPTIONS.map((f) => (<option key={f.key} value={f.key}>{isHe ? f.labelHe : f.labelEn}</option>))}
                    </select>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => setSlides((p) => [...p, { id: "sl-" + Date.now(), imageUrl: "", caption: isHe ? "פריים נוסף..." : "Next frame...", sticker: "🔥", position: "bottom", durationSec: 3, fx: "chime" }])}
                  style={{ background: "transparent", border: "1px dashed #475569", color: "#c084fc", borderRadius: "8px", padding: "5px", fontSize: "11px", fontWeight: 700, cursor: "pointer" }}
                >
                  + {isHe ? "הוסף פריים / שקופית עם סאונד" : "Add Frame with Sound"}
                </button>
              </div>
            )}
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <input value={overlayCaption} onChange={(e) => setOverlayCaption(e.target.value)} placeholder={isHe ? "כתובית ראשית על גבי התמונה/סרטון..." : "Main overlay caption..."} style={inputStyle} />
              {extraCaptions.map((cap, cIdx) => (
                <div key={cIdx} style={{ display: "flex", gap: "6px", alignItems: "center" }}>
                  <input
                    value={cap}
                    onChange={(e) => setExtraCaptions((prev) => prev.map((item, idx) => (idx === cIdx ? e.target.value : item)))}
                    placeholder={isHe ? `שורת כתובית נוספת #${cIdx + 2}...` : `Extra subtitle #${cIdx + 2}...`}
                    style={inputStyle}
                  />
                  <button type="button" onClick={() => setExtraCaptions((prev) => prev.filter((_, idx) => idx !== cIdx))} style={{ background: "#1e293b", border: "none", color: "#ff6b6b", borderRadius: "8px", padding: "8px 10px", cursor: "pointer", fontWeight: 800 }}>✕</button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => setExtraCaptions((prev) => [...prev, ""])}
                style={{ alignSelf: "flex-start", background: "rgba(151,117,250,0.14)", border: "1px dashed #9775fa", color: "#d8b4fe", borderRadius: "8px", padding: "5px 10px", fontSize: "11px", fontWeight: 700, cursor: "pointer" }}
              >
                + {isHe ? "הוסף שורת כתובית נוספת" : "Add Subtitle Line"}
              </button>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", alignItems: "center" }}>
              {STICKERS.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setOverlaySticker(st)}
                  style={{
                    background: overlaySticker === st ? "rgba(252,196,25,0.25)" : "#0b0f17",
                    border: overlaySticker === st ? "1px solid #fcc419" : "1px solid #334155",
                    color: overlaySticker === st ? "#fde047" : "#94a3b8",
                    borderRadius: "8px",
                    padding: "5px 9px",
                    fontSize: "11px",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  {st}
                </button>
              ))}
              <div style={{ display: "flex", gap: "4px", background: "#0b0f17", padding: "3px", borderRadius: "8px", border: "1px solid #334155" }}>{(["bottom", "center", "top"] as const).map((pos) => (<button key={pos} type="button" onClick={() => setOverlayPosition(pos)} style={{ background: overlayPosition === pos ? "#2481cc" : "transparent", color: overlayPosition === pos ? "#fff" : "#94a3b8", border: "none", borderRadius: "6px", padding: "4px 8px", fontSize: "11px", fontWeight: 700, cursor: "pointer" }}>{pos === "bottom" ? (isHe ? "למטה" : "Bottom") : pos === "center" ? (isHe ? "מרכז" : "Center") : (isHe ? "למעלה" : "Top")}</button>))}</div>
            </div>

            <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
              <select
                value={selectedFx}
                onChange={(e) => { const v = e.target.value as SoundFxKey | ""; setSelectedFx(v); playStudioSound(v); }}
                style={{ ...inputStyle, width: "auto", flex: 1 }}
              >
                {FX_OPTIONS.map((f) => (
                  <option key={f.key} value={f.key}>{isHe ? f.labelHe : f.labelEn}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={toggleVoiceRecord}
                style={{ background: recording ? "#ff6b6b" : "#1e293b", border: "1px solid #334155", color: recording ? "#0b0f17" : "#51cf66", borderRadius: "10px", padding: "9px 14px", fontSize: "12px", fontWeight: 800, cursor: "pointer" }}
              >
                {recording ? (isHe ? "⏹️ עצור" : "⏹️ Stop") : voiceDataUrl ? (isHe ? "🎙️ הוקלט" : "🎙️ Recorded") : (isHe ? "🎙️ הקלט קול" : "🎙️ Voice")}
              </button>
              <label style={{ background: "#1e293b", border: "1px solid #334155", color: "#38bdf8", borderRadius: "10px", padding: "9px 12px", fontSize: "12px", fontWeight: 800, cursor: "pointer", whiteSpace: "nowrap" }}>
                {audioFileName ? `🎵 ${audioFileName.slice(0, 12)}` : (isHe ? "🎵 הוסף קובץ סאונד" : "🎵 Add Audio")}
                <input
                  type="file"
                  accept="audio/*"
                  onChange={(e) => {
                    const f = e.target.files?.item(0);
                    if (!f) return;
                    setAudioFileName(f.name);
                    const r = new FileReader();
                    r.onload = () => { if (typeof r.result === "string") setAudioTrackUrl(r.result); };
                    r.readAsDataURL(f);
                  }}
                  style={{ display: "none" }}
                />
              </label>
            </div>
          </div>

          <div style={{ background: "#0b0f17", border: "1px solid #1e293b", borderRadius: "16px", padding: "16px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
            <div>
              <div style={{ fontSize: "11px", fontWeight: 800, color: "#94a3b8", marginBottom: "10px" }}>
                {isHe ? "👁️ תצוגה מקדימה חיה לכרטיס" : "👁️ Live Card Preview"}
              </div>
              <div style={{ position: "relative", height: "210px", borderRadius: "12px", overflow: "hidden", background: "linear-gradient(135deg, #1e293b, #131a26)", padding: "12px", display: "flex", flexDirection: "column", justifyContent: "space-between", border: "1px solid #334155" }}>
                {mediaMode === "image" && imageUrl ? (<img src={imageUrl} alt="preview" onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.85 }} />) : mediaMode === "image" ? (<div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", color: "#475569", fontSize: "12px", fontWeight: 600 }}>{isHe ? "🖼️ כאן תוצג התמונה או הסרטון שלך" : "🖼️ Media preview area"}</div>) : null}
                {mediaMode === "video" && videoPreview.kind === "youtube" && <iframe src={videoPreview.embedUrl} title="YouTube" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: "none" }} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />}
                {mediaMode === "video" && videoPreview.kind === "external" && <a href={videoPreview.embedUrl} target="_blank" rel="noopener noreferrer" style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "radial-gradient(circle, rgba(151,117,250,0.22), #0b0f17)", textDecoration: "none" }}><span style={{ background: "rgba(15,23,42,0.92)", border: "1px solid rgba(151,117,250,0.5)", color: "#f8fafc", borderRadius: "999px", padding: "6px 14px", fontSize: "12px", fontWeight: 800, direction: "ltr" }}>🌐 {videoPreview.embedUrl.replace(/^https?:\/\//, "").slice(0, 36)} ↗</span></a>}
                {mediaMode === "video" && videoPreview.kind === "mp4" && <video src={videoPreview.embedUrl} autoPlay muted loop playsInline style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />}
                <div style={{ position: "relative", zIndex: 2, display: "flex", justifyContent: "space-between" }}>
                  <span style={{ background: "rgba(11,15,23,0.85)", color: meta.accent, borderRadius: "999px", padding: "3px 10px", fontSize: "11px", fontWeight: 700 }}>
                    {isHe ? meta.labelHe : meta.labelEn}
                  </span>
                  {overlaySticker && <span style={{ background: "rgba(0,0,0,0.8)", color: "#fcc419", borderRadius: "999px", padding: "3px 9px", fontSize: "11px", fontWeight: 700 }}>{overlaySticker}</span>}
                </div>
                {(overlayCaption || (mediaMode === "slides" && slides.at(0)?.caption)) && (
                  <div style={{ position: "relative", zIndex: 2, marginTop: overlayPosition === "top" ? "6px" : "auto", marginBottom: overlayPosition === "center" ? "auto" : "0", textAlign: overlayPosition === "center" ? "center" : "inherit" }}>
                    <div style={{ background: "rgba(0,0,0,0.82)", color: "#fff", borderRadius: "8px", padding: "6px 10px", fontSize: "12px", fontWeight: 700 }}>
                      {mediaMode === "slides" ? slides.at(0)?.caption : overlayCaption}
                    </div>
                  </div>
                )}
              </div>

              <div style={{ marginTop: "12px" }}>
                <div style={{ fontSize: "15px", fontWeight: 800, color: "#fff" }}>{projectTitle || (isHe ? "כותרת הנכס תופיע כאן" : "Asset headline")}</div>
                <div style={{ fontSize: "12px", color: "#94a3b8", marginTop: "4px" }}>{summary || (isHe ? "תיאור קצר וברור שמניע לפעולה..." : "Clear value summary...")}</div>
              </div>
            </div>

            <button
              type="submit"
              style={{ marginTop: "16px", width: "100%", background: "linear-gradient(90deg, #9775fa 0%, #2481cc 100%)", border: "none", color: "#fff", borderRadius: "12px", padding: "12px", fontSize: "14px", fontWeight: 800, cursor: "pointer" }}
            >
              {isHe ? "🚀 פרסם עכשיו לפיד הצמיחה" : "🚀 Publish to Growth Feed"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}