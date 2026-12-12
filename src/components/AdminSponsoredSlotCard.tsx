"use client";

import React, { useEffect, useState } from "react";
import { Megaphone, Save } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { DEFAULT_SPONSORED_SLOT, SponsoredSlotConfig } from "./ToolkitSponsoredSpotlight";

export default function AdminSponsoredSlotCard({ onNotify }: { onNotify: (msg: string) => void }) {
  const [slot, setSlot] = useState<SponsoredSlotConfig>(DEFAULT_SPONSORED_SLOT);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    supabase.from("site_settings").select("value").eq("key", "toolkit_sponsored_slot").maybeSingle().then(({ data }) => {
      if (data?.value) setSlot({ ...DEFAULT_SPONSORED_SLOT, ...data.value });
    });
  }, []);

  const handleSave = async () => {
    setSaving(true);
    const { error } = await supabase.from("site_settings").upsert({ key: "toolkit_sponsored_slot", value: slot }, { onConflict: "key" });
    setSaving(false);
    if (error) {
      onNotify("Error saving Sponsored Slot: " + error.message);
      return;
    }
    onNotify("Toolkit Sponsored Slot synced live!");
  };

  return (
    <div className="card-surface" style={{ padding: 18 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
        <h2 style={{ fontSize: 15, fontWeight: 800, color: "#fbbf24", margin: 0, display: "flex", alignItems: "center", gap: 6 }}>
          <Megaphone size={15} /> Toolkit Daily Monetization & Sponsored Slot (/toolkit)
        </h2>
        <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "#cbd5e1", cursor: "pointer" }}>
          <input type="checkbox" checked={slot.active} onChange={(e) => setSlot({ ...slot, active: e.target.checked })} />
          Active
        </label>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 8, marginBottom: 8 }}>
        <input value={slot.badge_he} onChange={(e) => setSlot({ ...slot, badge_he: e.target.value })} placeholder="תגית עברית" className="input-dark" style={{ fontSize: 12.5 }} />
        <input value={slot.badge_en} onChange={(e) => setSlot({ ...slot, badge_en: e.target.value })} placeholder="English Badge" className="input-dark" style={{ fontSize: 12.5 }} />
        <input value={slot.title_he} onChange={(e) => setSlot({ ...slot, title_he: e.target.value })} placeholder="כותרת הצעה בעברית" className="input-dark" style={{ fontSize: 12.5 }} />
        <input value={slot.title_en} onChange={(e) => setSlot({ ...slot, title_en: e.target.value })} placeholder="English Offer Title" className="input-dark" style={{ fontSize: 12.5 }} />
        <input value={slot.desc_he} onChange={(e) => setSlot({ ...slot, desc_he: e.target.value })} placeholder="תיאור קצר בעברית" className="input-dark" style={{ fontSize: 12.5 }} />
        <input value={slot.desc_en} onChange={(e) => setSlot({ ...slot, desc_en: e.target.value })} placeholder="Short Description EN" className="input-dark" style={{ fontSize: 12.5 }} />
        <input value={slot.cta_he} onChange={(e) => setSlot({ ...slot, cta_he: e.target.value })} placeholder="טקסט כפתור עברית" className="input-dark" style={{ fontSize: 12.5 }} />
        <input value={slot.cta_en} onChange={(e) => setSlot({ ...slot, cta_en: e.target.value })} placeholder="CTA Button EN" className="input-dark" style={{ fontSize: 12.5 }} />
      </div>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <input dir="ltr" value={slot.target_url} onChange={(e) => setSlot({ ...slot, target_url: e.target.value })} placeholder="https://..." className="input-dark" style={{ flex: 1, minWidth: 240, fontSize: 12.5 }} />
        <button type="button" onClick={handleSave} disabled={saving} className="btn-primary" style={{ width: "auto", padding: "0 16px", background: "#fbbf24", color: "#0a0b0e", fontSize: 12.5 }}>
          <Save size={13} /> {saving ? "Saving..." : "Save Sponsored Slot"}
        </button>
      </div>
    </div>
  );
}