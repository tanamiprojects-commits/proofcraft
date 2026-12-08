"use client";

import React, { useState } from "react";
import { Sparkles, Loader2, Store } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { buildMultiChannelAdCopy, generateSmartSlug } from "@/lib/affiliate-store";

export default function StarterStorefrontPack({
  userId,
  linksCount,
  isHe,
  onCreated,
  onNotify,
}: {
  userId: string | null;
  linksCount: number;
  isHe: boolean;
  onCreated: () => void;
  onNotify: (msg: string) => void;
}) {
  const [creating, setCreating] = useState(false);

  if (!userId || linksCount >= 3) return null;

  const handleSeedStarterDeals = async () => {
    setCreating(true);
    let targetNetSlug = "aliexpress";
    try {
      const { data: nets } = await supabase.from("aff_networks").select("slug").limit(5);
      if (Array.isArray(nets) && nets.length > 0) {
        const preferred = nets.find((n) => n.slug === "aliexpress") || nets[0];
        if (preferred?.slug) targetNetSlug = preferred.slug;
      }
    } catch {}

    const origin = typeof window !== "undefined" ? window.location.origin : "https://tanami360.com";
    const presets = [
      {
        title: isHe ? "ערכת AI לבניית אפליקציות ואתרים (גישה חינמית)" : "AI App & Website Builder Starter Pack (Free Tier)",
        folder: isHe ? "כלי AI מומלצים" : "AI Tools",
        price: isHe ? "חינם להתחלה" : "$0 Free Start",
        summary: isHe ? "סביבת פיתוח חכמה להקמת מוצרים דיגיטליים ללא קוד קודם." : "Smart builder workspace to launch digital products fast.",
        url: "https://tanami360.com",
      },
      {
        title: isHe ? "כספת סודות מוצפנת AES-256 למפתחים ויוצרים" : "Zero-Knowledge Encrypted Vault for Builders",
        folder: isHe ? "אבטחה וכלים" : "Security & Cloud",
        price: isHe ? "חינם (100%)" : "100% Free",
        summary: isHe ? "שמירת מפתחות API וסיסמאות בהצפנה מלאה בדפדפן." : "Store API keys and credentials with client-side encryption.",
        url: "https://tanami360.com",
      },
      {
        title: isHe ? "סטודיו חבילות הקשר לצ'אט חכם (Context Packet)" : "Smart AI Context Packet Studio",
        folder: isHe ? "פרודוקטיביות AI" : "AI Productivity",
        price: isHe ? "ללא עלות" : "Free Access",
        summary: isHe ? "ארגון פלטי טרמינל והנחיות לביצוע מדויק בכל מודל AI." : "Package long logs and specs into structured AI prompts.",
        url: "https://tanami360.com",
      },
    ];

    const toInsert = presets.slice(0, 3 - linksCount).map((p) => {
      const slug = generateSmartSlug(p.title);
      return {
        user_id: userId,
        network_slug: targetNetSlug,
        slug,
        folder_name: p.folder,
        product_title: p.title,
        price_display: p.price,
        product_summary: p.summary,
        destination_url: p.url,
        saved_ad_copy: buildMultiChannelAdCopy({
          title: p.title,
          price: p.price,
          benefit: p.summary,
          smartUrl: `${origin}/go/${slug}`,
          isAmazon: false,
          isHe,
        }),
        health_status: "active",
        is_public_deal: true,
        moderation_status: "approved",
      };
    });

    const { error } = await supabase.from("aff_links").insert(toInsert);
    setCreating(false);
    if (error) {
      onNotify((isHe ? "שגיאה ביצירת חבילת הפתיחה: " : "Error creating starter pack: ") + error.message);
      return;
    }
    onNotify(isHe ? "נוספו דילים מוכנים לחנות הציבורית שלך וסונכרנו לאדמין!" : "Starter deals added to your public storefront!");
    onCreated();
  };

  return (
    <div style={{ padding: "12px 14px", borderRadius: 12, background: "rgba(52,211,153,0.09)", border: "1px solid rgba(52,211,153,0.3)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
      <div style={{ fontSize: 12.5, color: "#e2e8f0" }}>
        <Store size={14} color="#34d399" style={{ display: "inline", marginInlineEnd: 6 }} />
        <strong>{isHe ? "חבילת התנעה מהירה לחנות שלך:" : "1-Click Storefront Starter Pack:"}</strong>{" "}
        {isHe
          ? "מלא אוטומטית עד 3 דילים מאומתים בחנות הציבורית שלך כדי שתהיה מוכנה להצגה מיד."
          : "Auto-populate up to 3 verified starter deals so your public storefront looks ready immediately."}
      </div>
      <button type="button" onClick={handleSeedStarterDeals} disabled={creating} className="btn-primary" style={{ width: "auto", height: 34, padding: "0 14px", fontSize: 12, background: "#34d399", color: "#0a0b0e" }}>
        {creating ? <Loader2 size={13} className="animate-spin" /> : <Sparkles size={13} />}
        <span>{isHe ? "מלא 3 דילים מוכנים בלחיצה" : "Fill 3 Starter Deals"}</span>
      </button>
    </div>
  );
}
