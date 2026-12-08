# 📋 מסמך העברת הקשר הנדסי מלא — Affiliate Governance & Automation (v5)

- **פרויקט:** ProofCraft & Tanami360
- **תאריך:** 2026-12-08
- **סיווג:** `master-handoff`
- **סטטוס:** ✅ Production-ready — Build ירוק, End-to-End מאומת, אוטומציות פעילות.

## 🎯 סקירה כללית
בסשן זה השלמנו את המערכת של Affiliate Governance עם 4 שכבות אוטומציה חדשות: בדיקות E2E, פרסי רצף, ניקוי אוטומטי של DB, ושליחת דוחות שבועיים למייל העסקי.

## 🏗️ 4 השדרוגים שהושלמו בסשן זה

### 1. Live End-to-End Test (בדיקת מערכת אוטומטית)
- **קובץ:** `live-test.mjs`
- **תיאור:** סקריפט Node.js הבודק 9 נקודות קצה ב-Supabase (טבלאות, הרשאות RLS, INSERT/SELECT/DELETE).
- **אימות:** 9/9 בדיקות עברו (PASS).

### 2. Streak Rewards (פרסי רצף)
- **קובץ:** `src/app/affiliate/page.tsx`
- **תיאור:** מעקב יומי אחר התחברות המשתמש. כל 7 ימים רצופים מזכים את המשתמש ב-10 נקודות חיזוק (Boost Credits) אוטומטיות, כולל רישום ב-`aff_karma_ledger` והתראת Toast.

### 3. Automated Prune (ניקוי אירועי Paywall)
- **מנגנון:** `pg_cron` בתוך Supabase.
- **תיאור:** משימת רקע (Job ID 1) שמוחקת אוטומטית רשומות מ-`paywall_events` שמבוגרות מ-30 יום. רצה כל יום ב-00:00.

### 4. Weekly Digest (דוח חוסמים שבועי)
- **מנגנון:** Supabase Edge Function (`weekly-digest`) + `pg_cron` (Job ID 2) + Gmail SMTP.
- **תיאור:** פונקציית שרת השולפת את טופ 10 המשתמשים עם הכי הרבה אירועי Paywall בשבוע האחרון, ומנסחת מייל HTML מעוצב בעברית. המייל נשלח ישירות ל-`contact@tanami360.com` כל יום ראשון ב-08:00 בבוקר דרך שרתי ה-SMTP של Google Workspace.

## 🗂️ קבצים ומשתנים חשובים שנוצרו/עודכנו
**קבצי קוד ולוגיקה:**
- `live-test.mjs` (סקריפט בדיקה)
- `src/app/affiliate/page.tsx` (לוגיקת Streak)
- `supabase/functions/weekly-digest/index.ts` (קוד ה-Edge Function)
- `src/components/admin/AdminAffiliateGovernance.tsx` (ממשק האדמין)

**משתני סביבה חדשים ב-`.env.local`:**
- `SMTP_USERNAME` (contact@tanami360.com)
- `SMTP_PASSWORD` (סיסמת אפליקציה ספציפית לפרויקט מגוגל)
- `ADMIN_EMAIL` (contact@tanami360.com)

## 🔄 זרימת האוטומציות ברקע
[כל יום ב-00:00] pg_cron (Job 1) → DELETE paywall_events > 30 days
[כל יום ראשון ב-08:00] pg_cron (Job 2) → HTTP POST → Edge Function → שולף דאטה → SMTP → שולח מייל ל-contact@tanami360.com

## 🚨 Gotchas — לקחים מהסשן
1. **הפרדה בין טרמינל ל-SQL:** אין להריץ פקודות SQL ב-PowerShell. Supabase SQL Editor מיועד לכך בלבד.
2. **מפתחות Supabase חדשים:** מפתחות `sb_secret_*` אינם נתמכים ישירות ב-REST API של PowerShell, ולכן השתמשנו ב-Node.js SDK (`@supabase/supabase-js`) לבדיקות.
3. **אימות דו-שלבי בגוגל:** חובה להפעיל 2FA בחשבון העסקי כדי ליצור "סיסמת אפליקציה" (App Password) ל-SMTP.
4. **החרגת TypeScript:** הוספנו את תיקיית `supabase` ל-`exclude` ב-`tsconfig.json` כדי למנוע מ-Next.js לנסות לקמפל קוד Deno של Edge Functions במהלך ה-Build.

## 🛠️ תחזוקה עתידית
| משימה | תדירות | איפה? |
|---|---|---|
| ניטור top friction users | שבועי | Admin → Paywall Insights |
| שינוי מכסת חינם / מחירים | לפי הצורך | Admin → חוקי שותפים |
| מחיקת אירועים ידנית (אם צריך) | נדיר | Admin → Paywall Insights → "Prune >30d" |

---
Packaged with Tanami360 Smart Context Method (https://tanami360.com)