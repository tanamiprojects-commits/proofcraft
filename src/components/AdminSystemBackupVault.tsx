"use client";
import React, { useEffect, useState } from "react";
import { Database, Download, Upload, RotateCcw, CheckCircle2, ShieldCheck, Clock } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { loadPersistentPosts, savePersistentPosts, UnifiedGrowthPost } from "@/lib/unified-growth-engine";

interface BackupSnapshot {
  version: string;
  createdAt: string;
  tables: Record<string, unknown>;
  unifiedFeed: UnifiedGrowthPost[];
}

const AUTO_BACKUP_KEY = "proofcraft_admin_auto_snapshots_v1";

export default function AdminSystemBackupVault({ isHe = true, onNotify }: { isHe?: boolean; onNotify?: (msg: string) => void }) {
  const [busy, setBusy] = useState(false);
  const [autoSnapshots, setAutoSnapshots] = useState<BackupSnapshot[]>([]);

  const buildFullSnapshot = async (): Promise<BackupSnapshot> => {
    const tables: Record<string, unknown> = {};
    for (const tbl of ["profiles", "feed_posts", "career_tracks", "site_settings", "support_tickets", "admin_audit_logs"]) {
      const { data } = await supabase.from(tbl).select("*").limit(500);
      tables[tbl] = data || [];
    }
    return {
      version: "ProofCraft-OS-v3",
      createdAt: new Date().toISOString(),
      tables,
      unifiedFeed: loadPersistentPosts(isHe),
    };
  };

  useEffect(() => {
    try {
      const raw = localStorage.getItem(AUTO_BACKUP_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      if (Array.isArray(parsed)) setAutoSnapshots(parsed);
    } catch {}

    const runAutoBackup = async () => {
      try {
        const snap = await buildFullSnapshot();
        const raw = localStorage.getItem(AUTO_BACKUP_KEY);
        const prev: BackupSnapshot[] = raw ? JSON.parse(raw) : [];
        const lastTime = prev.at(0)?.createdAt ? new Date(prev.at(0)!.createdAt).getTime() : 0;
        if (Date.now() - lastTime > 30 * 60 * 1000) {
          const next = [snap, ...prev].slice(0, 5);
          localStorage.setItem(AUTO_BACKUP_KEY, JSON.stringify(next));
          setAutoSnapshots(next);
        }
      } catch {}
    };
    runAutoBackup();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleDownloadFullBackup = async () => {
    setBusy(true);
    try {
      const snap = await buildFullSnapshot();
      const blob = new Blob([JSON.stringify(snap, null, 2)], { type: "application/json;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `proofcraft-full-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      onNotify?.(isHe ? "׳’׳™׳‘׳•׳™ ׳׳¢׳¨׳›׳× ׳׳׳ ׳”׳•׳¨׳“ ׳‘׳”׳¦׳׳—׳” (JSON) ג“" : "Full system JSON backup downloaded ג“");
    } finally {
      setBusy(false);
    }
  };

  const applySnapshotRestore = async (snap: BackupSnapshot) => {
    setBusy(true);
    try {
      if (Array.isArray(snap.unifiedFeed)) {
        savePersistentPosts(snap.unifiedFeed);
      }
      const settings = snap.tables?.site_settings;
      if (Array.isArray(settings) && settings.length > 0) {
        await supabase.from("site_settings").upsert(settings, { onConflict: "key" });
      }
      onNotify?.(isHe ? `׳©׳•׳—׳–׳¨׳” ׳‘׳”׳¦׳׳—׳” ׳ ׳§׳•׳“׳× ׳’׳™׳‘׳•׳™ ׳׳×׳׳¨׳™׳ ${new Date(snap.createdAt).toLocaleString("he-IL")} ג“` : "Snapshot restored successfully ג“");
    } finally {
      setBusy(false);
    }
  };

  const handleUploadRestore = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.item(0);
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as BackupSnapshot;
      if (!parsed?.version || !parsed?.tables) {
        onNotify?.(isHe ? "׳§׳•׳‘׳¥ ׳’׳™׳‘׳•׳™ ׳׳ ׳×׳§׳™׳." : "Invalid backup file.");
        return;
      }
      await applySnapshotRestore(parsed);
    } catch {
      onNotify?.(isHe ? "׳©׳’׳™׳׳” ׳‘׳§׳¨׳™׳׳× ׳§׳•׳‘׳¥ ׳”׳’׳™׳‘׳•׳™." : "Failed to parse backup JSON.");
    }
  };

  return (
    <div style={{ padding: 20, borderRadius: 18, background: "#131a26", border: "1px solid rgba(81,207,102,0.32)", display: "flex", flexDirection: "column", gap: 14, marginTop: 18 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 38, height: 38, borderRadius: 11, background: "rgba(81,207,102,0.14)", border: "1px solid rgba(81,207,102,0.35)", display: "flex", alignItems: "center", justifyContent: "center", color: "#51cf66" }}><Database size={18} /></div>
          <div>
            <strong style={{ fontSize: 15.5, color: "#f8fafc", display: "block" }}>{isHe ? "׳׳¨׳›׳– ׳’׳™׳‘׳•׳™ ׳׳•׳˜׳•׳׳˜׳™ ׳•׳©׳—׳–׳•׳¨ ׳׳¢׳¨׳›׳× ׳‘׳׳—׳™׳¦׳× ׳›׳₪׳×׳•׳¨" : "Automated System Backup & One-Click Restore"}</strong>
            <span style={{ fontSize: 12, color: "#94a3b8" }}>{isHe ? "׳׳’׳‘׳” ׳׳•׳˜׳•׳׳˜׳™׳× ׳›׳ 30 ׳“׳§׳•׳× ׳•׳׳׳₪׳©׳¨ ׳”׳•׳¨׳“׳” ׳•׳©׳—׳–׳•׳¨ ׳׳׳ ׳©׳ ׳›׳ ׳”׳˜׳‘׳׳׳•׳× ׳•׳”׳₪׳™׳“" : "Auto-snapshots every 30 min + full JSON export & one-click restore"}</span>
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button type="button" disabled={busy} onClick={handleDownloadFullBackup} style={{ height: 38, padding: "0 14px", borderRadius: 10, background: "#51cf66", border: "none", color: "#0b0f17", fontSize: 12.5, fontWeight: 900, display: "inline-flex", alignItems: "center", gap: 6, cursor: "pointer" }}><Download size={15} /> {isHe ? "׳”׳•׳¨׳“ ׳’׳™׳‘׳•׳™ ׳׳¢׳¨׳›׳× ׳׳׳ (JSON)" : "Download Full Backup"}</button>
          <label style={{ height: 38, padding: "0 14px", borderRadius: 10, background: "rgba(36,129,204,0.16)", border: "1px solid rgba(36,129,204,0.45)", color: "#60a5fa", fontSize: 12.5, fontWeight: 800, display: "inline-flex", alignItems: "center", gap: 6, cursor: "pointer" }}>
            <input type="file" accept=".json" style={{ display: "none" }} onChange={handleUploadRestore} />
            <Upload size={15} /> {isHe ? "׳©׳—׳–׳¨ ׳׳§׳•׳‘׳¥ ׳’׳™׳‘׳•׳™" : "Restore from JSON"}
          </label>
        </div>
      </div>

      {autoSnapshots.length > 0 && (
        <div style={{ padding: 12, borderRadius: 12, background: "#0b0f17", border: "1px solid rgba(255,255,255,0.08)", display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ fontSize: 12, fontWeight: 800, color: "#94a3b8", display: "flex", alignItems: "center", gap: 6 }}><ShieldCheck size={14} color="#51cf66" /> {isHe ? `׳ ׳§׳•׳“׳•׳× ׳©׳—׳–׳•׳¨ ׳׳•׳˜׳•׳׳˜׳™׳•׳× ׳©׳׳•׳¨׳•׳× (${autoSnapshots.length}/5):` : `Saved Auto-Snapshots (${autoSnapshots.length}/5):`}</div>
          {autoSnapshots.map((s, idx) => (
            <div key={s.createdAt + idx} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, padding: "8px 10px", borderRadius: 9, background: "#131a26" }}>
              <span style={{ fontSize: 12, color: "#e2e8f0", display: "inline-flex", alignItems: "center", gap: 6 }}><Clock size={13} color="#fcc419" /> {new Date(s.createdAt).toLocaleString(isHe ? "he-IL" : "en-US")} ֲ· {Array.isArray(s.unifiedFeed) ? s.unifiedFeed.length : 0} {isHe ? "׳₪׳•׳¡׳˜׳™׳ ׳‘׳₪׳™׳“" : "feed posts"}</span>
              <button type="button" disabled={busy} onClick={() => applySnapshotRestore(s)} style={{ height: 28, padding: "0 10px", borderRadius: 7, background: "rgba(252,196,25,0.14)", border: "1px solid rgba(252,196,25,0.4)", color: "#fcc419", fontSize: 11.5, fontWeight: 800, display: "inline-flex", alignItems: "center", gap: 5, cursor: "pointer" }}><RotateCcw size={12} /> {isHe ? "׳©׳—׳–׳¨ ׳ ׳§׳•׳“׳” ׳–׳•" : "Restore"}</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
