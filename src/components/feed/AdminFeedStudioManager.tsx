"use client";

import React, { useEffect, useState } from "react";
import { Sparkles, Plus, Edit3, Trash2, Crown } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useStudioLang } from "@/lib/i18n-engine";
import { DecodedBentoPost, decodeBentoRow } from "@/lib/bento-feed-engine";
import BentoCardBuilder from "@/components/feed/BentoCardBuilder";

export default function AdminFeedStudioManager({ onNotify }: { onNotify: (msg: string) => void }) {
  const { isHe } = useStudioLang();
  const [posts, setPosts] = useState<DecodedBentoPost[]>([]);
  const [adminId, setAdminId] = useState<string | null>(null);
  const [builderOpen, setBuilderOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<DecodedBentoPost | null>(null);

  const loadAll = async () => {
    const { data } = await supabase.from("feed_posts").select("*").order("boost_credits", { ascending: false }).order("created_at", { ascending: false }).limit(60);
    if (data) setPosts(data.map((r) => decodeBentoRow(r, isHe)));
  };

  useEffect(() => {
    loadAll();
    supabase.auth.getUser().then(({ data }) => { if (data.user) setAdminId(data.user.id); });
  }, [isHe]);

  const promoteFeatured = async (p: DecodedBentoPost) => {
    await supabase.from("feed_posts").update({ boost_credits: Math.max(25, p.boost_credits + 15), is_approved: true }).eq("id", p.id);
    onNotify(isHe ? "הכרטיס הוקפץ לנבחרים (Featured)!" : "Promoted to Featured!");
    loadAll();
  };

  const deletePost = async (id: string) => {
    await supabase.from("feed_posts").delete().eq("id", id);
    onNotify(isHe ? "הכרטיס הוסר מהלוח." : "Card deleted.");
    loadAll();
  };

  return (
    <div className="card-surface" style={{ padding: 18 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, marginBottom: 12 }}>
        <div>
          <h2 style={{ fontSize: 15, fontWeight: 900, color: "#fbbf24", margin: 0, display: "flex", alignItems: "center", gap: 6 }}>
            <Sparkles size={16} /> {isHe ? "ניהול כרטיסי Bento Showcase ותבניות (ללא קוד)" : "Bento Showcase & Templates Manager"}
          </h2>
          <p style={{ fontSize: 12, color: "#94a3b8", margin: "3px 0 0" }}>
            {isHe ? "צור, ערוך, נעץ כנבחרים (Featured) או מחק כרטיסים ישירות מכאן." : "Create, edit, feature or delete showcase cards."}
          </p>
        </div>
        <button type="button" onClick={() => { setEditingPost(null); setBuilderOpen((b) => !b); }} className="btn-primary" style={{ width: "auto", height: 34, padding: "0 14px", fontSize: 12, background: "#10b981", color: "#052e16", fontWeight: 900 }}>
          <Plus size={14} /> {isHe ? "צור כרטיס חדש" : "New Card"}
        </button>
      </div>

      <BentoCardBuilder
        isOpen={builderOpen}
        onClose={() => setBuilderOpen(false)}
        userId={adminId}
        userName="ProofCraft Admin"
        initialPost={editingPost}
        userPostCount={posts.length}
        isHe={isHe}
        onSaved={loadAll}
        onNotify={onNotify}
      />

      <div style={{ display: "grid", gap: 8 }}>
        {posts.map((p) => (
          <div key={p.id} style={{ padding: "10px 12px", borderRadius: 12, background: "rgba(255,255,255,0.03)", border: p.isFeatured ? "1px solid rgba(251,191,36,0.45)" : "1px solid rgba(255,255,255,0.08)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
            <div style={{ minWidth: 0, flex: "1 1 240px" }}>
              <div style={{ fontSize: 13, fontWeight: 800, color: "#f8fafc" }}>{p.project_title}</div>
              <div style={{ fontSize: 11, color: "#94a3b8" }}>{p.author_name} · Boost: <strong style={{ color: "#fbbf24" }}>{p.boost_credits}</strong></div>
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              <button type="button" onClick={() => promoteFeatured(p)} className="btn-ghost" style={{ height: 30, padding: "0 9px", fontSize: 11, color: "#fbbf24" }}><Crown size={12} /> Featured</button>
              <button type="button" onClick={() => { setEditingPost(p); setBuilderOpen(true); }} className="btn-ghost" style={{ height: 30, padding: "0 9px", fontSize: 11, color: "#38bdf8" }}><Edit3 size={12} /></button>
              <button type="button" onClick={() => deletePost(p.id)} className="btn-ghost" style={{ height: 30, padding: "0 9px", fontSize: 11, color: "#f87171" }}><Trash2 size={12} /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}