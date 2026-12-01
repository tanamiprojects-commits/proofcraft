"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { loadPersistentPosts } from "@/lib/unified-growth-engine";

interface SyncedFeedback {
  postTitle: string;
  author: string;
  text: string;
  createdAt: string;
}

export default function PortfolioLiveFeedbackWall({ isHe }: { isHe: boolean }) {
  const [items, setItems] = useState<SyncedFeedback[]>([]);
  const [totalVerifications, setTotalVerifications] = useState(0);

  useEffect(() => {
    const posts = loadPersistentPosts(isHe);
    const verSum = posts.reduce((acc, p) => acc + (p.verifyCount || 0), 0);
    setTotalVerifications(verSum);
    const collected = posts.flatMap((p) =>
      (p.feedbacks || []).map((f) => ({
        postTitle: p.projectTitle,
        author: f.author,
        text: f.text,
        createdAt: f.createdAt,
      }))
    );
    setItems(collected.slice(0, 6));
  }, [isHe]);

  if (items.length === 0 && totalVerifications === 0) return null;

  return (
    <section
      style={{
        background: "#131a26",
        border: "1px solid rgba(151, 117, 250, 0.28)",
        borderRadius: "16px",
        padding: "18px 20px",
        marginTop: "18px",
        marginBottom: "18px",
      }}
    >
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "10px", marginBottom: "14px" }}>
        <div>
          <h3 style={{ margin: 0, fontSize: "16px", fontWeight: 900, color: "#f8fafc" }}>
            {isHe ? "💬 פידבקים ואימותי קהילה חיים מהפיד" : "💬 Live Community Feedback & Verifications"}
          </h3>
          <p style={{ margin: "3px 0 0 0", fontSize: "12px", color: "#94a3b8" }}>
            {isHe
              ? `סך הכול ${totalVerifications} אימותי קהילה נצברו על הנכסים והמערכות שלך`
              : `${totalVerifications} total community verifications across your live assets`}
          </p>
        </div>
        <Link
          href="/feed"
          style={{
            background: "rgba(151, 117, 250, 0.16)",
            border: "1px solid rgba(151, 117, 250, 0.4)",
            color: "#d8b4fe",
            borderRadius: "10px",
            padding: "6px 12px",
            fontSize: "12px",
            fontWeight: 700,
            textDecoration: "none",
          }}
        >
          {isHe ? "צפה בפיד המלא ↗" : "Open Growth Feed ↗"}
        </Link>
      </div>

      {items.length > 0 && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "10px" }}>
          {items.map((fb, idx) => (
            <div
              key={idx}
              style={{
                background: "#0b0f17",
                border: "1px solid rgba(148, 163, 184, 0.14)",
                borderRadius: "12px",
                padding: "12px",
              }}
            >
              <div style={{ fontSize: "11px", fontWeight: 700, color: "#c084fc", marginBottom: "4px" }}>
                {fb.postTitle}
              </div>
              <div style={{ fontSize: "13px", color: "#f1f5f9", lineHeight: 1.45 }}>
                “{fb.text}”
              </div>
              <div style={{ fontSize: "11px", color: "#64748b", marginTop: "6px" }}>
                — {fb.author}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}