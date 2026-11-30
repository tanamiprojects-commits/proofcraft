"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  BENTO_PRESETS,
  BentoCardSpec,
  BentoPresetId,
  BentoSlideFrame,
  BentoSoundFx,
  DecodedBentoPost,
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
  const [ctaLabel, setCtaLabel] = useState(
    activeEdit?.spec.ctaLabel ||
      (isHe ? BENTO_PRESETS.ai_build.defaultCtaHe : BENTO_PRESETS.ai_build.defaultCtaEn)
  );
  const [frames, setFrames] = useState<BentoSlideFrame[]>(activeEdit?.spec.frames || []);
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

  const handleImportAffiliate = (item: AffiliateQuickItem) => {
    setPreset("hot_deal");
    setTitle(item.title);
    setLiveUrl(item.url);
    if (item.summary) setSummary(item.summary);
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

  const addSlideFrame = () => {
    if (frames.length >= 6) return;
    setFrames((prev) => [...prev, { imageUrl: "", caption: "", durationSec: 4, fxId: "pop", voiceDataUrl: "" }]);
  };

  const updateFrame = (idx: number, patch: Partial<BentoSlideFrame>) => {
    setFrames((prev) => prev.map((f, i) => (i === idx ? { ...f, ...patch } : f)));
  };

  const removeFrame = (idx: number) => {
    setFrames((prev) => prev.filter((_, i) => i !== idx));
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
      mr.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        const fr = new FileReader();
        fr.onloadend = () => {
          updateFrame(idx, { voiceDataUrl: String(fr.result || "") });
        };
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
      const spec: BentoCardSpec = {
        preset,
        imageUrl,
        videoUrl,
        ctaLabel,
        sourceModule: activeEdit?.spec.sourceModule || "external",
        frames: frames.filter((f) => f.imageUrl.trim() || f.caption.trim()),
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
        price_badge: priceBadge.trim() || null,
      });
      if (onNotify) onNotify(isHe ? 'הכרטיס נשמר בהצלחה!' : 'Card saved!');
    } finally {
      setSaving(false);
    }
  };
  if (!isOpen) return null;
  const mediaPreview = resolveCleanMediaEmbed(videoUrl);
  const accent = BENTO_PRESETS[preset].accent;
  const durations = Array.of(2, 3, 4, 6, 8);

  return (
    <form onSubmit={handleSubmit} dir={isHe ? "rtl" : "ltr"} style={{ background: "linear-gradient(145deg, rgba(15,23,42,0.96), rgba(9,13,24,0.98))", border: `1px solid ${accent}55`, borderRadius: "20px", padding: "20px", marginBottom: "24px", boxShadow: "0 20px 50px rgba(0,0,0,0.45)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px", flexWrap: "wrap", gap: "10px" }}>
        <h3 style={{ margin: 0, fontSize: "1.15rem", fontWeight: 800, color: "#f8fafc" }}>
          {activeEdit ? (isHe ? "✏️ עריכת כרטיס Bento" : "✏️ Edit Bento Card") : (isHe ? "✨ אולפן יצירת כרטיס חכם + סרטון שקופיות" : "✨ Smart Bento & Slide Story Builder")}
        </h3>
        <button type="button" onClick={handleDismiss} style={{ background: "transparent", border: "1px solid #334155", color: "#94a3b8", borderRadius: "10px", padding: "6px 12px", cursor: "pointer" }}>
          {isHe ? "סגור" : "Close"}
        </button>
      </div>

      {affiliateLinks.length > 0 && (
        <div style={{ marginBottom: "14px", padding: "10px", borderRadius: "12px", background: "rgba(251,191,36,0.08)", border: "1px solid rgba(251,191,36,0.25)" }}>
          <div style={{ fontSize: "0.82rem", color: "#fbbf24", fontWeight: 700, marginBottom: "6px" }}>{isHe ? "⚡ ייבוא מהיר מקישורי השותפים שלך:" : "⚡ Quick Import from Affiliate Links:"}</div>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            {affiliateLinks.slice(0, 5).map((item) => (
              <button key={item.id} type="button" onClick={() => handleImportAffiliate(item)} style={{ fontSize: "0.78rem", padding: "5px 10px", borderRadius: "8px", background: "#1e293b", color: "#f8fafc", border: "1px solid #475569", cursor: "pointer" }}>+ {item.title}</button>
            ))}
          </div>
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: "8px", marginBottom: "14px" }}>
        {(Object.keys(BENTO_PRESETS) as BentoPresetId[]).map((pid) => {
          const p = BENTO_PRESETS[pid];
          const active = preset === pid;
          return (
            <button key={pid} type="button" onClick={() => setPreset(pid)} style={{ padding: "10px", borderRadius: "12px", border: active ? `2px solid ${p.accent}` : "1px solid #1e293b", background: active ? `${p.accent}18` : "rgba(15,23,42,0.7)", color: "#f8fafc", textAlign: "start", cursor: "pointer", fontWeight: active ? 700 : 500, fontSize: "0.84rem" }}>
              {isHe ? p.labelHe : p.labelEn}
            </button>
          );
        })}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "12px", marginBottom: "12px" }}>
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={isHe ? "כותרת הכרטיס / ההצעה *" : "Card Title *"} style={{ padding: "10px 12px", borderRadius: "10px", background: "#0f172a", border: "1px solid #334155", color: "#fff" }} />
        <input value={liveUrl} onChange={(e) => setLiveUrl(e.target.value)} placeholder={isHe ? "קישור יעד (https://...) *" : "Target URL (https://...) *"} style={{ padding: "10px 12px", borderRadius: "10px", background: "#0f172a", border: "1px solid #334155", color: "#fff" }} />
        <input value={authorName} onChange={(e) => setAuthorName(e.target.value)} placeholder={isHe ? "שם המפרסם / מותג" : "Author / Brand"} style={{ padding: "10px 12px", borderRadius: "10px", background: "#0f172a", border: "1px solid #334155", color: "#fff" }} />
        <input value={priceBadge} onChange={(e) => setPriceBadge(e.target.value)} placeholder={isHe ? "תגית מחיר / הטבה" : "Price / Deal Badge"} style={{ padding: "10px 12px", borderRadius: "10px", background: "#0f172a", border: "1px solid #334155", color: "#fff" }} />
      </div>
      <textarea value={summary} onChange={(e) => setSummary(e.target.value)} rows={2} placeholder={isHe ? "תיאור קצר וממוקד (עד 3 שורות בכרטיס)..." : "Short description (up to 3 lines)..."} style={{ width: "100%", padding: "10px 12px", borderRadius: "10px", background: "#0f172a", border: "1px solid #334155", color: "#fff", marginBottom: "12px" }} />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "12px", marginBottom: "14px" }}>
        <div>
          <input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder={isHe ? "קישור לתמונה ראשית או העלה למטה" : "Main Image URL"} style={{ width: "100%", padding: "9px 12px", borderRadius: "10px", background: "#0f172a", border: "1px solid #334155", color: "#fff", marginBottom: "6px" }} />
          <input type="file" accept="image/*" onChange={(e) => { const f = e.target.files?.item(0); if (f) compressLocalImage(f, setImageUrl); }} style={{ fontSize: "0.78rem", color: "#94a3b8" }} />
        </div>
        <div>
          <input value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} placeholder={isHe ? "קישור YouTube / Shorts / MP4" : "YouTube / Shorts / MP4 URL"} style={{ width: "100%", padding: "9px 12px", borderRadius: "10px", background: "#0f172a", border: "1px solid #334155", color: "#fff", marginBottom: "6px" }} />
          <input value={ctaLabel} onChange={(e) => setCtaLabel(e.target.value)} placeholder={isHe ? "טקסט כפתור פעולה (CTA)" : "CTA Button Text"} style={{ width: "100%", padding: "9px 12px", borderRadius: "10px", background: "#0f172a", border: "1px solid #334155", color: "#fff" }} />
        </div>
      </div>

      {mediaPreview.kind === "youtube" && (
        <div style={{ marginBottom: "14px", borderRadius: "12px", overflow: "hidden", border: "1px solid #334155", background: "#020617" }}>
          <iframe src={mediaPreview.url} title="YouTube Preview" referrerPolicy="strict-origin-when-cross-origin" style={{ width: "100%", height: "200px", border: 0 }} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
        </div>
      )}

      <div style={{ padding: "14px", borderRadius: "14px", background: "rgba(30,41,59,0.45)", border: "1px solid #334155", marginBottom: "14px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px", flexWrap: "wrap", gap: "8px" }}>
          <strong style={{ color: "#e2e8f0", fontSize: "0.92rem" }}>{isHe ? `🎬 אולפן סרטון נע מתמונות + קול (${frames.length}/6 שקופיות)` : `🎬 Multi-Slide Motion & Voice Studio (${frames.length}/6)`}</strong>
          {frames.length < 6 && (
            <button type="button" onClick={addSlideFrame} style={{ padding: "6px 12px", borderRadius: "9px", background: accent, color: "#090d16", fontWeight: 800, border: 0, cursor: "pointer", fontSize: "0.82rem" }}>{isHe ? "+ הוסף שקופית" : "+ Add Slide"}</button>
          )}
        </div>

        <div style={{ display: "grid", gap: "10px" }}>
          {frames.map((fr, idx) => (
            <div key={idx} style={{ padding: "10px", borderRadius: "12px", background: "#0f172a", border: "1px solid #1e293b", display: "grid", gap: "8px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                <span style={{ color: accent, fontWeight: 700, fontSize: "0.82rem" }}>#{idx + 1}</span>
                <input value={fr.imageUrl} onChange={(e) => updateFrame(idx, { imageUrl: e.target.value })} placeholder={isHe ? "קישור תמונה לשקופית" : "Slide image URL"} style={{ flex: 1, minWidth: "160px", padding: "6px 10px", borderRadius: "8px", background: "#1e293b", border: "1px solid #334155", color: "#fff", fontSize: "0.82rem" }} />
                <input type="file" accept="image/*" onChange={(e) => { const f = e.target.files?.item(0); if (f) compressLocalImage(f, (url) => updateFrame(idx, { imageUrl: url })); }} style={{ fontSize: "0.74rem", color: "#94a3b8", maxWidth: "150px" }} />
                <button type="button" onClick={() => removeFrame(idx)} style={{ background: "rgba(239,68,68,0.15)", color: "#f87171", border: "1px solid rgba(239,68,68,0.3)", borderRadius: "8px", padding: "4px 8px", cursor: "pointer", fontSize: "0.78rem" }}>✕</button>
              </div>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
                <input value={fr.caption} onChange={(e) => updateFrame(idx, { caption: e.target.value })} placeholder={isHe ? "כתובית מסונכרנת לשקופית..." : "Synced caption..."} style={{ flex: 2, minWidth: "170px", padding: "6px 10px", borderRadius: "8px", background: "#1e293b", border: "1px solid #334155", color: "#fff", fontSize: "0.82rem" }} />
                <select value={fr.durationSec} onChange={(e) => updateFrame(idx, { durationSec: Number(e.target.value) })} style={{ padding: "6px 8px", borderRadius: "8px", background: "#1e293b", border: "1px solid #334155", color: "#fff", fontSize: "0.82rem" }}>
                  {durations.map((sec) => (<option key={sec} value={sec}>{sec}s</option>))}
                </select>
                <select value={fr.fxId || ""} onChange={(e) => { const v = e.target.value as BentoSoundFx | ""; updateFrame(idx, { fxId: v }); if (v) playBentoFx(v); }} style={{ padding: "6px 8px", borderRadius: "8px", background: "#1e293b", border: "1px solid #334155", color: "#fff", fontSize: "0.82rem" }}>
                  <option value="">{isHe ? "ללא אפקט" : "No FX"}</option>
                  <option value="whoosh">Whoosh</option>
                  <option value="pop">Pop</option>
                  <option value="chime">Chime</option>
                  <option value="bass_drop">Bass Drop</option>
                  <option value="fanfare">Fanfare</option>
                </select>
                <button type="button" onClick={() => toggleVoiceRecord(idx)} style={{ padding: "6px 10px", borderRadius: "8px", background: recordingIdx === idx ? "#ef4444" : "#1e293b", color: "#fff", border: "1px solid #475569", cursor: "pointer", fontSize: "0.8rem" }}>
                  {recordingIdx === idx ? (isHe ? "⏹ עצור" : "⏹ Stop") : (isHe ? "🎙️ הקלט" : "🎙️ Record")}
                </button>
                {fr.voiceDataUrl && (
                  <>
                    <button type="button" onClick={() => new Audio(fr.voiceDataUrl).play()} style={{ padding: "6px 8px", borderRadius: "8px", background: "#059669", color: "#fff", border: 0, cursor: "pointer", fontSize: "0.78rem" }}>▶</button>
                    <button type="button" onClick={() => updateFrame(idx, { voiceDataUrl: "" })} style={{ padding: "6px 8px", borderRadius: "8px", background: "#334155", color: "#cbd5e1", border: 0, cursor: "pointer", fontSize: "0.78rem" }}>🗑</button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {errorMsg && <div style={{ color: "#f87171", fontSize: "0.85rem", marginBottom: "10px" }}>{errorMsg}</div>}
      <button type="submit" disabled={saving} style={{ width: "100%", padding: "12px", borderRadius: "12px", background: accent, color: "#090d16", fontWeight: 900, fontSize: "0.98rem", border: 0, cursor: "pointer" }}>
        {saving ? (isHe ? "שומר ומפרסם..." : "Publishing...") : (isHe ? "🚀 פרסם כרטיס לפיד החי" : "🚀 Publish to Live Feed")}
      </button>
    </form>
  );
}