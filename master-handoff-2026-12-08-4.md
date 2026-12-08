# 📋 מסמך העברת הקשר הנדסי מלא — Affiliate Governance & Gamification

- **פרויקט:** ProofCraft & Tanami360
- **תאריך:** 2026-12-08
- **סיווג:** `master-handoff`
- **סטטוס:** ✅ Production-ready — Build ירוק (24 נתיבים, TypeScript נקי)

## 🎯 סקירה כללית

בסשן זה נבנתה מערכת שלמה של **שליטת אדמין דינמית + חשיפה הדרגתית ממכרת + טלמטריית Paywall + גיימיפיקציה** — end-to-end מסונכרנת בין Supabase, ה-API, `/admin` ו-`/affiliate`.

## 🏗️ 16 שכבות שנבנו

### שכבת DB (Supabase)

| # | אובייקט | קובץ migration | תיאור |
|---|---|---|---|
| 1 | `site_settings.affiliate_governance_rules` | — | JSON: `freeLinksLimit`, `progressiveUnlockEnabled`, `proPriceDisplayUsd/Ils`, `proMonthlyPriceUsd/Ils`, `proPromoBanner` |
| 2 | `paywall_events` | `supabase/migrations/20261208_paywall_events.sql` | טבלת טלמטריה: `user_id`, `reason`, `stage`, `metadata`, `created_at` + 3 indexes + RLS + realtime publication |
| 3 | `profiles.streak_days` + `last_active_date` | `supabase/migrations/20261208_streak.sql` | עמודות רצף ימים |

### שכבת API (`/api/admin-governance`)

| # | Action | תיאור |
|---|---|---|
| 4 | `save_affiliate_rules` | upsert ל-`site_settings` עם `updated_at` + audit |
| 5 | `get_affiliate_rules` | קריאת rules |
| 6 | `get_affiliate_usage_stats` | KPI: total/stuck/active/over + freeLimit |
| 7 | `get_paywall_insights` | Aggregation: topReasons, topUsers, recent (500 אירועים) |
| 8 | `prune_paywall_events` | מחיקת אירועים >N ימים + audit |

### שכבת Admin UI

| # | קובץ | תיאור |
|---|---|---|
| 9 | `src/components/admin/AdminAffiliateGovernance.tsx` | פאנל Live: מכסה, מחיר USD/ILS, באנר, ON/OFF חשיפה + 4 כרטיסי KPI |
| 10 | `src/components/admin/AdminPaywallInsights.tsx` | פאנל "אירועי Paywall": בר-צ'ארט top reasons, top users + כפתור "הענק VIP", פיד אירועים אחרונים, כפתור "Prune >30d" |
| 11 | `src/app/admin/page.tsx` | שני הרכיבים מורכבים בלשונית "שידור" מתחת ל-`AdminDiagnosticsSuite` |

### שכבת User UI (`/affiliate`)

| # | רכיב | תיאור |
|---|---|---|
| 12 | Guest Mode | מסך 3 צעדים + כפתור "התחל בחינם תוך 30 שניות" (לפני התחברות) |
| 13 | Progressive Unlock | `unlockedStage` לפי `links`/`accounts`; 🔒 על שלבים נעולים; `goToStage` חסום → `proModal` |
| 14 | Dynamic Quota | `govRules.freeLinksLimit` בכל 2 נקודות יצירת/שכפול קישור |
| 15 | Realtime Sync | `supabase.channel("affiliate-gov-live")` → שינוי באדמין מתפשט תוך שנייה |
| 16 | Gamification | Progress bar 4 סגמנטים, Next Mission banner (צהוב/סגול), Celebration overlay 4.5s |
| 17 | Streak Counter | Badge 🔥 "רצף X ימים" מעל ה-progress bar |
| 18 | Admin Preview | Banner כחול לאדמין עם כפתורי S1-S4 + exit (previewStage state) |
| 19 | Dynamic Pricing | `packagesLive` במודאל — מחיר ובאנר נטענים מ-`site_settings` |

### שכבת Telemetry

| # | קובץ | תיאור |
|---|---|---|
| 20 | `src/lib/paywall-telemetry.ts` | `logPaywallEvent` fail-safe — 7 reasons: `stage_locked`, `link_quota`, `link_quota_reactive`, `clone_quota`, `prompt_pro`, `qr_pro`, `manual_upgrade` |
| 21 | `logPaywall()` helper | 7 נקודות חיווט ב-`page.tsx` (שורות 149, 233, 259, 466, 677, 706 ועוד) |

## 🔄 זרימת end-to-end
[Admin] משנה freeLinksLimit ב-/admin
↓ POST /api/admin-governance { action: "save_affiliate_rules" }
↓ site_settings.affiliate_governance_rules upsert
↓ Realtime broadcast
↓ ────────────────────→ [User] govRules מתעדכן בזמן אמת
↓
מנסה קישור 4
↓ logPaywall("link_quota")
↓ INSERT paywall_events
←──────────────────── Realtime INSERT
[Admin] רואה ב-AdminPaywallInsights "Top Friction Users"
↓ לוחץ "הענק VIP"
↓ POST { action: "toggle_affiliate_vip" }
↓ profiles.is_affiliate_pro = true
↓ ────────────────────→ [User] effectivePro = true → הכל פתוח

## 📋 הרשאות משתמש — מטריצה סופית

| שכבה | Admin | VIP (`is_affiliate_pro`) | Starter (0 links) | Pro (has links) |
|---|---|---|---|---|
| Progress bar | ❌ | ❌ | ✅ 2/4 | ✅ 3/4→4/4 |
| 🔒 שלבים נעולים | ❌ | ❌ | ✅ (3-4) | ✅ (4 אם <1 link) |
| יצירת קישור | ∞ | ∞ | עד `freeLinksLimit` | עד `freeLinksLimit` |
| שכפול A/B | ∞ | ∞ | עד `freeLinksLimit` | עד `freeLinksLimit` |
| פרומפט Pro | ✅ | ✅ | 🔒 | 🔒 |
| QR Pro | ✅ | ✅ | 🔒 | 🔒 |
| Admin Preview | ✅ | ❌ | ❌ | ❌ |
| Streak badge | ✅ | ✅ | ✅ | ✅ |

## 🗂️ קבצים שנוצרו

**חדשים:**
- `supabase/migrations/20261208_paywall_events.sql`
- `supabase/migrations/20261208_streak.sql`
- `src/lib/paywall-telemetry.ts`
- `src/components/admin/AdminAffiliateGovernance.tsx`
- `src/components/admin/AdminPaywallInsights.tsx`

**נערכו:**
- `src/app/api/admin-governance/route.ts` (5 actions חדשים)
- `src/app/admin/page.tsx` (import + render של 2 פאנלים)
- `src/app/affiliate/page.tsx` (19 שכבות UI, 7 hooks, realtime, gamification)
- `src/components/affiliate/AffiliateMonetizationModal.tsx` (dynamic pricing)
- `tsconfig.json` (exclusions לגיבויים)

**גיבויים** — כל קובץ שנערך שמור עם `.bak-YYYYMMDD-HHMMSS` לצדו.

## 🧪 בדיקות ידניות מומלצות

| # | תרחיש | ציפייה |
|---|---|---|
| 1 | `/affiliate` לא מחובר | מסך 3 צעדים + כפתור התחלה |
| 2 | `/affiliate` חדש (0 links) | Progress 2/4, banner צהוב, 🔒 על 3-4 |
| 3 | אחרי אימות ID | Progress 3/4, banner סגול |
| 4 | אחרי יצירת link ראשון | Celebration 4.5s, progress נעלם |
| 5 | ניסיון link 4 (אם freeLimit=3) | proModal + INSERT paywall_events |
| 6 | `/admin` → שידור | טופס + KPI + Paywall Insights |
| 7 | שנה freeLimit ל-1 | תוך שנייה — משתמשים נחסמים בקישור 2 |
| 8 | לחץ "הענק VIP" | המשתמש משתחרר |
| 9 | לחץ `S2` באדמין preview | רואה בדיוק מה שמשתמש חדש רואה |
| 10 | לחץ "Prune >30d" | Toast עם מספר אירועים שנמחקו |
| 11 | חזור מחר | Badge 🔥 streak מתקדם ל-2 |

## 🛠️ תחזוקה עתידית

| משימה | תדירות | פקודה |
|---|---|---|
| Prune paywall_events | חודשי | Admin → Paywall Insights → "Prune >30d" |
| ניטור top friction users | שבועי | Admin → Paywall Insights → Top Users |
| עדכון מחירי Pro | לפי הצורך | Admin → חוקי שותפים → Save |
| שינוי מכסת חינם | לפי הצורך | Admin → חוקי שותפים → Save |

## 🚨 Gotchas — לקחים מהסשן

1. **PowerShell 5.1:** `} else {` חייב באותה שורה — אין `else` בשורה נפרדת.
2. **Backup files:** סיומת `.bak` בלבד — TypeScript סורק `.ts`/`.tsx` ומפיל build.
3. **Introspection לפני כל patch:** תמיד `Get-Content` + `Select-String` עם anchors ייחודיים (מחרוזת שלמה, לא substring).
4. **`ApplyReplace` helper:** עם בדיקת `already applied` + `anchor NOT found` במקום `elseif`.
5. **SQL — Supabase SQL Editor מריץ SQL בלבד:** לא נתיבי קבצים, לא פקודות PowerShell. `Get-Content ... -Raw` להצגה והדבקה.

## 🎯 המשך אפשרי (רעיונות שלא מומשו)

1. **Cron יומי ל-Prune** — Supabase Edge Function עם `pg_cron` במקום ידני.
2. **Weekly Digest Email** לאדמין — טופ 10 friction users כל יום ראשון.
3. **A/B Test על Banner** — מדידת השפעת הניסוח על conversion.
4. **Streak Rewards** — 7 ימים = 10 boost credits אוטומטי.
5. **Predictive Churn** — משתמשים עם streak=0 ו->5 paywall events → אוטומציה של VIP trial.

---
Packaged with Tanami360 Smart Context Method (https://tanami360.com)