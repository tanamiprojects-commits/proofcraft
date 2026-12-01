"use client";
import React, { useEffect, useRef, useState } from "react";
import {
  ASSET_META,
  GrowthAssetKind,
  OverlayPosition,
  PlatformImportItem,
  SoundFxKey,
  TimedCaptionFrame,
  UnifiedGrowthPost,
  playStudioSound,
  processSecureAudioUpload,
  processSecureImageUpload,
  resolveVideoEmbed,
} from "@/lib/unified-growth-engine";

interface UnifiedStudioModalProps {
  open: boolean;
  isHe: boolean;
  imports: PlatformImportItem[];
  editingPost?: UnifiedGrowthPost | null;
  onClose: () => void;
  onPublish: (post: UnifiedGrowthPost, isEdit: boolean) => void;
}

const STICKERS = ["🔥 VIP", "💎 PRO", "🚀 חדש", "✓ מאומת", "🎁 בונוס"];
const FX_LIST: { key: SoundFxKey | ""; labelHe: string; labelEn: string }[] = [
  { key: "", labelHe: "ללא צליל", labelEn: "No FX" },
  { key: "chime", labelHe: "🔔 פעמון הצלחה", labelEn: "🔔 Chime" },
  { key: "whoosh", labelHe: "⚡ מעבר מהיר", labelEn: "⚡ Whoosh" },
  { key: "pop", labelHe: "✨ קליק פופ", labelEn: "✨ Pop" },
  { key: "fanfare", labelHe: "🎉 חגיגי", labelEn: "🎉 Fanfare" },
];

const inputStyle: React.CSSProperties = {
  width: "100%",
  background: "#0b0f17",
  border: "1px solid rgba(255,255,255,0.14)",
  borderRadius: "12px",
  padding: "11px 14px",
  color: "#ffffff",
  fontSize: "13.5px",
  outline: "none",
  boxSizing: "border-box",
};

export default function UnifiedStudioModal({
  open,
  isHe,
  imports,
  editingPost,
  onClose,
  onPublish,
}: UnifiedStudioModalProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [authorName, setAuthorName] = useState(isHe ? "יוצר Tanami360" : "Tanami360 Creator");
  const [projectTitle, setProjectTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [liveUrl, setLiveUrl] = useState("https://tanami360.com");
  const [assetKind, setAssetKind] = useState<GrowthAssetKind>("affiliate_link");
  const [priceBadge, setPriceBadge] = useState(isHe ? "🔥 הטבה מאומתת" : "🔥 Verified Deal");
  const [ctaLabel, setCtaLabel] = useState("");
  const [viralHook, setViralHook] = useState("");
  const [sourceModule, setSourceModule] = useState<"affiliate" | "context_studio" | "portfolio" | "manual">("manual");
  const [imageUrl, setImageUrl] = useState("");
  const [uploadError, setUploadError] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [overlayCaption, setOverlayCaption] = useState("");
  const [overlaySticker, setOverlaySticker] = useState("🔥 VIP");
  const [overlayPosition, setOverlayPosition] = useState<OverlayPosition>("bottom");
  const [timedCaptions, setTimedCaptions] = useState<TimedCaptionFrame[]>([]);
  const [selectedFx, setSelectedFx] = useState<SoundFxKey | "">("chime");
  const [voiceDataUrl, setVoiceDataUrl] = useState("");
  const [recording, setRecording] = useState(false);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const audioInputRef = useRef<HTMLInputElement | null>(null);
  const [audioFileName, setAudioFileName] = useState("");

  useEffect(() => {
    if (!open) return;
    setUploadError("");
    setStep(1);
    if (editingPost) {
      setAuthorName(editingPost.authorName);
      setProjectTitle(editingPost.projectTitle);
      setSummary(editingPost.summary);
      setLiveUrl(editingPost.liveUrl);
      setAssetKind(editingPost.assetKind);
      setPriceBadge(editingPost.priceBadge);
      setCtaLabel(editingPost.ctaLabel);
      setViralHook(editingPost.viralHook || "");
      setSourceModule(editingPost.sourceModule);
      setImageUrl(editingPost.imageUrl);
      setVideoUrl(editingPost.videoUrl);
      setOverlayCaption(editingPost.overlayCaption);
      setOverlaySticker(editingPost.overlaySticker || "🔥 VIP");
      setOverlayPosition(editingPost.overlayPosition || "bottom");
      setTimedCaptions(editingPost.timedCaptions || []);
      const s0 = editingPost.slides && editingPost.slides[0];
      setSelectedFx(s0?.fx || "");
      setVoiceDataUrl(s0?.voiceDataUrl || "");
      setAudioFileName(s0?.voiceDataUrl ? (isHe ? "קובץ שמע שמור" : "Saved audio") : "");
    } else {
      setProjectTitle("");
      setSummary("");
      setLiveUrl("https://tanami360.com");
      setAssetKind("affiliate_link");
      setPriceBadge(isHe ? "🔥 הטבה מאומתת" : "🔥 Verified Deal");
      setCtaLabel("");
      setViralHook("");
      setImageUrl("");
      setVideoUrl("");
      setOverlayCaption("");
      setOverlaySticker("🔥 VIP");
      setOverlayPosition("bottom");
      setTimedCaptions([]);
      setSelectedFx("chime");
      setVoiceDataUrl("");
      setAudioFileName("");
    }
  }, [open, editingPost, isHe]);

  if (!open) return null;

  const handleLocalImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError("");
    const res = await processSecureImageUpload(file, isHe);
    if (!res.ok) {
      setUploadError(res.error || "Upload blocked");
      return;
    }
    setImageUrl(res.dataUrl || "");
    playStudioSound("chime");
  };

  const handleLocalAudioSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.item(0);
    if (!file) return;
    setUploadError("");
    const res = await processSecureAudioUpload(file, isHe);
    if (!res.ok) {
      setUploadError(res.error || "Audio upload blocked");
      return;
    }
    setVoiceDataUrl(res.dataUrl || "");
    setAudioFileName(res.fileName || "audio.mp3");
    playStudioSound("chime");
  };

  const addTimedFrame = () => {
    const lastEnd = timedCaptions.length > 0 ? timedCaptions[timedCaptions.length - 1].endSec : 0;
    setTimedCaptions([
      ...timedCaptions,
      {
        id: "tf-" + Date.now(),
        startSec: lastEnd,
        endSec: lastEnd + 4,
        text: isHe ? "מסר שיווקי ממוקד לפריים זה..." : "Targeted frame message...",
        sticker: overlaySticker,
        position: "bottom",
      },
    ]);
  };
  const handleImport = (item: PlatformImportItem) => {
    setProjectTitle(item.title);
    setSummary(item.summary);
    setLiveUrl(item.url);
    setPriceBadge(item.badge);
    setSourceModule(item.source);
    if (item.source === "affiliate") setAssetKind("affiliate_link");
    if (item.source === "context_studio") setAssetKind("context_pack");
    if (item.source === "portfolio") setAssetKind("pro_service");
    playStudioSound("pop");
  };

  const toggleRecordVoice = async () => {
    if (recording && recorderRef.current) {
      recorderRef.current.stop();
      setRecording(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      const chunks: BlobPart[] = [];
      rec.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data); };
      rec.onstop = () => {
        const blob = new Blob(chunks, { type: "audio/webm" });
        const reader = new FileReader();
        reader.onloadend = () => setVoiceDataUrl(String(reader.result || ""));
        reader.readAsDataURL(blob);
        stream.getTracks().forEach((t) => t.stop());
      };
      recorderRef.current = rec;
      rec.start();
      setRecording(true);
    } catch { /* mic unavailable */ }
  };

  const handleSubmit = () => {
    if (!projectTitle.trim()) return;
    const meta = ASSET_META[assetKind];
    const now = Date.now();
    const cleanUrl = liveUrl.trim().startsWith("http") ? liveUrl.trim() : "https://" + liveUrl.trim();
    const postObj: UnifiedGrowthPost = {
      id: editingPost ? editingPost.id : "post-" + now,
      authorName: authorName.trim() || "Tanami360",
      projectTitle: projectTitle.trim(),
      summary: summary.trim() || (isHe ? "נכס דיגיטלי מאומת מוכן לשיתוף מיידי." : "Verified digital asset ready to share."),
      liveUrl: cleanUrl || "https://tanami360.com",
      assetKind,
      priceBadge: priceBadge.trim() || (isHe ? "🔥 מאומת" : "🔥 Verified"),
      ctaLabel: ctaLabel.trim() || (isHe ? meta.ctaHe : meta.ctaEn),
      viralHook: viralHook.trim(),
      imageUrl,
      videoUrl: videoUrl.replace(/^['"\s]+|['"\s]+$/g, ""),
      overlayCaption: overlayCaption.trim(),
      overlaySticker,
      overlayPosition,
      timedCaptions,
      slides: voiceDataUrl || selectedFx ? [{
        id: "s-1",
        imageUrl,
        caption: overlayCaption.trim() || projectTitle.trim(),
        sticker: overlaySticker,
        position: overlayPosition,
        durationSec: 5,
        fx: selectedFx,
        voiceDataUrl,
      }] : [],
      verifyCount: editingPost ? editingPost.verifyCount : 1,
      clickCount: editingPost ? editingPost.clickCount : 0,
      shareCount: editingPost ? editingPost.shareCount : 0,
      feedbacks: editingPost ? editingPost.feedbacks : [],
      createdAt: editingPost ? editingPost.createdAt : new Date(now).toISOString(),
      expiresAt: editingPost ? editingPost.expiresAt : new Date(now + 7 * 24 * 3600 * 1000).toISOString(),
      sourceModule,
      pinnedByAdmin: editingPost?.pinnedByAdmin,
      adminHidden: editingPost?.adminHidden,
    };
    playStudioSound(selectedFx || "fanfare");
    onPublish(postObj, !!editingPost);
    onClose();
  };

  const videoPreview = resolveVideoEmbed(videoUrl);

  return (
    <div dir={isHe ? "rtl" : "ltr"} style={{ position: "fixed", inset: 0, zIndex: 9999, background: "rgba(0,0,0,0.82)", backdropFilter: "blur(6px)", display: "flex", alignItems: "center", justifyContent: "center", padding: "16px" }}>
      <div style={{ width: "100%", maxWidth: "700px", maxHeight: "92vh", overflowY: "auto", background: "#131a26", border: "1px solid rgba(151,117,250,0.38)", borderRadius: "22px", padding: "24px", color: "#ffffff", boxShadow: "0 24px 60px rgba(0,0,0,0.7)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid rgba(255,255,255,0.1)", paddingBottom: "14px", marginBottom: "16px" }}>
          <div>
            <h2 style={{ margin: 0, fontSize: "20px", fontWeight: 800 }}>
              {editingPost ? (isHe ? "✏️ עריכת קישור שיתופי ונכס שיווקי" : "✏️ Edit Growth Asset") : (isHe ? "🚀 אולפן יצירה ושיווק אורגני" : "🚀 Unified Growth Studio")}
            </h2>
            <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#b8c1cf" }}>
              {isHe ? "שלב " + step + " מתוך 2 — מלאו, העלו תמונה או סרטון, ותזמנו כתוביות" : "Step " + step + " of 2 — Details, Secure Upload & Timed Captions"}
            </p>
          </div>
          <button type="button" onClick={onClose} style={{ background: "rgba(255,255,255,0.1)", border: "none", color: "#fff", borderRadius: "10px", padding: "8px 14px", cursor: "pointer", fontWeight: 700 }}>✕</button>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginBottom: "16px" }}>
          <button type="button" onClick={() => setStep(1)} style={{ padding: "12px", borderRadius: "12px", border: "none", cursor: "pointer", fontWeight: 700, fontSize: "13px", background: step === 1 ? "#2481cc" : "#1e293b", color: step === 1 ? "#ffffff" : "#b8c1cf" }}>
            {isHe ? "1. פרטי הקישור, הוק ויראלי ומטרה" : "1. Link, Viral Hook & Goal"}
          </button>
          <button type="button" onClick={() => setStep(2)} style={{ padding: "12px", borderRadius: "12px", border: "none", cursor: "pointer", fontWeight: 700, fontSize: "13px", background: step === 2 ? "#9775fa" : "#1e293b", color: step === 2 ? "#ffffff" : "#b8c1cf" }}>
            {isHe ? "2. העלאת תמונה, וידאו וכתוביות מתוזמנות" : "2. Upload Image, Video & Timed Frames"}
          </button>
        </div>

        {step === 1 ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {!editingPost && (
              <div style={{ background: "rgba(151,117,250,0.12)", border: "1px solid rgba(151,117,250,0.3)", borderRadius: "14px", padding: "12px" }}>
                <div style={{ fontSize: "12.5px", fontWeight: 700, color: "#e6edf7", marginBottom: "8px" }}>
                  {isHe ? "⚡ ייבוא אוטומטי מהפלטפורמה (מומלץ למתחילים):" : "⚡ One-Click Import:"}
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                  {imports.map((imp) => (
                    <button key={imp.id} type="button" onClick={() => handleImport(imp)} style={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.15)", borderRadius: "10px", padding: "7px 12px", color: "#fff", fontSize: "12px", cursor: "pointer" }}>
                      {imp.badge} · {imp.title.slice(0, 26)}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: "8px" }}>
              {(Object.keys(ASSET_META) as GrowthAssetKind[]).map((k) => (
                <button key={k} type="button" onClick={() => setAssetKind(k)} style={{ padding: "10px 12px", borderRadius: "12px", border: assetKind === k ? "2px solid #2481cc" : "1px solid rgba(255,255,255,0.1)", background: assetKind === k ? "rgba(36,129,204,0.22)" : "#1e293b", color: "#fff", fontSize: "12px", fontWeight: assetKind === k ? 700 : 500, cursor: "pointer", textAlign: "start" }}>
                  {isHe ? ASSET_META[k].labelHe : ASSET_META[k].labelEn}
                </button>
              ))}
            </div>

            <input value={projectTitle} onChange={(e) => setProjectTitle(e.target.value)} placeholder={isHe ? "כותרת שיווקית מושכת להצעה..." : "High-converting headline..."} style={inputStyle} />
            <input value={viralHook} onChange={(e) => setViralHook(e.target.value)} placeholder={isHe ? "🔥 משפט פתיחה ויראלי לשיתוף בוואטסאפ וברשתות..." : "🔥 Viral hook for WhatsApp & social sharing..."} style={inputStyle} />
            <textarea rows={2} value={summary} onChange={(e) => setSummary(e.target.value)} placeholder={isHe ? "הסבר ברור: מה היתרון הגדול ולמה כדאי ללחוץ עכשיו?" : "Clear value proposition..."} style={{ ...inputStyle, resize: "vertical" }} />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
              <input value={liveUrl} onChange={(e) => setLiveUrl(e.target.value)} placeholder="https://..." style={inputStyle} />
              <input value={priceBadge} onChange={(e) => setPriceBadge(e.target.value)} placeholder={isHe ? "תג הטבה (🎁 חינם / 30% הנחה)" : "Promo badge"} style={inputStyle} />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
              <input value={authorName} onChange={(e) => setAuthorName(e.target.value)} placeholder={isHe ? "שם מותג / יוצר" : "Brand / Creator"} style={inputStyle} />
              <input value={ctaLabel} onChange={(e) => setCtaLabel(e.target.value)} placeholder={isHe ? "טקסט כפתור פעולה (CTA)" : "CTA button label"} style={inputStyle} />
            </div>

            <button type="button" onClick={() => setStep(2)} style={{ width: "100%", padding: "14px", borderRadius: "12px", border: "none", background: "#2481cc", color: "#fff", fontSize: "15px", fontWeight: 700, cursor: "pointer" }}>
              {isHe ? "המשך להעלאת תמונה, וידאו וכתוביות מתוזמנות ←" : "Next: Upload Image, Video & Timed Captions →"}
            </button>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <div style={{ background: "#0b0f17", border: "1px dashed rgba(36,129,204,0.5)", borderRadius: "14px", padding: "14px", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "10px" }}>
              <div>
                <div style={{ fontSize: "13px", fontWeight: 700, color: "#ffffff" }}>
                  {isHe ? "🛡️ העלאת תמונה מקומית מאובטחת (JPG / PNG / WebP עד 5MB)" : "🛡️ Secure Local Image Upload (JPG/PNG/WebP up to 5MB)"}
                </div>
                <div style={{ fontSize: "11.5px", color: "#7a8699" }}>
                  {isHe ? "כולל אימות חתימת קובץ, הגנה מקוד זדוני ודחיסה אוטומטית" : "Includes binary signature check & auto-compression"}
                </div>
              </div>
              <div style={{ display: "flex", gap: "8px" }}>
                <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={handleLocalImageSelect} style={{ display: "none" }} />
                <button type="button" onClick={() => fileInputRef.current?.click()} style={{ background: "#2481cc", border: "none", borderRadius: "10px", padding: "9px 14px", color: "#fff", fontSize: "12.5px", fontWeight: 700, cursor: "pointer" }}>
                  {isHe ? "📁 בחר תמונה מהמחשב / טלפון" : "📁 Choose Image"}
                </button>
                {imageUrl && (
                  <button type="button" onClick={() => setImageUrl("")} style={{ background: "rgba(255,107,107,0.18)", border: "none", borderRadius: "10px", padding: "9px 12px", color: "#ff6b6b", fontSize: "12px", fontWeight: 700, cursor: "pointer" }}>
                    {isHe ? "הסר" : "Remove"}
                  </button>
                )}
              </div>
            </div>

            {uploadError && (
              <div style={{ background: "rgba(255,107,107,0.15)", border: "1px solid rgba(255,107,107,0.4)", borderRadius: "10px", padding: "10px 12px", color: "#ff6b6b", fontSize: "12.5px" }}>
                ⚠️ {uploadError}
              </div>
            )}

            {imageUrl && (
              <div style={{ borderRadius: "12px", overflow: "hidden", border: "1px solid rgba(255,255,255,0.12)", maxHeight: "150px" }}>
                <img src={imageUrl} alt="Preview" style={{ width: "100%", maxHeight: "150px", objectFit: "cover", display: "block" }} />
              </div>
            )}

            <input value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} placeholder={isHe ? "קישור לסרטון YouTube / Shorts / Vimeo / MP4 (אופציונלי)" : "YouTube / Shorts / Vimeo / MP4 URL"} style={inputStyle} />
            {videoUrl.trim() && (
              <div style={{ background: videoPreview.kind !== "none" ? "rgba(81,207,102,0.15)" : "rgba(252,196,25,0.15)", border: "1px solid rgba(255,255,255,0.15)", borderRadius: "10px", padding: "8px 12px", color: videoPreview.kind !== "none" ? "#51cf66" : "#fcc419", fontSize: "12.5px" }}>
                {videoPreview.kind !== "none"
                  ? (isHe ? "✓ הסרטון זוהה בהצלחה ויוצג כנגן חי בכרטיס" : "✓ Valid video detected")
                  : (isHe ? "⚠️ הזינו קישור YouTube מלא (לדוגמה https://youtu.be...)" : "⚠️ Please enter a valid YouTube or MP4 URL")}
              </div>
            )}

            <input value={overlayCaption} onChange={(e) => setOverlayCaption(e.target.value)} placeholder={isHe ? "כתובית ראשית קבועה על גבי התצוגה..." : "Main overlay caption..."} style={inputStyle} />

            <div style={{ background: "rgba(151,117,250,0.1)", border: "1px solid rgba(151,117,250,0.3)", borderRadius: "14px", padding: "12px", display: "flex", flexDirection: "column", gap: "8px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <strong style={{ fontSize: "13px", color: "#e6edf7" }}>
                  {isHe ? "🎬 כתוביות מתוזמנות לפי פריים / שניות (מתחלפות על התצוגה)" : "🎬 Frame/Time Timed Captions"}
                </strong>
                <button type="button" onClick={addTimedFrame} style={{ background: "#9775fa", border: "none", borderRadius: "8px", padding: "6px 12px", color: "#fff", fontSize: "12px", fontWeight: 700, cursor: "pointer" }}>
                  {isHe ? "+ הוסף פריים מתוזמן" : "+ Add Frame"}
                </button>
              </div>
              {timedCaptions.map((tc, idx) => (
                <div key={tc.id} style={{ display: "grid", gridTemplateColumns: "64px 64px 1fr 34px", gap: "6px", alignItems: "center" }}>
                  <input type="number" min={0} value={tc.startSec} onChange={(e) => {
                    const next = [...timedCaptions];
                    next[idx] = { ...tc, startSec: Number(e.target.value) };
                    setTimedCaptions(next);
                  }} style={{ ...inputStyle, padding: "7px 8px", fontSize: "12px" }} title="Start sec" />
                  <input type="number" min={1} value={tc.endSec} onChange={(e) => {
                    const next = [...timedCaptions];
                    next[idx] = { ...tc, endSec: Number(e.target.value) };
                    setTimedCaptions(next);
                  }} style={{ ...inputStyle, padding: "7px 8px", fontSize: "12px" }} title="End sec" />
                  <input value={tc.text} onChange={(e) => {
                    const next = [...timedCaptions];
                    next[idx] = { ...tc, text: e.target.value };
                    setTimedCaptions(next);
                  }} style={{ ...inputStyle, padding: "7px 10px", fontSize: "12px" }} />
                  <button type="button" onClick={() => setTimedCaptions(timedCaptions.filter((x) => x.id !== tc.id))} style={{ background: "rgba(255,107,107,0.2)", border: "none", borderRadius: "8px", padding: "7px", color: "#ff6b6b", cursor: "pointer" }}>✕</button>
                </div>
              ))}
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center" }}>
              {STICKERS.map((st) => (
                <button key={st} type="button" onClick={() => setOverlaySticker(st)} style={{ padding: "7px 11px", borderRadius: "10px", border: "none", cursor: "pointer", fontSize: "12px", fontWeight: 700, background: overlaySticker === st ? "#9775fa" : "#1e293b", color: "#fff" }}>{st}</button>
              ))}
              <select value={overlayPosition} onChange={(e) => setOverlayPosition(e.target.value as OverlayPosition)} style={{ ...inputStyle, width: "auto", padding: "7px 10px", fontSize: "12px" }}>
                <option value="bottom">{isHe ? "מיקום: למטה" : "Bottom"}</option>
                <option value="center">{isHe ? "מיקום: מרכז" : "Center"}</option>
                <option value="top">{isHe ? "מיקום: למעלה" : "Top"}</option>
              </select>
            </div>

            <div style={{ background: "#0b0f17", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "12px", padding: "10px 12px", display: "flex", flexWrap: "wrap", gap: "8px", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                {FX_LIST.map((fx) => (
                  <button key={fx.key || "none"} type="button" onClick={() => { setSelectedFx(fx.key); if (fx.key) playStudioSound(fx.key); }} style={{ padding: "6px 10px", borderRadius: "8px", border: selectedFx === fx.key ? "1px solid #51cf66" : "1px solid transparent", background: selectedFx === fx.key ? "rgba(81,207,102,0.18)" : "#1e293b", color: selectedFx === fx.key ? "#51cf66" : "#b8c1cf", fontSize: "12px", cursor: "pointer" }}>
                    {isHe ? fx.labelHe : fx.labelEn}
                  </button>
                ))}
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", alignItems: "center" }}>
                <input ref={audioInputRef} type="file" accept="audio/mpeg,audio/mp3,audio/wav,audio/ogg,audio/mp4,audio/x-m4a" onChange={handleLocalAudioSelect} style={{ display: "none" }} />
                <button type="button" onClick={() => audioInputRef.current?.click()} style={{ padding: "7px 12px", borderRadius: "10px", border: "1px solid rgba(36,129,204,0.45)", background: "rgba(36,129,204,0.18)", color: "#e6edf7", fontSize: "12px", fontWeight: 700, cursor: "pointer" }}>
                  {audioFileName ? (isHe ? "🎵 " + audioFileName.slice(0, 14) : "🎵 " + audioFileName.slice(0, 14)) : (isHe ? "🎵 העלה סאונד" : "🎵 Upload Audio")}
                </button>
                <button type="button" onClick={toggleRecordVoice} style={{ padding: "7px 12px", borderRadius: "10px", border: "none", background: recording ? "#ff6b6b" : "rgba(151,117,250,0.22)", color: recording ? "#fff" : "#e6edf7", fontSize: "12px", fontWeight: 700, cursor: "pointer" }}>
                  {recording ? (isHe ? "⏹ עצור" : "⏹ Stop") : voiceDataUrl ? (isHe ? "✓ שמע פעיל" : "✓ Audio Ready") : (isHe ? "🎙 הקלט קול" : "🎙 Voice")}
                </button>
                {voiceDataUrl && (
                  <button type="button" onClick={() => { setVoiceDataUrl(""); setAudioFileName(""); }} style={{ padding: "7px 9px", borderRadius: "8px", border: "none", background: "rgba(255,107,107,0.18)", color: "#ff6b6b", fontSize: "11px", fontWeight: 700, cursor: "pointer" }} title={isHe ? "הסר שמע" : "Remove audio"}>
                    ✕
                  </button>
                )}
              </div>
            </div>

            <div style={{ display: "flex", gap: "10px", marginTop: "4px" }}>
              <button type="button" onClick={() => setStep(1)} style={{ padding: "13px 16px", borderRadius: "12px", border: "none", background: "#1e293b", color: "#b8c1cf", fontWeight: 700, cursor: "pointer" }}>
                {isHe ? "→ חזרה" : "← Back"}
              </button>
              <button type="button" disabled={!projectTitle.trim()} onClick={handleSubmit} style={{ flex: 1, padding: "13px", borderRadius: "12px", border: "none", background: projectTitle.trim() ? "#51cf66" : "rgba(81,207,102,0.3)", color: "#0b0f17", fontSize: "15px", fontWeight: 800, cursor: projectTitle.trim() ? "pointer" : "not-allowed" }}>
                {editingPost ? (isHe ? "💾 שמירת שינויים ועדכון הפיד" : "💾 Save Changes") : (isHe ? "🚀 פרסום מיידי לפיד, לאדמין ולתיק העבודות" : "🚀 Publish Now")}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}