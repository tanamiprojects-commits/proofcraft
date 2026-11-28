"use client";

import React, { useState } from "react";
import { Globe, CheckCircle2, AlertTriangle, Loader2, ExternalLink, Copy, ShieldCheck } from "lucide-react";
import { BuilderProfile } from "@/lib/proofcraft-store";
import { syncProfileToCloud } from "@/lib/cloud-store";

export default function LiveUrlHealthChecker({
  isHe,
  userId,
  profile,
  setProfile,
  onNotify,
}: {
  isHe: boolean;
  userId?: string | null;
  profile?: BuilderProfile;
  setProfile?: React.Dispatch<React.SetStateAction<BuilderProfile>>;
  onNotify: (msg: string) => void;
}) {
  const [urlInput, setUrlInput] = useState("");
  const [checking, setChecking] = useState(false);
  const [savingProof, setSavingProof] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; cleanUrl: string; ms: number; msg: string } | null>(null);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    let raw = urlInput.trim();
    if (!raw) return;
    if (!/^https?:\/\//i.test(raw)) raw = "https://" + raw;
    let parsed: URL;
    try { parsed = new URL(raw); } catch {
      setResult({ ok: false, cleanUrl: raw, ms: 0, msg: isHe ? "פורמט כתובת לא תקין." : "Invalid URL format." });
      return;
    }
    setChecking(true);
    setResult(null);
    const t0 = performance.now();
    try {
      await fetch(parsed.toString(), { mode: "no-cors", cache: "no-store" });
      const elapsed = Math.max(12, Math.round(performance.now() - t0));
      const isHttps = parsed.protocol === "https:";
      setResult({
        ok: true,
        cleanUrl: parsed.toString(),
        ms: elapsed,
        msg: isHe
          ? `הקישור חי ומגיב (${elapsed}ms) · ${isHttps ? "מאובטח SSL (HTTPS)" : "ללא HTTPS"}`
          : `Live & Reachable (${elapsed}ms) · ${isHttps ? "SSL Secured (HTTPS)" : "HTTP"}`,
      });
    } catch {
      setResult({
        ok: false,
        cleanUrl: parsed.toString(),
        ms: 0,
        msg: isHe ? "השרת לא הגיב. ודא שהאתר פורסם לאוויר." : "Host unreachable. Verify the site is live.",
      });
    } finally { setChecking(false); }
  };

  const handleSaveToPortfolio = async (cleanUrl: string) => {
    if (!profile || !setProfile) return;
    setSavingProof(true);
    const nextProf: BuilderProfile = { ...profile, projectLiveUrl: cleanUrl };
    setProfile(nextProf);
    await syncProfileToCloud(userId || null, nextProf);
    setSavingProof(false);
    onNotify(isHe ? "הקישור החי נשמר לתיק העבודות הציבורי שלך!" : "Verified live URL saved to your public portfolio!");
  };

  return (
    <div className="card-surface" style={{ padding: "12px 14px", marginBottom: 12, borderRadius: 14, border: "1px solid rgba(56,189,248,0.28)", background: "rgba(15,23,42,0.85)" }}>
      <form onSubmit={handleVerify} style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 800, color: "#38bdf8" }}>
          <Globe size={14} />
          <span>{isHe ? "בדיקת תקינות קישור חי:" : "Live URL Health Check:"}</span>
        </div>
        <input dir="ltr" type="text" value={urlInput} onChange={(e) => setUrlInput(e.target.value)} placeholder="https://your-project.vercel.app" className="input-dark" style={{ flex: 1, minWidth: 210, height: 34, fontSize: 12 }} />
        <button type="submit" disabled={checking} className="btn-primary" style={{ width: "auto", height: 34, padding: "0 14px", fontSize: 12, background: "#38bdf8", color: "#0a0b0e" }}>
          {checking ? <Loader2 size={13} className="animate-spin" /> : (isHe ? "בדוק קישור חי" : "Verify Live Link")}
        </button>
      </form>
      {result && (
        <div style={{ marginTop: 10, padding: "8px 12px", borderRadius: 10, background: result.ok ? "rgba(52,211,153,0.12)" : "rgba(248,113,113,0.12)", border: `1px solid ${result.ok ? "rgba(52,211,153,0.35)" : "rgba(248,113,113,0.35)"}`, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: result.ok ? "#34d399" : "#f87171", fontWeight: 700 }}>
            {result.ok ? <CheckCircle2 size={14} /> : <AlertTriangle size={14} />}
            <span>{result.msg}</span>
          </div>
          {result.ok && (
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {profile && setProfile && (
                <button type="button" onClick={() => handleSaveToPortfolio(result.cleanUrl)} disabled={savingProof} className="btn-primary" style={{ width: "auto", height: 28, padding: "0 10px", fontSize: 11, background: "#34d399", color: "#0a0b0e" }}>
                  <ShieldCheck size={11} /> {savingProof ? "..." : (isHe ? "שמור לתיק העבודות" : "Save to Portfolio")}
                </button>
              )}
              <button type="button" onClick={() => { navigator.clipboard?.writeText(result.cleanUrl); onNotify(isHe ? "הקישור הועתק!" : "URL copied!"); }} className="btn-ghost" style={{ height: 28, padding: "0 10px", fontSize: 11 }}>
                <Copy size={11} /> {isHe ? "העתק" : "Copy"}
              </button>
              <a href={result.cleanUrl} target="_blank" rel="noopener noreferrer" className="btn-ghost" style={{ height: 28, padding: "0 10px", fontSize: 11 }}>
                <ExternalLink size={11} /> {isHe ? "פתח" : "Open"}
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  );
}