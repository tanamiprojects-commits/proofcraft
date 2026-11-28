"use client";

import React, { useEffect, useState } from "react";
import { Sparkles, ExternalLink, Megaphone } from "lucide-react";
import { supabase } from "@/lib/supabase";

export interface SponsoredSlotConfig {
  active: boolean;
  badge_he: string;
  badge_en: string;
  title_he: string;
  title_en: string;
  desc_he: string;
  desc_en: string;
  cta_he: string;
  cta_en: string;
  target_url: string;
}

export const DEFAULT_SPONSORED_SLOT: SponsoredSlotConfig = {
  active: true,
  badge_he: "כלי מומלץ · שותף רשמי",
  badge_en: "FEATURED AI PARTNER · SPONSORED",
  title_he: "הפעל את סביבת העבודה החכמה שלך עם תגמול שותפים מובנה",
  title_en: "Accelerate Your AI Build Stack with Verified Partner Perks",
  desc_he: "גישה ישירה לכלים המובילים לבניית אפליקציות, אוטומציה ומוניטיזציה יומיומית — ללא עלות הקמה.",
  desc_en: "Direct access to top-performing AI builders, cloud databases, and daily monetization tools.",
  cta_he: "הפעל הטבת שותפים עכשיו",
  cta_en: "Claim Partner Perk",
  target_url: "https://tanami360.com",
};

export default function ToolkitSponsoredSpotlight({ isHe }: { isHe: boolean }) {
  const [slot, setSlot] = useState<SponsoredSlotConfig>(DEFAULT_SPONSORED_SLOT);

  useEffect(() => {
    supabase.from("site_settings").select("value").eq("key", "toolkit_sponsored_slot").single().then(({ data }) => {
      if (data?.value) setSlot({ ...DEFAULT_SPONSORED_SLOT, ...data.value });
    });
  }, []);

  if (!slot.active) return null;

  return (
    <div
      className="card-surface"
      style={{
        padding: "14px 18px",
        marginBottom: 16,
        borderRadius: 16,
        background: "linear-gradient(135deg, rgba(251,191,36,0.14) 0%, rgba(15,23,42,0.94) 60%, rgba(56,189,248,0.12) 100%)",
        border: "1px solid rgba(251,191,36,0.4)",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: 12,
      }}
    >
      <div style={{ flex: 1, minWidth: 240 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
          <span className="badge-pill" style={{ fontSize: 10, background: "rgba(251,191,36,0.2)", color: "#fbbf24", fontWeight: 900 }}>
            <Megaphone size={11} /> {isHe ? slot.badge_he : slot.badge_en}
          </span>
        </div>
        <div style={{ fontSize: 15, fontWeight: 900, color: "#f8fafc", marginBottom: 3 }}>
          {isHe ? slot.title_he : slot.title_en}
        </div>
        <div style={{ fontSize: 12.5, color: "#cbd5e1", lineHeight: 1.45 }}>
          {isHe ? slot.desc_he : slot.desc_en}
        </div>
      </div>

      <a
        href={slot.target_url}
        target={slot.target_url.startsWith("http") && !slot.target_url.includes("tanami360.com") ? "_blank" : "_self"}
        rel="noopener noreferrer sponsored"
        className="btn-primary"
        style={{ width: "auto", height: 38, padding: "0 16px", fontSize: 12.5, background: "#fbbf24", color: "#0a0b0e", fontWeight: 900 }}
      >
        <Sparkles size={13} />
        <span>{isHe ? slot.cta_he : slot.cta_en}</span>
        <ExternalLink size={12} />
      </a>
    </div>
  );
}