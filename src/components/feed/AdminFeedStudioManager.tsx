"use client";
import React, { useEffect, useState } from "react";
import UnifiedStudioModal from "@/components/feed/UnifiedStudioModal";
import {
  ASSET_META,
  PlatformImportItem,
  UnifiedGrowthPost,
  loadPersistentPosts,
  loadPlatformImports,
  savePersistentPosts,
} from "@/lib/unified-growth-engine";

export default function AdminFeedStudioManager({ onNotify }: { onNotify?: (m: string) => void }) {
  const [posts, setPosts] = useState<UnifiedGrowthPost[]>([]);
  const [imports, setImports] = useState<PlatformImportItem[]>([]);
  const [editingPost, setEditingPost] = useState<UnifiedGrowthPost | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    setPosts(loadPersistentPosts(true));
    setImports(loadPlatformImports(true));
  }, []);

  const sync = (next: UnifiedGrowthPost[]) => {
    setPosts(next);
    savePersistentPosts(next); if (onNotify) onNotify('✓ הפיד עודכן וסונכרן בהצלחה');
  };

  const handleSave = (postObj: UnifiedGrowthPost, isEdit: boolean) => {
    if (isEdit) {
      sync(posts.map((p) => (p.id === postObj.id ? postObj : p)));
    } else {
      sync([postObj, ...posts]);
    }
    setEditingPost(null);
  };

  return (
    <div dir="rtl" style={{ background: "#131a26", border: "1px solid rgba(151,117,250,0.3)", borderRadius: "18px", padding: "20px", color: "#fff", display: "flex", flexDirection: "column", gap: "16px" }}>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "12px" }}>
        <div>
          <h3 style={{ margin: 0, fontSize: "18px", fontWeight: 800 }}>🎛️ מנהל פיד, קישורי שותפים ותוכן שיווקי (מסונכרן חי)</h3>
          <p style={{ margin: "4px 0 0", fontSize: "12.5px", color: "#b8c1cf" }}>
            שליטה מלאה על כל הפרסומים בדף /feed — עריכה, הצמדה, הסתרה ומחיקה ללא צורך בשינוי קוד.
          </p>
        </div>
        <button
          type="button"
          onClick={() => { setEditingPost(null); setModalOpen(true); }}
          style={{ background: "#2481cc", border: "none", borderRadius: "12px", padding: "10px 16px", color: "#fff", fontSize: "13px", fontWeight: 700, cursor: "pointer" }}
        >
          + הוספת קמפיין / קישור חדש
        </button>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {posts.map((p) => (
          <div key={p.id} style={{ background: "#0b0f17", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "14px", padding: "14px", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
            <div style={{ flex: "1 1 260px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
                <span style={{ fontSize: "11px", color: ASSET_META[p.assetKind]?.accent || "#fcc419", fontWeight: 700 }}>
                  {ASSET_META[p.assetKind]?.labelHe}
                </span>
                {p.pinnedByAdmin && <span style={{ fontSize: "11px", color: "#fcc419", fontWeight: 800 }}>📌 מוצמד</span>}
                {p.adminHidden && <span style={{ fontSize: "11px", color: "#ff6b6b", fontWeight: 800 }}>👁️ מוסתר</span>}
              </div>
              <strong style={{ fontSize: "14.5px" }}>{p.projectTitle}</strong>
              <div style={{ fontSize: "12px", color: "#7a8699", marginTop: "2px" }}>
                ✓ {p.verifyCount} אימותים · 👆 {p.clickCount} הקלקות · 💬 {p.feedbacks.length} תגובות
              </div>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              <button type="button" onClick={() => { setEditingPost(p); setModalOpen(true); }} style={{ background: "rgba(151,117,250,0.2)", border: "none", borderRadius: "8px", padding: "7px 12px", color: "#e6edf7", fontSize: "12px", fontWeight: 700, cursor: "pointer" }}>
                ✏️ עריכה מלאה
              </button>
              <button type="button" onClick={() => sync(posts.map((x) => (x.id === p.id ? { ...x, pinnedByAdmin: !x.pinnedByAdmin } : x)))} style={{ background: "#1e293b", border: "none", borderRadius: "8px", padding: "7px 12px", color: "#fcc419", fontSize: "12px", fontWeight: 700, cursor: "pointer" }}>
                {p.pinnedByAdmin ? "הסר הצמדה" : "📌 הצמד"}
              </button>
              <button type="button" onClick={() => sync(posts.map((x) => (x.id === p.id ? { ...x, adminHidden: !x.adminHidden } : x)))} style={{ background: "#1e293b", border: "none", borderRadius: "8px", padding: "7px 12px", color: "#b8c1cf", fontSize: "12px", fontWeight: 700, cursor: "pointer" }}>
                {p.adminHidden ? "הצג" : "הסתר"}
              </button>
              <button type="button" onClick={() => sync(posts.filter((x) => x.id !== p.id))} style={{ background: "rgba(255,107,107,0.2)", border: "none", borderRadius: "8px", padding: "7px 12px", color: "#ff6b6b", fontSize: "12px", fontWeight: 700, cursor: "pointer" }}>
                🗑️ מחק
              </button>
            </div>
          </div>
        ))}
      </div>

      <UnifiedStudioModal
        open={modalOpen}
        isHe={true}
        imports={imports}
        editingPost={editingPost}
        onClose={() => { setModalOpen(false); setEditingPost(null); }}
        onPublish={handleSave}
      />
    </div>
  );
}