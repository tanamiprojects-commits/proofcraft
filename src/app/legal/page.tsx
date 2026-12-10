"use client";

import React, { useState } from "react";
import { useStudioLang } from "@/lib/i18n-engine";
import { ShieldCheck, FileText, ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";

export default function LegalPage() {
  const { isHe, dir, t } = useStudioLang();
  const [activeTab, setActiveTab] = useState<"privacy" | "terms">("privacy");
  const ArrowIcon = isHe ? ArrowLeft : ArrowRight;

  return (
    <div dir={dir} style={{ minHeight: "100vh", background: "#0b0f17", color: "#f8fafc", padding: "40px 20px", fontFamily: "system-ui, sans-serif" }}>
      <div style={{ maxWidth: 900, margin: "0 auto" }}>
        
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 30 }}>
          <Link href="/" style={{ color: "#94a3b8", textDecoration: "none", display: "flex", alignItems: "center", gap: 8, fontSize: 14 }}>
            <ArrowIcon size={16} /> {t("Back to Home", "חזרה לדף הבית")}
          </Link>
          <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#38bdf8", fontWeight: 900 }}>
            <ShieldCheck size={24} /> ProofCraft & Tanami360
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 10, marginBottom: 30, borderBottom: "1px solid rgba(255,255,255,0.1)", paddingBottom: 10 }}>
          <button 
            onClick={() => setActiveTab("privacy")}
            className={activeTab === "privacy" ? "btn-primary" : "btn-ghost"}
            style={{ width: "auto", height: 40, padding: "0 20px", fontSize: 14, display: "flex", alignItems: "center", gap: 8 }}
          >
            <ShieldCheck size={16} /> {t("Privacy Policy", "מדיניות פרטיות")}
          </button>
          <button 
            onClick={() => setActiveTab("terms")}
            className={activeTab === "terms" ? "btn-primary" : "btn-ghost"}
            style={{ width: "auto", height: 40, padding: "0 20px", fontSize: 14, display: "flex", alignItems: "center", gap: 8 }}
          >
            <FileText size={16} /> {t("Terms of Service", "תנאי שירות")}
          </button>
        </div>

        {/* Content Area */}
        <div style={{ background: "#0f172a", border: "1px solid rgba(56,189,248,0.2)", borderRadius: 16, padding: "30px 40px", lineHeight: 1.8, fontSize: 14, color: "#cbd5e1" }}>
          
          {activeTab === "privacy" && (
            <div>
              <h1 style={{ fontSize: 24, fontWeight: 900, color: "#f8fafc", marginBottom: 20 }}>
                {t("Privacy Policy", "מדיניות פרטיות")}
              </h1>
              <p style={{ marginBottom: 20 }}><strong>{t("Last Updated:", "עדכון אחרון:")}</strong> {new Date().toLocaleDateString()}</p>

              <h2 style={{ fontSize: 18, color: "#38bdf8", marginTop: 24, marginBottom: 10 }}>1. {t("Information We Collect", "מידע שאנו אוספים")}</h2>
              <p>{t("We collect information to provide better services to our users. This includes:", "אנו אוספים מידע כדי לספק שירותים טובים יותר למשתמשים שלנו. זה כולל:")}</p>
              <ul style={{ paddingInlineStart: 20, marginBottom: 16 }}>
                <li><strong>{t("Account Information:", "מידע על החשבון:")}</strong> {t("When you sign up using Google OAuth, we receive your name, email address, and profile picture. We use this solely for authentication and account management.", "כאשר אתה נרשם באמצעות Google OAuth, אנו מקבלים את שמך, כתובת האימייל ותמונת הפרופיל שלך. אנו משתמשים בזה אך ורק לאימות וניהול חשבון.")}</li>
                <li><strong>{t("Usage Data:", "נתוני שימוש:")}</strong> {t("We collect data on how you interact with our platform, such as links created, clicks, and paywall events, to improve our services and analytics.", "אנו אוספים נתונים על האופן שבו אתה מתקשר עם הפלטפורמה שלנו, כגון קישורים שנוצרו, קליקים ואירועי Paywall, כדי לשפר את השירותים והאנליטיקה שלנו.")}</li>
              </ul>

              <h2 style={{ fontSize: 18, color: "#38bdf8", marginTop: 24, marginBottom: 10 }}>2. {t("Google API Services User Data Policy", "מדיניות השימוש בנתוני משתמשים של Google API")}</h2>
              <p>{t("ProofCraft's use and transfer to any other app of information received from Google APIs will adhere to the Google API Services User Data Policy, including the Limited Use requirements.", "השימוש של ProofCraft והעברת מידע שהתקבל מ-Google APIs לכל אפליקציה אחרת יעמדו במדיניות השימוש בנתוני משתמשים של Google API, כולל דרישות השימוש המוגבל (Limited Use).")}</p>

              <h2 style={{ fontSize: 18, color: "#38bdf8", marginTop: 24, marginBottom: 10 }}>3. {t("Data Security & Retention", "אבטחת נתונים ושמירתם")}</h2>
              <p>{t("We implement industry-standard security measures to protect your data. Your data is stored securely in Supabase. We retain your data as long as your account is active or as needed to provide you services.", "אנו מיישמים אמצעי אבטחה בסטנדרט התעשייה כדי להגן על הנתונים שלך. הנתונים שלך מאוחסנים באופן מאובטח ב-Supabase. אנו שומרים את הנתונים שלך כל עוד החשבון שלך פעיל או כנדרש כדי לספק לך שירותים.")}</p>

              <h2 style={{ fontSize: 18, color: "#38bdf8", marginTop: 24, marginBottom: 10 }}>4. {t("Contact Us", "צור קשר")}</h2>
              <p>{t("If you have any questions about this Privacy Policy, please contact us at:", "אם יש לך שאלות כלשהן לגבי מדיניות פרטיות זו, אנא צור קשר איתנו בכתובת:")} <a href="mailto:contact@tanami360.com" style={{ color: "#38bdf8" }}>contact@tanami360.com</a>.</p>
            </div>
          )}

          {activeTab === "terms" && (
            <div>
              <h1 style={{ fontSize: 24, fontWeight: 900, color: "#f8fafc", marginBottom: 20 }}>
                {t("Terms of Service", "תנאי שירות")}
              </h1>
              <p style={{ marginBottom: 20 }}><strong>{t("Last Updated:", "עדכון אחרון:")}</strong> {new Date().toLocaleDateString()}</p>

              <h2 style={{ fontSize: 18, color: "#38bdf8", marginTop: 24, marginBottom: 10 }}>1. {t("Acceptance of Terms", "קבלת התנאים")}</h2>
              <p>{t("By accessing or using ProofCraft & Tanami360, you agree to be bound by these Terms. If you disagree with any part of the terms, you may not access the service.", "על ידי גישה או שימוש ב-ProofCraft & Tanami360, אתה מסכים להיות כפוף לתנאים אלה. אם אתה לא מסכים עם חלק כלשהו מהתנאים, אינך רשאי לגשת לשירות.")}</p>

              <h2 style={{ fontSize: 18, color: "#38bdf8", marginTop: 24, marginBottom: 10 }}>2. {t("Affiliate Disclaimer", "כתב ויתור שותפים")}</h2>
              <p>{t("Our platform allows you to create affiliate links. We are not responsible for the products or services offered by third-party networks (e.g., AliExpress, Amazon). Commissions are subject to the terms of those networks.", "הפלטפורמה שלנו מאפשרת לך ליצור קישורי שותפים. איננו אחראים למוצרים או לשירותים המוצעים על ידי רשתות צד שלישי (למשל, AliExpress, Amazon). העמלות כפופות לתנאים של אותן רשתות.")}</p>

              <h2 style={{ fontSize: 18, color: "#38bdf8", marginTop: 24, marginBottom: 10 }}>3. {t("User Responsibilities", "אחריות המשתמש")}</h2>
              <p>{t("You agree not to use the service for any unlawful purpose, to spam, or to violate any laws in your jurisdiction. You are responsible for maintaining the confidentiality of your account.", "אתה מסכים שלא להשתמש בשירות למטרה בלתי חוקית, לשלוח ספאם, או להפר חוקים כלשהם בתחום השיפוט שלך. אתה אחראי לשמירה על סודיות החשבון שלך.")}</p>
              
              <h2 style={{ fontSize: 18, color: "#38bdf8", marginTop: 24, marginBottom: 10 }}>4. {t("Limitation of Liability", "הגבלת אחריות")}</h2>
              <p>{t("In no event shall ProofCraft & Tanami360 be liable for any indirect, incidental, special, consequential or punitive damages arising out of your use of the service.", "בשום מקרה לא תהיה ProofCraft & Tanami360 אחראית לנזקים עקיפים, מקריים, מיוחדים, תוצאתיים או עונשיים הנובעים משימושך בשירות.")}</p>

              <h2 style={{ fontSize: 18, color: "#38bdf8", marginTop: 24, marginBottom: 10 }}>5. {t("Changes to Terms", "שינויים בתנאים")}</h2>
              <p>{t("We reserve the right to modify these terms at any time. We will notify you of any changes by posting the new Terms on this page.", "אנו שומרים לעצמנו את הזכות לשנות תנאים אלה בכל עת. אנו נודיע לך על שינויים כלשהם על ידי פרסום התנאים החדשים בדף זה.")}</p>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}