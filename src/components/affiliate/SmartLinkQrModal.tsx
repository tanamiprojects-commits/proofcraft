"use client";

import React, { useState } from "react";
import { Download, Lock, QrCode, Sparkles, Copy, CheckCircle2 } from "lucide-react";
import GlobalModal from "@/components/GlobalModal";
import { AffLink } from "@/lib/affiliate-store";

interface SmartLinkQrModalProps {
  link: AffLink | null;
  originUrl: string;
  isPro: boolean;
  isHe: boolean;
  onClose: () => void;
  onUpgradePro: () => void;
  onNotify: (msg: string) => void;
}

export default function SmartLinkQrModal({ link, originUrl, isPro, isHe, onClose, onUpgradePro, onNotify }: SmartLinkQrModalProps) {
  const [downloading, setDownloading] = useState(false);

  if (!link) return null;
  const smartUrl = `${originUrl}/go/${link.slug}`;
  const qrApiUrl = `https://qrserver.com{encodeURIComponent(smartUrl)}`;

  const handleDownloadPng = async () => {
    if (!isPro) {
      onClose();
      onUpgradePro();
      return;
    }
    setDownloading(true);
    try {
      const res = await fetch(qrApiUrl);
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `qr-${link.slug}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      onNotify(isHe ? "קוד ה-QR הורד בהצלחה!" : "QR Code PNG downloaded!");
    } catch {
      onNotify(isHe ? "שגיאה בהורדת קוד ה-QR" : "Failed to download QR image");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <GlobalModal
      isOpen={Boolean(link)}
      onClose={onClose}
      title={isHe ? `קוד QR חכם: ${link.product_title}` : `Smart QR Code: ${link.product_title}`}
    >
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, padding: "8px 4px" }}>
        <div style={{ padding: 14, borderRadius: 16, background: "#ffffff", border: "2px solid rgba(56,189,248,0.45)", boxShadow: "0 12px 32px rgba(0,0,0,0.35)" }}>
          <img src={qrApiUrl} alt={`QR ${link.slug}`} width={210} height={210} style={{ display: "block", borderRadius: 8 }} />
        </div>

        <div dir="ltr" style={{ fontSize: 12, color: "#38bdf8", fontWeight: 700, wordBreak: "break-all", textAlign: "center" }}>
          {smartUrl}
        </div>

        <div style={{ display: "flex", gap: 8, width: "100%", flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={() => { navigator.clipboard?.writeText(smartUrl); onNotify(isHe ? "הקישור הועתק!" : "Link copied!"); }}
            className="btn-ghost"
            style={{ flex: 1, height: 38, fontSize: 12 }}
          >
            <Copy size={13} /> {isHe ? "העתק קישור" : "Copy URL"}
          </button>

          <button
            type="button"
            onClick={handleDownloadPng}
            disabled={downloading}
            className="btn-primary"
            style={{ flex: 1.4, height: 38, fontSize: 12, background: isPro ? "#34d399" : "#fbbf24", color: "#0a0b0e" }}
          >
            {isPro ? <Download size={13} /> : <Lock size={13} />}
            <span>
              {isPro
                ? (downloading ? (isHe ? "מוריד..." : "Downloading...") : (isHe ? "הורד QR באיכות PNG" : "Download PNG"))
                : (isHe ? "שדרג ל-Pro להורדת PNG" : "Upgrade Pro to Download PNG")}
            </span>
          </button>
        </div>

        {!isPro && (
          <div style={{ fontSize: 11.5, color: "#94a3b8", textAlign: "center", lineHeight: 1.5 }}>
            <Sparkles size={12} style={{ display: "inline", marginInlineEnd: 4, color: "#fbbf24" }} />
            {isHe
              ? "במסלול חינם ניתן לסרוק את הקוד ישירות מהמסך. מסלול Pro פותח הורדת PNG להדפסה, פליירים וסטורי ללא הגבלה."
              : "Free plan allows live screen scanning. Pro unlocks high-res PNG downloads for print & social campaigns."}
          </div>
        )}
      </div>
    </GlobalModal>
  );
}