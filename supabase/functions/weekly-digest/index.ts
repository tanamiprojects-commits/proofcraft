import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { SMTPClient } from "https://deno.land/x/denomailer@1.6.0/mod.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const ADMIN_EMAIL = Deno.env.get("ADMIN_EMAIL") || "contact@tanami360.com";

// Gmail SMTP Credentials
const SMTP_USERNAME = Deno.env.get("SMTP_USERNAME")!;
const SMTP_PASSWORD = Deno.env.get("SMTP_PASSWORD")!;

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

serve(async (req) => {
  try {
    // 1. שליפת 10 המשתמשים עם הכי הרבה אירועי Paywall בשבוע האחרון
    const oneWeekAgo = new Date(Date.now() - 7 * 86400000).toISOString();
    const { data: events, error: evError } = await supabase
      .from("paywall_events")
      .select("user_id, reason")
      .gte("created_at", oneWeekAgo)
      .not("user_id", "is", null);

    if (evError) throw evError;
    if (!events || events.length === 0) {
      return new Response(JSON.stringify({ message: "No events this week." }), { status: 200 });
    }

    // 2. קיבוץ וספירה
    const userCounts: Record<string, { total: number, reasons: Record<string, number> }> = {};
    events.forEach((e: any) => {
      if (!userCounts[e.user_id]) userCounts[e.user_id] = { total: 0, reasons: {} };
      userCounts[e.user_id].total++;
      userCounts[e.user_id].reasons[e.reason] = (userCounts[e.user_id].reasons[e.reason] || 0) + 1;
    });

    const topUsers = Object.entries(userCounts)
      .sort((a, b) => b[1].total - a[1].total)
      .slice(0, 10);

    // 3. שליפת שמות המשתמשים
    const userIds = topUsers.map(u => u[0]);
    const { data: profiles } = await supabase.from("profiles").select("id, full_name, email").in("id", userIds);
    const profileMap = Object.fromEntries((profiles || []).map(p => [p.id, p]));

    // 4. בניית גוף המייל (HTML)
    let html = `<div dir="rtl" style="font-family: Arial, sans-serif; color: #333;">`;
    html += `<h2>📊 דוח חיכוך שבועי (Friction Report)</h2>`;
    html += `<p>להלן 10 המשתמשים שנתקלו הכי הרבה בחסימות מכסה (Paywall) בשבוע האחרון:</p>`;
    html += `<table border="1" cellpadding="8" cellspacing="0" style="border-collapse: collapse; width: 100%; max-width: 600px; text-align: right;">`;
    html += `<tr style="background: #f4f4f4;"><th>משתמש</th><th>סה"כ ניסיונות</th><th>סיבת החסימה המובילה</th></tr>`;
    
    topUsers.forEach(([userId, data]) => {
      const p = profileMap[userId];
      const name = p?.full_name || p?.email || userId.slice(0, 8);
      const topReason = Object.entries(data.reasons).sort((a, b) => b[1] - a[1])[0][0];
      html += `<tr><td>${name}</td><td>${data.total}</td><td>${topReason}</td></tr>`;
    });
    
    html += `</table><p style="margin-top: 20px; font-size: 12px; color: #666;">נשלח אוטומטית ממערכת Tanami360.</p></div>`;

    // 5. שליחת המייל דרך Gmail SMTP (Port 465 TLS)
    const client = new SMTPClient({
      connection: {
        hostname: "smtp.gmail.com",
        port: 465,
        tls: true,
        auth: {
          username: SMTP_USERNAME,
          password: SMTP_PASSWORD,
        },
      },
    });

    await client.send({
      from: `"Tanami360 System" <${SMTP_USERNAME}>`,
      to: [ADMIN_EMAIL],
      subject: `🔥 Top ${topUsers.length} Friction Users — Weekly Digest`,
      content: "auto",
      html: html,
    });
    await client.close();

    return new Response(JSON.stringify({ success: true }), { status: 200, headers: { "Content-Type": "application/json" } });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500, headers: { "Content-Type": "application/json" } });
  }
});