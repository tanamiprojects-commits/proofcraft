import { AcademyModule } from "./track1-academy-data";

export function getTrack2Presets(isHe: boolean) {
  return [
    {
      label: isHe ? "פורטל לקוחות B2B בענן" : "B2B Client Portal SaaS",
      headline: isHe
        ? "בונה מערכות AI Full-Stack · פורטלי לקוחות מרובי-משתמשים ו-Supabase RLS"
        : "Full-Stack AI Builder · Multi-User Client Portals & Supabase RLS",
      projectTitle: isHe
        ? "v2.0 — פורטל לקוחות מרובה-דיירים עם PostgreSQL ו-RLS"
        : "v2.0 — Multi-Tenant Client Portal with PostgreSQL & RLS",
      projectSummary: isHe
        ? "מערכת ענן SaaS עם אזורי עבודה מאומתים למשתמשים ובידוד נתונים ברמת השורה (RLS)."
        : "Cloud SaaS portal with authenticated user workspaces and row-level data isolation.",
    },
    {
      label: isHe ? "מערכת CRM וניהול לידים חכמה" : "AI CRM & Lead Pipeline",
      headline: isHe
        ? "בונה מערכות AI Full-Stack · מערכת CRM בענן ואוטומציית לידים"
        : "Full-Stack AI Builder · Cloud CRM & Automated Lead Pipelines",
      projectTitle: isHe
        ? "v2.0 — אפליקציית CRM בענן וסנכרון לידים בזמן אמת"
        : "v2.0 — Cloud CRM & Real-Time Lead Management App",
      projectSummary: isHe
        ? "מסד נתונים מנורמל ב-PostgreSQL עם אימות משתמשים וסנכרון סטטוסים מיידי."
        : "Normalized PostgreSQL CRM with instant status sync and user authentication.",
    },
    {
      label: isHe ? "מערכת תפעול וזימון תורים בענן" : "Booking & Operations OS",
      headline: isHe
        ? "בונה מערכות AI Full-Stack · תוכנת תפעול וזימון תורים בענן"
        : "Full-Stack AI Builder · Cloud Scheduling & Operations Software",
      projectTitle: isHe
        ? "v2.0 — פלטפורמת ניהול תפעול וזימון תורים בענן"
        : "v2.0 — Cloud Scheduling & Operations Management Platform",
      projectSummary: isHe
        ? "פלטפורמת ענן קבועה עם הרשאות מבוססות תפקידים ותיעוד פעולות מלא."
        : "Persistent cloud SaaS platform with role-based permissions and audit trails.",
    },
  ];
}

export const TRACK2_PRESETS = getTrack2Presets(false);

export function getTrack2Modules(isHe: boolean): AcademyModule[] {
  return [
    {
      id: "t2-mod1",
      stepNumber: 1,
      title: isHe
        ? "מודול 1: ארכיטקטורת PostgreSQL מנורמלת ושלמות נתונים"
        : "Module 1: Normalized PostgreSQL Schema & Relational Integrity",
      subtitle: isHe
        ? "תכנון טבלאות יחסיות נקיות עם מזהי UUID וקישור בעלות למשתמש (Foreign Key)."
        : "Design clean relational tables with UUID primary keys and foreign-key user ownership.",
      badgeUnlocked: isHe ? "אדריכל מסדי נתונים" : "Database Architect",
      assetBuilt: isHe ? "סכמת PostgreSQL מנורמלת" : "Normalized PostgreSQL Schema",
      coreLessonTitle: isHe
        ? "שלמות נתונים יחסית מאפשרת צמיחה ללא קריסות"
        : "Relational Data Integrity Scales Cleanly",
      coreLessonBody: isHe
        ? "כל מערכת SaaS מרובת-משתמשים מתחילה בטבלאות מנורמלות המקושרות אל auth.users(id) באמצעות מזהי UUID וכללי ON DELETE CASCADE."
        : "Every multi-user SaaS starts with normalized tables linked to auth.users(id) via UUID foreign keys and ON DELETE CASCADE rules.",
      roiInsight: isHe
        ? "סכמה יחסית נקייה מונעת השחתת נתונים ומקצרת בחצי את זמן הפיתוח של פיצ'רים עתידיים."
        : "A clean relational schema prevents data corruption and cuts future feature development time in half.",
      amateurMistake: isHe
        ? "אחסון מערכים לא קשורים בתוך שדה JSON בודד ללא עמודת user_id לזיהוי הבעלים."
        : "Storing unrelated arrays inside a single JSON blob without user_id ownership columns.",
      proExecution: isHe
        ? "יצירת טבלאות מפורשות עם מפתח ראשי UUID, הפניה של user_id אל auth.users(id) וחותמות זמן מאונדקסות."
        : "Create explicit tables with uuid primary keys, user_id references auth.users(id), and indexed timestamps.",
      externalServices: [
        {
          name: "Supabase SQL Editor",
          url: "https://supabase.com",
          purpose: isHe ? "הרצת מיגרציית CREATE TABLE מנורמלת" : "Execute normalized CREATE TABLE migrations",
          exactSteps: isHe
            ? ["פתח את SQL Editor ב-Supabase", "הרץ CREATE TABLE עם UUID ו-user_id", "העתק את ה-SQL שהורץ לתיבת האימות"]
            : ["Open SQL Editor in Supabase", "Run CREATE TABLE with UUID & user_id", "Copy executed SQL into Station 3"],
        },
      ],
      readyPrompt: isHe
        ? "כתוב מיגרציית PostgreSQL מנורמלת עבור Supabase עם מפתח ראשי UUID, עמודת user_id המקושרת אל auth.users(id) עם ON DELETE CASCADE, ועמודת created_at."
        : "Write a normalized PostgreSQL CREATE TABLE migration for Supabase with UUID primary keys, user_id references auth.users(id) on delete cascade, and created_at timestamps.",
      troubleshooting: [
        {
          symptom: isHe ? "שגיאת Foreign Key בעת הכנסת שורה חדשה" : "Foreign key constraint error on insert",
          fixExplanation: isHe
            ? "וודא שהמשתמש מחובר ושה-UUID שלו קיים בטבלת auth.users."
            : "Ensure the user is authenticated and their UUID exists in auth.users.",
          fixPrompt: isHe
            ? "בדוק את קישור ה-Foreign Key של user_id אל auth.users(id) ואמת את מזהה המשתמש המחובר."
            : "Verify user_id foreign key reference to auth.users(id) and check active session UID.",
        },
      ],
      quizQuestion: isHe
        ? "מדוע טבלאות SaaS השייכות למשתמשים צריכות להפנות אל auth.users(id) עם ON DELETE CASCADE?"
        : "Why should user-owned SaaS tables reference auth.users(id) with ON DELETE CASCADE?",
      quizOptions: isHe
        ? ["כדי לאכוף בעלות יחסית ולמנוע רשומות יתומות", "כדי לעקוף בדיקות אימות משתמשים", "כדי להפוך את כל השורות לציבוריות כברירת מחדל"]
        : ["To enforce relational ownership and prevent orphaned records", "To bypass authentication checks", "To make all rows public by default"],
      correctQuizIdx: 0,
    },
    {
      id: "t2-mod2",
      stepNumber: 2,
      title: isHe
        ? "מודול 2: אבטחת שורות (RLS) ובידוד נתונים Zero-Trust"
        : "Module 2: Row-Level Security (RLS) & Zero-Trust Data Isolation",
      subtitle: isHe
        ? "אכיפת מדיניות הרשאות ברמת מסד הנתונים כך שכל משתמש ייגש אך ורק לרשומות שלו."
        : "Enforce database-level policies so users can only access their own records.",
      badgeUnlocked: isHe ? "מהנדס אבטחת RLS" : "RLS Security Engineer",
      assetBuilt: isHe ? "חבילת מדיניות RLS Zero-Trust" : "Zero-Trust RLS Policy Suite",
      coreLessonTitle: isHe
        ? "לעולם אל תסמוך על סינון בצד הדפדפן עבור אבטחת מידע"
        : "Never Rely on Frontend Filtering for Security",
      coreLessonBody: isHe
        ? "מכיוון שמפתח ה-Anon של Supabase גלוי בדפדפן, מדיניות Row-Level Security (RLS) על גבי PostgreSQL היא חומת האבטחה האמיתית שלך."
        : "Because the Supabase anon key is public in the browser, Row-Level Security (RLS) policies on PostgreSQL are your true security perimeter.",
      roiInsight: isHe
        ? "לקוחות עסקיים (B2B) דורשים בידוד נתונים מוחלט בין דיירים לפני חתימה על חוזה מערכת."
        : "Enterprise and B2B clients require strict tenant data isolation before signing any SaaS contract.",
      amateurMistake: isHe
        ? "השארת טבלאות ללא RLS פעיל או הגדרת מדיניות USING (true) על טבלאות משתמשים רגישות."
        : "Leaving tables with RLS disabled or writing USING (true) policies on sensitive user tables.",
      proExecution: isHe
        ? "הפעלת RLS על כל טבלה ואכיפת חוקי CREATE POLICY שבודקים auth.uid() = user_id עבור SELECT, INSERT, UPDATE ו-DELETE."
        : "Enable RLS on every table and enforce CREATE POLICY rules checking auth.uid() = user_id for SELECT, INSERT, UPDATE, and DELETE.",
      externalServices: [
        {
          name: "Supabase Auth & Policies",
          url: "https://supabase.com",
          purpose: isHe ? "הפעלת RLS ובקרת מדיניות טבלאות" : "Enable RLS & audit table policies",
          exactSteps: isHe
            ? ["הפעל RLS על טבלאות היעד", "צור מדיניות auth.uid() = user_id", "הדבק את קוד ה-SQL לתיבת האימות"]
            : ["Enable RLS on target tables", "Create auth.uid() = user_id policies", "Paste policy SQL into Station 3"],
        },
      ],
      readyPrompt: isHe
        ? "כתוב פקודות SQL עבור Supabase להפעלת Row-Level Security (RLS) ויצירת מדיניות SELECT, INSERT ו-UPDATE מחמירה האוכפת auth.uid() = user_id."
        : "Write Supabase SQL commands to enable Row-Level Security (RLS) and create strict SELECT, INSERT, and UPDATE policies enforcing auth.uid() = user_id.",
      troubleshooting: [
        {
          symptom: isHe ? "מוחזר מערך ריק לאחר הפעלת RLS" : "Empty array returned after enabling RLS",
          fixExplanation: isHe
            ? "הפעלת RLS מבלי ליצור מדיניות SELECT עבור משתמשים מאומתים."
            : "You enabled RLS without creating a SELECT policy for authenticated users.",
          fixPrompt: isHe
            ? "הוסף פקודת CREATE POLICY עבור SELECT עם תנאי using (auth.uid() = user_id) על הטבלה."
            : "Add a CREATE POLICY for SELECT using (auth.uid() = user_id) on the table.",
        },
      ],
      quizQuestion: isHe
        ? "היכן נאכפת בקרת הגישה לנתונים בארכיטקטורת Supabase + Next.js ברמת ייצור?"
        : "Where is data access control enforced in a Supabase + Next.js SaaS architecture?",
      quizOptions: isHe
        ? ["בשכבת מסד הנתונים PostgreSQL באמצעות Row-Level Security (RLS)", "רק על ידי הסתרת כפתורים ב-React JSX", "בתוך localStorage בדפדפן"]
        : ["At the PostgreSQL database layer via Row-Level Security (RLS)", "Only by hiding buttons in React JSX", "Inside client-side localStorage"],
      correctQuizIdx: 0,
    },
    {
      id: "t2-mod3",
      stepNumber: 3,
      title: isHe
        ? "מודול 3: פריסת אפליקציית ענן מאומתת באוויר (v2.0)"
        : "Module 3: Authenticated Cloud App Deployment (v2.0)",
      subtitle: isHe
        ? "חיבור סשן אימות של Supabase אל ממשק Next.js ופריסת גרסה v2.0 לייצור."
        : "Connect Supabase Auth sessions to your Next.js UI and deploy v2.0 live.",
      badgeUnlocked: isHe ? "בונה SaaS בענן v2.0" : "v2.0 Cloud SaaS Builder",
      assetBuilt: isHe ? "אפליקציית ענן מרובת-משתמשים חיה" : "Live Multi-User SaaS App",
      coreLessonTitle: isHe
        ? "מסע משתמש מאומת מקצה לקצה"
        : "End-to-End Authenticated User Journeys",
      coreLessonBody: isHe
        ? "שלב אימות אימייל/סיסמה, פעולות CRUD קבועות ב-PostgreSQL ופריסה חיה ב-Vercel לתוך פרויקט #2 בתיק העבודות המאומת שלך."
        : "Combine email/password authentication, persistent PostgreSQL CRUD, and live Vercel deployment into Project #2 in your Verified Portfolio.",
      roiInsight: isHe
        ? "השקת אפליקציית ענן מאומתת באוויר מבדלת מהנדסי Full-Stack אמיתיים מבוני דפי נחיתה סטטיים."
        : "Shipping a live authenticated SaaS app separates full-stack engineers from static site builders.",
      amateurMistake: isHe
        ? "העלאת קובץ .env.local ל-GitHub במקום הגדרת משתני סביבה מאובטחים ב-Vercel."
        : "Committing .env.local keys to GitHub instead of adding them in Vercel Environment Variables.",
      proExecution: isHe
        ? "הגדרת NEXT_PUBLIC_SUPABASE_URL ו-NEXT_PUBLIC_SUPABASE_ANON_KEY ב-Vercel, פריסת v2.0 ונעילת הקישור החי."
        : "Configure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in Vercel, deploy v2.0, and lock the live URL.",
      externalServices: [
        {
          name: "Vercel Environment Settings",
          url: "https://vercel.com",
          purpose: isHe ? "הגדרת משתני סביבה לייצור ופריסת v2.0" : "Configure production env vars & deploy v2.0",
          exactSteps: isHe
            ? ["הוסף כתובת ומפתח Anon של Supabase ב-Vercel", "בצע פריסה לענף הייצור", "נעל את הקישור החי v2.0 בתחנה 3"]
            : ["Add Supabase URL & Anon Key in Vercel", "Deploy production branch", "Lock live v2.0 URL in Station 3"],
        },
      ],
      readyPrompt: isHe
        ? "חבר את מצב האימות של לקוח Supabase אל סביבת העבודה ב-Next.js כך שמשתמשים מחוברים יוכלו ליצור, לקרוא ולעדכן רק את השורות שלהם המוגנות ב-RLS."
        : "Connect Supabase client auth state to my Next.js workspace so authenticated users can create, read, and update their own RLS-protected rows.",
      troubleshooting: [
        {
          symptom: isHe ? "הפניית האימות (Auth Redirect) נכשלת בייצור" : "Auth redirect fails in production",
          fixExplanation: isHe
            ? "הוסף את דומיין הייצור שלך מ-Vercel אל הגדרות URL Configuration ב-Supabase Auth."
            : "Add your Vercel production domain to Supabase Auth -> URL Configuration.",
          fixPrompt: isHe
            ? "אמת את Site URL ו-Redirect URLs בהגדרות Supabase Authentication."
            : "Verify Site URL and Redirect URLs in Supabase Authentication settings.",
        },
      ],
      quizQuestion: isHe
        ? "כיצד יש להגדיר משתני סביבה של Supabase עבור סביבת ייצור ב-Vercel?"
        : "How should Supabase environment variables be configured for production on Vercel?",
      quizOptions: isHe
        ? ["בהגדרות הפרויקט ב-Vercel תחת Environment Variables (לעולם לא בקוד ב-Git)", "כתובים ישירות בתוך הקובץ src/lib/supabase.ts", "מועלים בתוך קובץ README ציבורי"]
        : ["Added in Vercel Project Settings -> Environment Variables (never committed to Git)", "Hardcoded directly inside src/lib/supabase.ts", "Uploaded in a public README file"],
      correctQuizIdx: 0,
    },
  ];
}

export const TRACK2_MODULES = getTrack2Modules(false);

export function getTrack2ClosingKit(isHe: boolean) {
  return {
    recommendedPricing: isHe ? "₪9,000 – ₪22,000 לפרויקט SaaS בענן בהתאמה אישית" : "$2,500 – $6,000 per custom cloud SaaS MVP",
    salesPitchTemplate: isHe
      ? "אני בונה מערכות ענן מאובטחות מרובות-משתמשים עם PostgreSQL ו-Row-Level Security — מאומתות בסביבת ייצור."
      : "I build secure, multi-user cloud SaaS applications with PostgreSQL and Row-Level Security — verified in production.",
    handoverChecklist: isHe
      ? ["הגנת RLS פעילה על כל הטבלאות", "תהליך התחברות ואימות נבדק בסביבת ייצור", "אפס מפתחות סודיים חשופים במאגר הקוד"]
      : ["RLS enabled on all tables", "Auth flow tested in production", "Zero secret keys exposed in repository"],
  };
}

export const TRACK2_CLOSING_KIT = getTrack2ClosingKit(false);