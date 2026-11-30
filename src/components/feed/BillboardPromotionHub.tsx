"use client";

import React, { useState } from "react";
import { Crown, Sparkles, Clock, TrendingUp, Award, Zap } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { DecodedFeedSlide } from "@/lib/slide-studio-engine";

export default function BillboardPromotionHub({
  mySlides, userId, isHe, onReload, onNotify,
}: {
  mySlides: DecodedFeedSlide[]; userId: string | null; isHe: boolean;
  onReload: () => Promise<void>; onNotify: (msg: string) => void;
}) {
  const [selectedSlideId, setSelectedSlideId] = useState<string>("");
  const [busy, setBusy] = useState(false);

  const targetSlide = mySlides.find((s) => s.id === selectedSlideId) || mySlides[0];
  const hourNow = new Date().getHours();
  const isPeakHour = hourNow >= 19 && hourNow <= 23;

  const handleKarmaFreeBoost = async () => {
    if (!userId || !targetSlide) {
      onNotify(isHe ? "צור תחילה שקופית אחת בסטודיו כדי להעלות אותה למקרן הענק." : "Create a slide first.");
      return;
    }
    setBusy(true);
    const { data: prof } = await supabase.from("profiles").select("peer_karma").eq("id", userId).single();
    const karma = Number(prof?.peer_karma || 0);
    if (karma < 10) {
      setBusy(false);
      onNotify(isHe ? "נדרשות 10 נקודות קהילה (צבור נקודות דרך אימות מודעות ושיתוף אורגני)." : "Need 10 Karma points.");
      return;
    }
    await supabase.from("profiles").update({ peer_karma: karma - 10 }).eq("id", userId);
    await supabase.from("feed_posts").update({ boost_credits: Math.max(18, targetSlide.boost_credits + 15) }).eq("id", targetSlide.id);
    setBusy(false);
    onNotify(isHe ? "המודעה הועלתה למקרן החוצות הענק בחינם באמצעות נקודות הקהילה!" : "Promoted to Giant Billboard via Karma!");
    await onReload();
  };

  const handleVipPaidSlot = async (tierLabel: string, boostAdd: number) => {
    if (!userId || !targetSlide) {
      onNotify(isHe ? "צור תחילה שקופית בסטודיו כדי לשריין סלוט VIP." : "Create a slide first.");
      return;
    }
    setBusy(true);
    await supabase.from("feed_posts").update({
      boost_credits: Math.max(35, targetSlide.boost_credits + boostAdd),
      price_badge: targetSlide.price_badge || "VIP SPOTLIGHT",
    }).eq("id", targetSlide.id);
    setBusy(false);
    onNotify(isHe ? `סלוט ${tierLabel} הופעל! המודעה משודרת כעת בעדיפות עליונה במקרן.` : `VIP Slot (${tierLabel}) activated!`);
    await onReload();
  };

  return (
    <section className="card-surface" style={{ padding: 18, marginBottom: 18, border: "1px solid rgba(251,191,36,0.32)", background: "linear-gradient(135deg, rgba(251,191,36,0.06), rgba(16,185,129,0.04))" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, marginBottom: 12 }}>
        <div>
          <span style={{ fontSize: 11, fontWeight: 900, color: "#fbbf24", display: "inline-flex", alignItems: "center", gap: 5 }}>
            <TrendingUp size={13} /> {isHe ? "מרכז חשיפה במקרן החוצות הענק (2 מסלולים משתלמים)" : "GIANT BILLBOARD PROMOTION HUB"}
          </span>
          <h3 style={{ fontSize: 15.5, fontWeight: 900, color: "#f8fafc", margin: "3px 0 0" }}>
            {isHe ? "העלה את המודעה שלך למסך הראשי — בחינם עם נקודות קהילה או בסלוט VIP בשעות השיא" : "Promote to the Main Billboard — Free via Karma or VIP Peak Slot"}
          </h3>
        </div>
        <span className="badge-pill" style={{ background: isPeakHour ? "rgba(16,185,129,0.2)" : "rgba(56,189,248,0.16)", color: isPeakHour ? "#34d399" : "#38bdf8", fontSize: 11, fontWeight: 800 }}>
          <Clock size={12} /> {isPeakHour ? (isHe ? "שעת שיא פעילה עכשיו (+68% המרות)" : "PEAK TRAFFIC NOW (+68%)") : (isHe ? "שעות שיא מומלצות: 19:00–23:00" : "Peak Hours: 19:00–23:00")}
        </span>
      </div>

      {mySlides.length > 0 && (
        <div style={{ marginBottom: 12 }}>
          <select className="field-input" value={targetSlide?.id || ""} onChange={(e) => setSelectedSlideId(e.target.value)} style={{ height: 36, fontSize: 12.5 }}>
            {mySlides.map((s) => <option key={s.id} value={s.id}>{s.project_title} ({s.boost_credits} Boost)</option>)}
          </select>
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 12 }}>
        <div style={{ padding: 14, borderRadius: 14, background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.3)", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 8 }}>
          <div>
            <div style={{ fontSize: 13, fontWeight: 900, color: "#34d399", display: "flex", alignItems: "center", gap: 5 }}>
              <Award size={14} /> {isHe ? "מסלול 1: שידור אורגני בחינם (10 נקודות קהילה)" : "Track 1: Free Organic Billboard (10 Karma)"}
            </div>
            <p style={{ fontSize: 12, color: "#cbd5e1", margin: "5px 0 0", lineHeight: 1.5 }}>
              {isHe ? "צבור נקודות דרך אימות מודעות בקהילה ושיתוף קישורים, והקפץ את המודעה שלך למקרן הענק ללא עלות." : "Earn Karma via community verification and promote for free."}
            </p>
          </div>
          <button type="button" disabled={busy} onClick={handleKarmaFreeBoost} className="btn-primary" style={{ height: 36, fontSize: 12, background: "#10b981", color: "#052e16", fontWeight: 900 }}>
            <Sparkles size={13} /> {isHe ? "המר 10 נקודות לשידור במקרן (חינם)" : "Redeem 10 Karma (Free)"}
          </button>
        </div>

        <div style={{ padding: 14, borderRadius: 14, background: "rgba(251,191,36,0.08)", border: "1px solid rgba(251,191,36,0.38)", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 8 }}>
          <div>
            <div style={{ fontSize: 13, fontWeight: 900, color: "#fbbf24", display: "flex", alignItems: "center", gap: 5 }}>
              <Crown size={14} /> {isHe ? "מסלול 2: סלוט VIP בשעות שיא (קדימות זהב רציפה)" : "Track 2: VIP Peak-Hour Spotlight"}
            </div>
            <p style={{ fontSize: 12, color: "#cbd5e1", margin: "5px 0 0", lineHeight: 1.5 }}>
              {isHe ? "שריין מיקום ראשון במקרן בשעות השיא (19:00–23:00) עם תגית VIP ומקסימום חשיפה לרוכשים." : "Lock #1 rotation during peak hours with VIP badge."}
            </p>
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            <button type="button" disabled={busy} onClick={() => handleVipPaidSlot("VIP 24h (₪29)", 35)} className="btn-primary" style={{ height: 36, fontSize: 11.5, background: "#fbbf24", color: "#090A0F", fontWeight: 900 }}>
              <Zap size={13} /> {isHe ? "סלוט שיא 24 שעות (₪29)" : "24h Peak VIP (₪29)"}
            </button>
            <button type="button" disabled={busy} onClick={() => handleVipPaidSlot("VIP Weekly (₪79)", 80)} className="btn-ghost" style={{ height: 36, padding: "0 10px", fontSize: 11.5, color: "#fbbf24", borderColor: "rgba(251,191,36,0.45)" }}>
              {isHe ? "שבועי (₪79)" : "Weekly (₪79)"}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}