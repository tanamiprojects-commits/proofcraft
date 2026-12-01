"use client";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { SurgicalFilterMode, analyzeAndFilterContext, validateAndInspectMediaFile } from "@/lib/context-smart-analyzer";
import ContextIntelligencePanel from "@/components/ContextIntelligencePanel";
import { CATEGORY_META, ContextStudioConfig, DEFAULT_STUDIO_CONFIG, PacketCategory, SupportedLang, buildContextPackets, detectLanguageFromText } from "@/lib/context-packet-engine";
import { loadPersistentPosts, savePersistentPosts, UnifiedGrowthPost } from "@/lib/unified-growth-engine";
import { ArrowDownCircle, Check, ChevronDown, ChevronUp, ClipboardPaste, Copy, Download, FileCode2, FolderUp, HelpCircle, PictureInPicture2, Send, ShieldCheck, Sparkles, Terminal, Trash2 } from "lucide-react";

interface Props { embeddedInMethod?: boolean; defaultStageLabel?: string; externalLang?: SupportedLang; }

export default function ProofCraftContextStudio({ defaultStageLabel = "", externalLang }: Props) {
  const [config, setConfig] = useState<ContextStudioConfig>(DEFAULT_STUDIO_CONFIG);
  const [rawInput, setRawInput] = useState("");
  const [category, setCategory] = useState<PacketCategory>("terminal_output");
  const [projectTitle, setProjectTitle] = useState("ProofCraft & Tanami360");
  const [stageLabel] = useState(defaultStageLabel);
  const [maskSecrets, setMaskSecrets] = useState(true);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [publishedFeed, setPublishedFeed] = useState(false);
  const [activePart, setActivePart] = useState(0);
  const [pipNotice, setPipNotice] = useState("");
  const [guideOpen, setGuideOpen] = useState(false);
  const [handoffActive, setHandoffActive] = useState(false);
  const [filterMode, setFilterMode] = useState<SurgicalFilterMode>("full_with_summary");
  const [scanFileName, setScanFileName] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const [showAdvancedTools, setShowAdvancedTools] = useState(false);
  const [showPacketPreview, setShowPacketPreview] = useState(false);
  const resultsStationRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    fetch("/api/context-studio-config").then((r) => r.json()).then((d) => { if (d?.ok && d?.config) setConfig(d.config); }).catch(() => {});
  }, []);

  const effectiveLang: SupportedLang = useMemo(() => {
    if (externalLang) return externalLang;
    if (!config.autoDetectLanguage) return "he";
    return detectLanguageFromText(rawInput, "he");
  }, [rawInput, config.autoDetectLanguage, externalLang]);

  const isHe = effectiveLang === "he";
  const hasInput = rawInput.trim().length > 0;
  const lineCount = useMemo(() => (rawInput ? rawInput.split("\n").length : 0), [rawInput]);
  const analysis = useMemo(() => analyzeAndFilterContext(rawInput, filterMode), [rawInput, filterMode]);
  const enrichedInput = useMemo(() => (hasInput ? `${isHe ? analysis.executiveBriefHe : analysis.executiveBriefEn}\n\n${analysis.filteredText}\n\n---\nPackaged with Tanami360 Smart Context Method (https://tanami360.com)` : ""), [hasInput, isHe, analysis]);
  const result = useMemo(() => buildContextPackets({ rawInput: enrichedInput, category, lang: effectiveLang, projectTitle, stageLabel, chunkLimit: Math.max(config.defaultChunkLimit || 1500000, 1500000), maskSecrets }), [enrichedInput, category, effectiveLang, projectTitle, stageLabel, config.defaultChunkLimit, maskSecrets]);
  const scrollToResults = () => { setTimeout(() => { resultsStationRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }); }, 110); };

  const handleLoadLiveDemo = () => {
    const demoLog = [
      "PS S:\\Projects\\demo-app> npm run build",
      "Creating an optimized production build ...",
      "Running TypeScript ...",
      "src/app/checkout/page.tsx(42,18): error TS2339: Property 'discountAmount' does not exist on type 'CartSummary'.",
      "Failed to type check.",
      `STRIPE_SECRET_KEY=${["sk", "live", "51DemoKeyExample987654321"].join("_")}`
    ].join("\n");
    setScanFileName("build-log-demo.txt");
    setRawInput(demoLog);
    setActivePart(0);
    setPublishedFeed(false);
    scrollToResults();
  };

  const handlePasteClipboard = async () => { try { const txt = await navigator.clipboard.readText(); if (txt) { setScanFileName(""); setRawInput(txt); setActivePart(0); setPublishedFeed(false); scrollToResults(); } } catch {} };

  const processIncomingFile = async (file: File) => {
    setScanFileName(file.name);
    setPublishedFeed(false);
    const check = await validateAndInspectMediaFile(file, isHe);
    if (!check.ok) { setPipNotice(check.error || "Blocked"); setTimeout(() => setPipNotice(""), 4000); return; }
    if (check.summaryText) { setRawInput(check.summaryText); setActivePart(0); scrollToResults(); return; }
    const reader = new FileReader();
    reader.onload = () => { setRawInput(String(reader.result || "")); setActivePart(0); scrollToResults(); };
    reader.readAsText(file);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => { const f = e.target.files?.item(0); if (f) await processIncomingFile(f); };
  const handleCopyPacket = async (idx: number) => { const pkt = result.packets.at(idx); if (!pkt) return; await navigator.clipboard.writeText(pkt.content); setCopiedIdx(idx); setHandoffActive(true); setTimeout(() => setCopiedIdx(null), 3000); };
  const handleDownloadPacket = (idx: number) => { const pkt = result.packets.at(idx); if (!pkt) return; const blob = new Blob([pkt.content], { type: "text/markdown;charset=utf-8" }); const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = pkt.filename; a.click(); URL.revokeObjectURL(url); };

  const handlePublishInsightToFeed = () => {
    const safePacket = buildContextPackets({ rawInput: enrichedInput, category, lang: effectiveLang, projectTitle, stageLabel, chunkLimit: 1500000, maskSecrets: true }).packets.at(0);
    if (!safePacket) return;
    const existing = loadPersistentPosts(true);
    const now = new Date();
    const expires = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    const newPost: UnifiedGrowthPost = {
      id: `ctx_${Date.now()}`,
      authorName: "Tanami360 Context Engine",
      projectTitle: isHe ? `חבילת הקשר מאומתת: ${projectTitle}` : `Verified Context Packet: ${projectTitle}`,
      summary: isHe
        ? `נותחו ${lineCount.toLocaleString()} שורות (${analysis.errorLines.length} שגיאות, ${result.maskedSecretsCount} מפתחות הוסתרו אוטומטית). מוכן להזנה לצ׳אט AI.`
        : `Analyzed ${lineCount.toLocaleString()} lines (${analysis.errorLines.length} errors, ${result.maskedSecretsCount} keys masked). Ready for AI chat.`,
      liveUrl: "https://tanami360.com",
      assetKind: "context_pack",
      priceBadge: isHe ? "מאומת Context OS" : "Context OS Verified",
      ctaLabel: isHe ? "פתח ב-Context Studio" : "Open Context Studio",
      imageUrl: "",
      videoUrl: "",
      overlayCaption: projectTitle,
      overlaySticker: "🧠",
      overlayPosition: "bottom",
      slides: [],
      verifyCount: 1,
      clickCount: 0,
      shareCount: 0,
      feedbacks: [],
      createdAt: now.toISOString(),
      expiresAt: expires.toISOString(),
      sourceModule: "context_studio",
    };
    savePersistentPosts([newPost, ...existing]);
    setPublishedFeed(true);
    setPipNotice(isHe ? "פורסם בהצלחה לפיד המאוחד ולאדמין (עם הסתרת מפתחות מלאה) ✓" : "Published to Growth Feed & Admin (secrets masked) ✓");
    setTimeout(() => setPipNotice(""), 4000);
  };

  const openFloatingWindow = async () => {
    try {
      const w = window as unknown as { documentPictureInPicture?: { requestWindow: (o: { width: number; height: number }) => Promise<Window> } };
      if (w.documentPictureInPicture) { const pipWin = await w.documentPictureInPicture.requestWindow({ width: 540, height: 680 }); pipWin.location.href = "/context-studio?floating=1"; }
      else { window.open("/context-studio?floating=1", "ProofCraftContextPIP", "width=560,height=720,top=80,left=80"); }
      setPipNotice(isHe ? "נפתח חלון צף מעל כל מסך ✓" : "Floating window opened ✓"); setTimeout(() => setPipNotice(""), 3000);
    } catch { window.open("/context-studio?floating=1", "_blank"); }
  };

  if (!config.enabled) return null;
  const currentPacket = result.packets.at(Math.min(activePart, result.packets.length - 1)) || result.packets.at(0);
  const activeMeta = CATEGORY_META[category];
  return (
    <section dir={isHe ? "rtl" : "ltr"} style={{ padding: 24, borderRadius: 22, border: "1px solid rgba(151,117,250,0.32)", background: "#131a26", color: "#f8fafc", display: "flex", flexDirection: "column", gap: 20, boxShadow: "0 20px 50px rgba(0,0,0,0.45)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, paddingBottom: 16, borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 44, height: 44, borderRadius: 14, background: "linear-gradient(135deg, rgba(151,117,250,0.22), rgba(36,129,204,0.22))", border: "1px solid rgba(151,117,250,0.45)", display: "flex", alignItems: "center", justifyContent: "center", color: "#9775fa" }}><Terminal size={22} /></div>
          <div>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 11, fontWeight: 800, color: "#9775fa", textTransform: "uppercase", letterSpacing: 0.5 }}><Sparkles size={12} /> Tanami360 Context OS</div>
            <h1 style={{ fontSize: 20, fontWeight: 900, margin: "2px 0 0", color: "#f8fafc" }}>{isHe ? "סטודיו חבילות הקשר חכם לצ׳אט (Context Studio)" : "Smart AI Context Packet Studio"}</h1>
            <p style={{ fontSize: 13, color: "#94a3b8", margin: "4px 0 0" }}>{isHe ? "3 תחנות מודרכות: מזינים פלט או קובץ ← מקבלים ניתוח וניקוי מפתחות ← מעתיקים לצ׳אט AI" : "3 guided stations: Input logs/files -> Auto-analyze & mask keys -> Copy for AI chat"}</p>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <button type="button" onClick={() => setGuideOpen(!guideOpen)} style={{ height: 36, padding: "0 14px", borderRadius: 10, background: "rgba(36,129,204,0.14)", border: "1px solid rgba(36,129,204,0.38)", color: "#60a5fa", fontSize: 12.5, fontWeight: 700, display: "inline-flex", alignItems: "center", gap: 6, cursor: "pointer" }}><HelpCircle size={15} /> {isHe ? (guideOpen ? "סגור הסבר" : "איך זה עובד? (30 שניות)") : "How it works"}</button>
          <button type="button" onClick={openFloatingWindow} style={{ height: 36, padding: "0 14px", borderRadius: 10, background: "rgba(151,117,250,0.14)", border: "1px solid rgba(151,117,250,0.38)", color: "#c4b5fd", fontSize: 12.5, fontWeight: 700, display: "inline-flex", alignItems: "center", gap: 6, cursor: "pointer" }}><PictureInPicture2 size={15} /> {isHe ? "חלון צף מעל המסך" : "Float Window"}</button>
        </div>
      </div>

      {pipNotice && <div style={{ padding: "12px 16px", borderRadius: 12, background: "rgba(81,207,102,0.14)", border: "1px solid rgba(81,207,102,0.4)", color: "#51cf66", fontSize: 13, fontWeight: 700 }}>{pipNotice}</div>}

      {guideOpen && (
        <div style={{ padding: 16, borderRadius: 16, background: "#0b0f17", border: "1px solid rgba(151,117,250,0.3)", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
          <div style={{ padding: 14, borderRadius: 12, background: "#131a26", border: "1px solid rgba(36,129,204,0.25)" }}><div style={{ fontSize: 13, fontWeight: 900, color: "#2481cc", marginBottom: 4 }}>{isHe ? "תחנה 1: מזינים חומר גלם" : "Station 1: Add Input"}</div><p style={{ fontSize: 12, color: "#cbd5e1", margin: 0, lineHeight: 1.5 }}>{isHe ? "מדביקים פלט טרמינל, קוד ארוך, או גוררים תמונה/סרטון/קובץ." : "Paste terminal logs, code, or drop an image/video/file."}</p></div>
          <div style={{ padding: 14, borderRadius: 12, background: "#131a26", border: "1px solid rgba(81,207,102,0.25)" }}><div style={{ fontSize: 13, fontWeight: 900, color: "#51cf66", marginBottom: 4 }}>{isHe ? "תחנה 2: המערכת מסדרת ומגנה" : "Station 2: Auto-Analysis & Safety"}</div><p style={{ fontSize: 12, color: "#cbd5e1", margin: 0, lineHeight: 1.5 }}>{isHe ? "המנוע מאתר שגיאות, מסתיר מפתחות API אוטומטית ומכין תקציר ברור." : "Detects errors, masks API secrets, and builds an executive summary."}</p></div>
          <div style={{ padding: 14, borderRadius: 12, background: "#131a26", border: "1px solid rgba(252,196,25,0.25)" }}><div style={{ fontSize: 13, fontWeight: 900, color: "#fcc419", marginBottom: 4 }}>{isHe ? "תחנה 3: מעתיקים לצ׳אט וממשיכים" : "Station 3: Send to AI Chat"}</div><p style={{ fontSize: 12, color: "#cbd5e1", margin: 0, lineHeight: 1.5 }}>{isHe ? "לוחצים 'העתק חבילה לצ׳אט' או מורידים קובץ .md ומדביקים בשיחה." : "Copy the structured packet or download .md and paste into your AI chat."}</p></div>
        </div>
      )}
      <div style={{ padding: 20, borderRadius: 18, background: "#0b0f17", border: "1px solid rgba(36,129,204,0.32)", display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ width: 28, height: 28, borderRadius: "50%", background: "#2481cc", color: "#ffffff", fontWeight: 900, fontSize: 13.5, display: "inline-flex", alignItems: "center", justifyContent: "center" }}>1</span>
            <div>
              <strong style={{ fontSize: 15.5, color: "#f8fafc", display: "block" }}>{isHe ? "תחנה 1: הזנת פלט, קוד או קובץ לסריקה" : "Station 1: Provide Output, Code, or File"}</strong>
              <span style={{ fontSize: 12, color: "#94a3b8" }}>{isHe ? "בחר מה תרצה שהצ׳אט החכם יבצע, והדבק או העלה את החומר שלך למטה" : "Choose the AI objective and paste or upload your input below"}</span>
            </div>
          </div>
          {hasInput && (<button type="button" onClick={() => { setRawInput(""); setScanFileName(""); setActivePart(0); setHandoffActive(false); setShowAdvancedTools(false); setPublishedFeed(false); }} style={{ height: 32, padding: "0 12px", borderRadius: 9, background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.4)", color: "#fca5a5", fontSize: 12, fontWeight: 700, display: "inline-flex", alignItems: "center", gap: 6, cursor: "pointer" }}><Trash2 size={13} /> {isHe ? "נקה והתחל מחדש" : "Clear & Start Over"}</button>)}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
          <div><label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#94a3b8", marginBottom: 6 }}>{isHe ? "מה תרצה שהצ׳אט החכם יעשה עם החומר?" : "What should the AI chat do?"}</label><select value={category} onChange={(e) => { setCategory(e.target.value as PacketCategory); setActivePart(0); }} style={{ height: 42, padding: "0 12px", borderRadius: 10, background: "#131a26", border: "1px solid rgba(255,255,255,0.12)", color: "#f8fafc", fontSize: 13, width: "100%" }}>{(Object.keys(CATEGORY_META) as PacketCategory[]).map((key) => (<option key={key} value={key}>{isHe ? CATEGORY_META[key].labelHe : CATEGORY_META[key].labelEn}</option>))}</select></div>
          <div><label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#94a3b8", marginBottom: 6 }}>{isHe ? "שם הפרויקט (לזיהוי מהיר בכותרת החבילה)" : "Project Name"}</label><input type="text" value={projectTitle} onChange={(e) => setProjectTitle(e.target.value)} style={{ height: 42, padding: "0 12px", borderRadius: 10, background: "#131a26", border: "1px solid rgba(255,255,255,0.12)", color: "#f8fafc", fontSize: 13, width: "100%" }} /></div>
        </div>

        <div onDragOver={(e) => { e.preventDefault(); setDragOver(true); }} onDragLeave={() => setDragOver(false)} onDrop={async (e) => { e.preventDefault(); setDragOver(false); const f = e.dataTransfer.files?.item(0); if (f) await processIncomingFile(f); }} style={{ padding: 16, borderRadius: 14, border: dragOver ? "1.5px dashed #51cf66" : "1.5px dashed rgba(36,129,204,0.45)", background: dragOver ? "rgba(81,207,102,0.1)" : "#131a26", display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button type="button" onClick={handlePasteClipboard} style={{ height: 38, padding: "0 14px", borderRadius: 10, background: "#2481cc", border: "none", color: "#ffffff", fontSize: 12.5, fontWeight: 800, display: "inline-flex", alignItems: "center", gap: 6, cursor: "pointer" }}><ClipboardPaste size={15} /> {isHe ? "הדבק מהלוח (Ctrl+V)" : "Paste from Clipboard"}</button>
              <button type="button" onClick={handleLoadLiveDemo} style={{ height: 38, padding: "0 14px", borderRadius: 10, background: "rgba(252,196,25,0.14)", border: "1px solid rgba(252,196,25,0.45)", color: "#fcc419", fontSize: 12.5, fontWeight: 800, cursor: "pointer" }}>{isHe ? "נסה עם דוגמה חיה ✨" : "Try Live Demo ✨"}</button>
              <label style={{ height: 38, padding: "0 14px", borderRadius: 10, background: "rgba(81,207,102,0.14)", border: "1px solid rgba(81,207,102,0.45)", color: "#51cf66", fontSize: 12.5, fontWeight: 800, display: "inline-flex", alignItems: "center", gap: 6, cursor: "pointer" }}><input type="file" accept=".txt,.log,.md,.json,.ts,.tsx,.js,.csv,.png,.jpg,.jpeg,.webp,.mp4,.webm" style={{ display: "none" }} onChange={handleFileUpload} /><FolderUp size={15} /> {isHe ? "בחר קובץ / תמונה / סרטון" : "Upload File / Image / Video"}</label>
            </div>
            <label style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 12.5, color: "#e2e8f0", fontWeight: 700, cursor: "pointer" }}><input type="checkbox" checked={maskSecrets} onChange={(e) => setMaskSecrets(e.target.checked)} style={{ accentColor: "#51cf66", width: 16, height: 16 }} /><span>{isHe ? "הסתר מפתחות API אוטומטית (מומלץ)" : "Auto-mask API keys"}</span></label>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            <span style={{ fontSize: 12, fontWeight: 800, color: "#94a3b8" }}>{isHe ? "תבניות מהירות למתחילים:" : "Quick Presets:"}</span>
            <button type="button" onClick={() => { setCategory("terminal_output"); setRawInput(isHe ? "ERROR: Build failed on route /api/checkout\nTypeError: Cannot read properties of undefined (reading 'id')\nמבקש אבחון מדויק ותיקון קוד נקי:" : "ERROR: Build failed on route /api/checkout\nTypeError: Cannot read properties of undefined (reading 'id')\nProvide root cause & clean fix:"); }} style={{ height: 30, padding: "0 12px", borderRadius: 8, background: "rgba(248,113,113,0.12)", border: "1px solid rgba(248,113,113,0.35)", color: "#f87171", fontSize: 11.5, fontWeight: 700, cursor: "pointer" }}>{isHe ? "אבחון שגיאת קוד" : "Debug Error"}</button>
            <button type="button" onClick={() => { setCategory("build_debug"); setRawInput(isHe ? "מטרה: תכנון דף נחיתה ממיר למוצר AI חדש.\nקהל יעד: בעלי עסקים קטנים.\nהנחיות: כתוב כותרת ראשית, 3 יתרונות, טבלת מחירים והנעה לפעולה:" : "Goal: High-converting landing page spec for a new AI tool.\nAudience: SMB founders.\nDeliverables: Hero headline, 3 value pillars, pricing & CTA:"); }} style={{ height: 30, padding: "0 12px", borderRadius: 8, background: "rgba(36,129,204,0.14)", border: "1px solid rgba(36,129,204,0.35)", color: "#60a5fa", fontSize: 11.5, fontWeight: 700, cursor: "pointer" }}>{isHe ? "תכנון דף נחיתה" : "Landing Page Spec"}</button>
            <button type="button" onClick={() => { setCategory("structured_prompt"); setRawInput(isHe ? "סכם את המסמך / ההצעה העסקית הבאה ל-5 נקודות החלטה, סיכונים וצעדים הבאים:\n[הדבק כאן את הטקסט]" : "Summarize the following business brief into 5 key decisions, risks, and next actions:\n[Paste text here]"); }} style={{ height: 30, padding: "0 12px", borderRadius: 8, background: "rgba(81,207,102,0.14)", border: "1px solid rgba(81,207,102,0.35)", color: "#51cf66", fontSize: 11.5, fontWeight: 700, cursor: "pointer" }}>{isHe ? "סיכום מסמך עסקי" : "Executive Brief"}</button>
          </div>
          <textarea rows={5} value={rawInput} onPaste={scrollToResults} onChange={(e) => { setRawInput(e.target.value); setActivePart(0); setPublishedFeed(false); }} placeholder={isHe ? "או הדבק כאן ישירות טקסט, פלט מ-PowerShell, קוד, או גרור לכאן קובץ / צילום מסך..." : "Or paste logs/code directly here, or drag & drop a file/screenshot..."} style={{ width: "100%", padding: 12, borderRadius: 10, background: "#0b0f17", border: "1px solid rgba(255,255,255,0.12)", color: "#f8fafc", fontFamily: "monospace", fontSize: 12.5, lineHeight: 1.5, height: 128, resize: "vertical" }} />
        </div>
      </div>
      {!hasInput ? (
        <div style={{ padding: 24, borderRadius: 18, background: "rgba(11,15,23,0.7)", border: "1.5px dashed rgba(148,163,184,0.3)", textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
          <ArrowDownCircle size={26} color="#9775fa" />
          <div style={{ fontSize: 15, fontWeight: 900, color: "#f8fafc" }}>{isHe ? "ממתין לחומר הגלם שלך בתחנה 1 למעלה" : "Waiting for your input in Station 1"}</div>
          <p style={{ fontSize: 13, color: "#94a3b8", maxWidth: 540, margin: 0, lineHeight: 1.6 }}>{isHe ? "ברגע שתדביק פלט או תגרור קובץ, יופיעו כאן אוטומטית: (2) סיכום הממצאים, זיהוי השגיאות וניקוי המפתחות, ו-(3) כפתור העתקה, הורדה ופרסום לפיד." : "Once you paste text or drop a file, Station 2 and Station 3 will appear right here."}</p>
        </div>
      ) : (
        <div ref={resultsStationRef} style={{ scrollMarginTop: 84, display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ padding: 20, borderRadius: 18, background: "#0b0f17", border: "1px solid rgba(81,207,102,0.35)", display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}><span style={{ width: 28, height: 28, borderRadius: "50%", background: "#51cf66", color: "#0b0f17", fontWeight: 900, fontSize: 13.5, display: "inline-flex", alignItems: "center", justifyContent: "center" }}>2</span><strong style={{ fontSize: 15.5, color: "#f8fafc" }}>{isHe ? "תחנה 2: מה המערכת מצאה בחומר שהזנת" : "Station 2: What We Found"}</strong></div>
              <span style={{ fontSize: 12, color: "#94a3b8" }}>{scanFileName ? `${isHe ? "קובץ:" : "File:"} ${scanFileName} · ` : ""}{isHe ? `${lineCount.toLocaleString()} שורות · ~${result.estimatedTokens.toLocaleString()} טוקנים` : `${lineCount.toLocaleString()} lines`}</span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 10 }}>
              <div style={{ padding: 14, borderRadius: 12, background: "#131a26", border: "1px solid rgba(255,255,255,0.08)" }}><div style={{ fontSize: 11.5, color: "#94a3b8" }}>{isHe ? "מצב תקינות ושגיאות" : "Health & Errors"}</div><div style={{ fontSize: 14.5, fontWeight: 900, color: analysis.errorLines.length > 0 ? "#f87171" : "#51cf66", marginTop: 4 }}>{analysis.errorLines.length > 0 ? (isHe ? `זוהו ${analysis.errorLines.length} שורות שגיאה` : `${analysis.errorLines.length} Errors`) : (isHe ? "נקי משגיאות בנייה ✓" : "Clean ✓")}</div></div>
              <div style={{ padding: 14, borderRadius: 12, background: "#131a26", border: "1px solid rgba(255,255,255,0.08)" }}><div style={{ fontSize: 11.5, color: "#94a3b8" }}>{isHe ? "הגנת פרטיות ומפתחות" : "Secret Protection"}</div><div style={{ fontSize: 14.5, fontWeight: 900, color: result.maskedSecretsCount > 0 ? "#fcc419" : "#2481cc", marginTop: 4 }}>{result.maskedSecretsCount > 0 ? (isHe ? `הוסתרו ${result.maskedSecretsCount} מפתחות רגישים` : `${result.maskedSecretsCount} Masked`) : (isHe ? "לא נחשפו מפתחות API ✓" : "Safe ✓")}</div></div>
              <div style={{ padding: 14, borderRadius: 12, background: "#131a26", border: "1px solid rgba(255,255,255,0.08)" }}><div style={{ fontSize: 11.5, color: "#94a3b8" }}>{isHe ? "הנחיית הביצוע שנבחרה" : "Selected Directive"}</div><div style={{ fontSize: 13.5, fontWeight: 800, color: "#f8fafc", marginTop: 4 }}>{isHe ? activeMeta.labelHe : activeMeta.labelEn}</div></div>
            </div>
            <div style={{ padding: 14, borderRadius: 12, background: "rgba(36,129,204,0.1)", border: "1px solid rgba(36,129,204,0.32)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
              <div style={{ fontSize: 13, color: "#e2e8f0" }}><strong style={{ color: "#60a5fa" }}>{isHe ? "המלצת המערכת עבורך: " : "Recommended: "}</strong>{analysis.errorLines.length > 0 ? (isHe ? "סנן רק את שורות השגיאה והעתק לצ׳אט לקבלת תיקון מיידי." : "Isolate errors and copy.") : (isHe ? "החבילה מלאה ונקייה — עבור לתחנה 3 למטה והעתק, הורד או פרסם לפיד." : "Packet is ready below.")}</div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {analysis.errorLines.length > 0 && (<button type="button" onClick={() => { setFilterMode("errors_only"); setActivePart(0); setTimeout(() => handleCopyPacket(0), 60); }} style={{ height: 34, padding: "0 14px", borderRadius: 9, background: "#ef4444", border: "none", color: "#fff", fontSize: 12, fontWeight: 800, cursor: "pointer" }}>{isHe ? `סנן ${analysis.errorLines.length} שגיאות והעתק` : "Isolate Errors"}</button>)}
                {result.maskedSecretsCount > 0 && (<a href="/vault" style={{ height: 34, padding: "0 14px", borderRadius: 9, background: "rgba(81,207,102,0.14)", border: "1px solid rgba(81,207,102,0.4)", color: "#51cf66", fontSize: 12, fontWeight: 700, display: "inline-flex", alignItems: "center", gap: 6, textDecoration: "none" }}><ShieldCheck size={14} /> {isHe ? "שמור מפתחות בכספת" : "Save in Vault"}</a>)}
                <button type="button" onClick={() => setShowAdvancedTools(!showAdvancedTools)} style={{ height: 34, padding: "0 14px", borderRadius: 9, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.14)", color: "#cbd5e1", fontSize: 12, fontWeight: 700, display: "inline-flex", alignItems: "center", gap: 6, cursor: "pointer" }}>{showAdvancedTools ? <ChevronUp size={14} /> : <ChevronDown size={14} />} {isHe ? (showAdvancedTools ? "הסתר כלים מתקדמים" : "כלים מתקדמים (סינון, מפתחות ויומן מעקב)") : "Advanced Tools"}</button>
              </div>
            </div>
            {showAdvancedTools && (<div style={{ paddingTop: 6 }}><ContextIntelligencePanel rawInput={rawInput} projectTitle={projectTitle} analysis={analysis} filterMode={filterMode} isHe={isHe} onChangeFilter={(m: SurgicalFilterMode) => { setFilterMode(m); setActivePart(0); }} onLoadSnapshot={(txt: string, ttl: string) => { setRawInput(txt); setProjectTitle(ttl); setActivePart(0); }} onNotify={(m: string) => { setPipNotice(m); setTimeout(() => setPipNotice(""), 3000); }} /></div>)}
          </div>
          <div style={{ padding: 20, borderRadius: 18, background: "#0b0f17", border: "1px solid rgba(151,117,250,0.4)", display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}><span style={{ width: 28, height: 28, borderRadius: "50%", background: "#9775fa", color: "#0b0f17", fontWeight: 900, fontSize: 13.5, display: "inline-flex", alignItems: "center", justifyContent: "center" }}>3</span><strong style={{ fontSize: 15.5, color: "#f8fafc" }}>{isHe ? "תחנה 3: העבר לצ׳אט החכם או פרסם לפיד" : "Station 3: Send to AI Chat or Publish"}</strong></div>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 800, color: "#9775fa" }}><FileCode2 size={14} /> <span dir="ltr">{currentPacket?.filename}</span></span>
            </div>
            {result.packets.length > 1 && (<div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>{result.packets.map((p, i) => (<button key={p.partIndex} type="button" onClick={() => setActivePart(i)} style={{ height: 30, padding: "0 12px", borderRadius: 8, background: activePart === i ? "#9775fa" : "#131a26", border: "1px solid rgba(255,255,255,0.12)", color: activePart === i ? "#0b0f17" : "#cbd5e1", fontSize: 12, fontWeight: 800, cursor: "pointer" }}>{isHe ? `חלק ${p.partIndex}/${p.totalParts}` : `Part ${p.partIndex}/${p.totalParts}`}</button>))}</div>)}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 10 }}>
              <button type="button" onClick={() => handleCopyPacket(activePart)} style={{ height: 48, borderRadius: 12, background: copiedIdx === activePart ? "#51cf66" : "linear-gradient(135deg, #2481cc, #9775fa)", border: "none", color: copiedIdx === activePart ? "#0b0f17" : "#ffffff", fontSize: 14, fontWeight: 900, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8, cursor: "pointer" }}>{copiedIdx === activePart ? <Check size={17} /> : <Copy size={17} />} {copiedIdx === activePart ? (isHe ? "הועתק! הדבק בצ׳אט החכם ✓" : "Copied! ✓") : (isHe ? "העתק חבילה לצ׳אט החכם" : "Copy Packet for AI Chat")}</button>
              <button type="button" onClick={() => handleDownloadPacket(activePart)} style={{ height: 48, borderRadius: 12, background: "#131a26", border: "1px solid rgba(36,129,204,0.45)", color: "#60a5fa", fontSize: 14, fontWeight: 800, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8, cursor: "pointer" }}><Download size={17} /> {isHe ? "הורד קובץ (.md)" : "Download File (.md)"}</button>
              <button type="button" onClick={handlePublishInsightToFeed} style={{ height: 48, borderRadius: 12, background: publishedFeed ? "rgba(81,207,102,0.18)" : "rgba(252,196,25,0.14)", border: publishedFeed ? "1px solid rgba(81,207,102,0.5)" : "1px solid rgba(252,196,25,0.45)", color: publishedFeed ? "#51cf66" : "#fcc419", fontSize: 13.5, fontWeight: 800, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8, cursor: "pointer" }}><Send size={16} /> {publishedFeed ? (isHe ? "פורסם לפיד המאוחד ✓" : "Published to Feed ✓") : (isHe ? "פרסם ממצא לפיד" : "Publish to Feed")}</button>
            </div>
            {handoffActive && (<div style={{ padding: 14, borderRadius: 12, background: "rgba(81,207,102,0.12)", border: "1px solid rgba(81,207,102,0.4)", fontSize: 13, color: "#ecfdf5", lineHeight: 1.6 }}><strong style={{ color: "#51cf66" }}>{isHe ? "מעולה! החבילה שמורה כעת בלוח ההעתקה שלך: " : "Copied: "}</strong>{isHe ? "עבור לחלון הצ׳אט החכם והדבק (Ctrl+V). כשתקבל תשובה או פלט חדש, חזור לכאן ולחץ 'נקה והתחל מחדש' למעלה." : "Paste (Ctrl+V) in AI chat and return here for the next output."}</div>)}
            <div>
              <button type="button" onClick={() => setShowPacketPreview(!showPacketPreview)} style={{ height: 34, padding: "0 14px", borderRadius: 9, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.12)", color: "#94a3b8", fontSize: 12, fontWeight: 700, display: "inline-flex", alignItems: "center", gap: 6, cursor: "pointer" }}>{showPacketPreview ? <ChevronUp size={14} /> : <ChevronDown size={14} />} {isHe ? (showPacketPreview ? "הסתר תצוגה מקדימה של הקובץ" : "צפה בתוכן הקובץ לפני שליחה (אופציונלי)") : "Preview Packet Content"}</button>
              {showPacketPreview && (<pre dir={isHe ? "rtl" : "ltr"} style={{ marginTop: 10, height: 240, overflow: "auto", padding: 14, borderRadius: 12, background: "#05070a", border: "1px solid rgba(151,117,250,0.28)", color: "#e2e8f0", fontSize: 12, lineHeight: 1.6, whiteSpace: "pre-wrap" }}>{currentPacket && currentPacket.content.length > 18000 ? `${currentPacket.content.slice(0, 11000)}\n\n... [תצוגה מקדימה — הקובץ המלא יירד בשלמותו בלחיצה על הורד קובץ] ...\n\n${currentPacket.content.slice(-3500)}` : currentPacket?.content}</pre>)}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}