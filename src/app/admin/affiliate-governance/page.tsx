"use client";

import React, { useEffect, useState } from "react";
import { supabase, ADMIN_EMAIL } from "@/lib/supabase";
import { useStudioLang } from "@/lib/i18n-engine";
import AdminAffiliateGovernance from "@/components/admin/AdminAffiliateGovernance";
import { ShieldCheck } from "lucide-react";

export default function AffiliateGovernancePage() {
  const { isHe, t } = useStudioLang();
  const [authorized, setAuthorized] = useState<boolean | null>(null);
  const [toast, setToast] = useState("");

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      const email = data.session?.user?.email?.toLowerCase() || "";
      setAuthorized(email === ADMIN_EMAIL.toLowerCase());
    });
  }, []);

  const notify = (msg: string) => { setToast(msg); setTimeout(() => setToast(""), 3600); };

  if (authorized === null) return <div style={{ padding: 40, color: "#fff" }}>{t("Loading...", "טוען...")}</div>;
  if (!authorized) return <div style={{ padding: 40, color: "#f87171", textAlign: "center", fontWeight: 900 }}>{t("Access Denied. Admin only.", "גישה נדחתה. אדמין בלבד.")}</div>;

  return (
    <div style={{ padding: "20px 24px", maxWidth: 1100, margin: "0 auto", minHeight: "100vh", background: "#0b0f17", color: "#f8fafc" }} dir={isHe ? "rtl" : "ltr"}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
        <ShieldCheck size={28} color="#38bdf8" />
        <h1 style={{ fontSize: 24, fontWeight: 900, color: "#38bdf8" }}>
          {t("Affiliate Governance Dashboard", "דאשבורד ניהול Affiliate")}
        </h1>
      </div>
      
      {toast && (
        <div style={{ position: "fixed", bottom: 20, left: "50%", transform: "translateX(-50%)", background: "#51cf66", color: "#0b0f17", padding: "10px 20px", borderRadius: 8, fontWeight: 800, zIndex: 1000 }}>
          {toast}
        </div>
      )}
      
      {/* רכיב הניהול שלנו */}
      <AdminAffiliateGovernance onNotify={notify} />
    </div>
  );
}