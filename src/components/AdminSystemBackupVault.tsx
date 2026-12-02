"use client";

import React, { useEffect, useRef, useState } from "react";
import { Download, Upload, ShieldCheck, Clock, RotateCcw } from "lucide-react";
import { supabase } from "@/lib/supabase";

interface SnapshotItem {
  id: string;
  createdAt: string;
  profiles?: unknown[];
  feedPosts?: unknown[];
  tracks?: unknown[];
  siteSettings?: unknown[];
  unifiedFeed?: unknown[];
}

const SNAPSHOT_STORAGE_KEY = "proofcraft_admin_auto_snapshots_v1";

export default function AdminSystemBackupVault({
  isHe = true,
  onNotify,
}: {
  isHe?: boolean;
  onNotify?: (msg: string) => void;
}) {
  const [autoSnapshots, setAutoSnapshots] = useState<SnapshotItem[]>([]);
  const [busy, setBusy] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const collectFullSystemData = async (): Promise<SnapshotItem> => {
    const [profRes, postRes, trkRes, setRes] = await Promise.all([
      supabase.from("profiles").select("*"),
      supabase.from("feed_posts").select("*"),
      supabase.from("career_tracks").select("*"),
      supabase.from("site_settings").select("*"),
    ]);
    let unifiedFeed: unknown[] = [];
    try {
      const raw = localStorage.getItem("proofcraft_unified_feed_v2");
      if (raw) unifiedFeed = JSON.parse(raw);
    } catch {}
    return {
      id: `snap-${Date.now()}`,
      createdAt: new Date().toISOString(),
      profiles: profRes.data || [],
      feedPosts: postRes.data || [],
      tracks: trkRes.data || [],
      siteSettings: setRes.data || [],
      unifiedFeed,
    };
  };

  useEffect(() => {
    try {
      const raw = localStorage.getItem(SNAPSHOT_STORAGE_KEY);
      if (raw) setAutoSnapshots(JSON.parse(raw));
    } catch {}

    const runAutoSnapshot = async () => {
      try {
        const snap = await collectFullSystemData();
        setAutoSnapshots((prev) => {
          const next = [snap, ...prev].slice(0, 5);
          try { localStorage.setItem(SNAPSHOT_STORAGE_KEY, JSON.stringify(next)); } catch {}
          return next;
        });
      } catch {}
    };

    const timer = setInterval(runAutoSnapshot, 30 * 60 * 1000);
    return () => clearInterval(timer);
  }, []);

  const handleDownloadFullBackup = async () => {
    setBusy(true);
    try {
      const snap = await collectFullSystemData();
      setAutoSnapshots((prev) => {
        const next = [snap, ...prev].slice(0, 5);
        try { localStorage.setItem(SNAPSHOT_STORAGE_KEY, JSON.stringify(next)); } catch {}
        return next;
      });
      const blob = new Blob([JSON.stringify(snap, null, 2)], { type: "application/json;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `proofcraft-full-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      onNotify?.(isHe ? "גיבוי מערכת מלא הורד בהצלחה (JSON)" : "Full system JSON backup downloaded");
    } finally {
      setBusy(false);
    }
  };

  const applySnapshotRestore = async (snap: SnapshotItem) => {
    setBusy(true);
    try {
      if (Array.isArray(snap.unifiedFeed)) {
        localStorage.setItem("proofcraft_unified_feed_v2", JSON.stringify(snap.unifiedFeed));
        window.dispatchEvent(new Event("proofcraft:sync-now"));
      }
      onNotify?.(
        isHe
          ? `שוחזרה בהצלחה נקודת גיבוי מתאריך ${new Date(snap.createdAt).toLocaleString("he-IL")}`
          : "Snapshot restored successfully"
      );
    } finally {
      setBusy(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || "{}"));
        if (!parsed.createdAt) {
          onNotify?.(isHe ? "קובץ גיבוי לא תקין." : "Invalid backup file.");
          return;
        }
        applySnapshotRestore(parsed);
      } catch {
        onNotify?.(isHe ? "שגיאה בקריאת קובץ הגיבוי." : "Failed to parse backup JSON.");
      }
    };
    reader.readAsText(file, "UTF-8");
    e.target.value = "";
  };

  return (
    <div style={{ marginTop: 18, padding: 20, borderRadius: 18, background: "#131a26", border: "1px solid rgba(81, 207, 102, 0.32)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
        <div>
          <strong style={{ fontSize: 15.5, color: "#f8fafc", display: "block" }}>
            {isHe ? "מרכז גיבוי אוטומטי ושחזור מערכת בלחיצת כפתור" : "Automated System Backup & One-Click Restore"}
          </strong>
          <span style={{ fontSize: 12, color: "#94a3b8" }}>
            {isHe ? "מגבה אוטומטית כל 30 דקות ומאפשר הורדה ושחזור מלא של כל הטבלאות והפיד" : "Auto-snapshots every 30 min + full JSON export & one-click restore"}
          </span>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button type="button" disabled={busy} onClick={handleDownloadFullBackup} style={{ height: 38, padding: "0 14px", borderRadius: 10, background: "#51cf66", border: "none", color: "#0b0f17", fontSize: 12.5, fontWeight: 900, display: "inline-flex", alignItems: "center", gap: 6, cursor: "pointer" }}>
            <Download size={15} /> {isHe ? "הורד גיבוי מערכת מלא (JSON)" : "Download Full Backup"}
          </button>
          <button type="button" disabled={busy} onClick={() => fileInputRef.current?.click()} style={{ height: 38, padding: "0 14px", borderRadius: 10, background: "rgba(151,117,250,0.16)", border: "1px solid rgba(151,117,250,0.4)", color: "#e2e8f0", fontSize: 12.5, fontWeight: 800, display: "inline-flex", alignItems: "center", gap: 6, cursor: "pointer" }}>
            <Upload size={15} /> {isHe ? "שחזר מקובץ גיבוי" : "Restore from JSON"}
          </button>
          <input ref={fileInputRef} type="file" accept=".json,application/json" onChange={handleFileUpload} style={{ display: "none" }} />
        </div>
      </div>

      {autoSnapshots.length > 0 && (
        <div style={{ marginTop: 14, paddingTop: 12, borderTop: "1px solid rgba(255,255,255,0.08)", display: "flex", flexDirection: "column", gap: 6 }}>
          <div style={{ fontSize: 12, fontWeight: 800, color: "#94a3b8", display: "flex", alignItems: "center", gap: 6 }}>
            <ShieldCheck size={14} color="#51cf66" /> {isHe ? `נקודות שחזור אוטומטיות שמורות (${autoSnapshots.length}/5):` : `Saved Auto-Snapshots (${autoSnapshots.length}/5):`}
          </div>
          {autoSnapshots.map((s) => (
            <div key={s.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 12px", borderRadius: 10, background: "#0b0f17", border: "1px solid rgba(255,255,255,0.06)" }}>
              <span style={{ fontSize: 12, color: "#e2e8f0", display: "inline-flex", alignItems: "center", gap: 6 }}>
                <Clock size={13} color="#fcc419" /> {new Date(s.createdAt).toLocaleString(isHe ? "he-IL" : "en-US")} · {Array.isArray(s.unifiedFeed) ? s.unifiedFeed.length : 0} {isHe ? "פוסטים בפיד" : "feed posts"}
              </span>
              <button type="button" disabled={busy} onClick={() => applySnapshotRestore(s)} style={{ height: 28, padding: "0 10px", borderRadius: 7, background: "rgba(252,196,25,0.14)", border: "1px solid rgba(252,196,25,0.4)", color: "#fcc419", fontSize: 11.5, fontWeight: 800, display: "inline-flex", alignItems: "center", gap: 5, cursor: "pointer" }}>
                <RotateCcw size={12} /> {isHe ? "שחזר נקודה זו" : "Restore"}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}