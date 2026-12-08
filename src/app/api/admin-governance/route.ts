import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
const ADMIN_EMAIL = (process.env.NEXT_PUBLIC_ADMIN_EMAIL || "tanami.projects@gmail.com").toLowerCase();

function getServerClients(token: string) {
  const authClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    global: { headers: { Authorization: `Bearer ${token}` } },
  });
  const dbClient = SUPABASE_SERVICE_KEY
    ? createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY)
    : authClient;
  return { authClient, dbClient };
}

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get("authorization") || "";
    const token = authHeader.replace(/^Bearer\s+/i, "").trim();
    if (!token) {
      return NextResponse.json({ error: "Missing authorization token." }, { status: 401 });
    }

    const { authClient, dbClient } = getServerClients(token);
    const { data: userRes, error: userErr } = await authClient.auth.getUser();
    const callerEmail = (userRes?.user?.email || "").toLowerCase();

    if (userErr || !callerEmail || callerEmail !== ADMIN_EMAIL) {
      return NextResponse.json({ error: "Forbidden: Admin privileges required." }, { status: 403 });
    }

    const body = await req.json();
    const action = String(body?.action || "");
    const payload = body?.payload || {};
    const audit = async (title: string, target: string) => {
      await dbClient.from("admin_audit_logs").insert({ action_title: title, target_info: target });
    };
    switch (action) {
      case "toggle_verify_user": {
        const next = Boolean(payload.next);
        await dbClient.from("profiles").update({ admin_verified: next }).eq("id", payload.userId);
        await dbClient.from("feed_posts").update({ admin_verified: next }).eq("user_id", payload.userId);
        await audit(next ? "Verified Builder Credential" : "Revoked Builder Verification", String(payload.label || payload.userId));
        break;
      }
      case "update_track_level": {
        const lvl = Number(payload.level || 1);
        await dbClient.from("profiles").update({ purchased_track_level: lvl, current_track_level: lvl }).eq("id", payload.userId);
        await audit(`Updated Tier to Track ${lvl}`, String(payload.label || payload.userId));
        break;
      }
      case "toggle_affiliate_vip": {
        const nextVip = Boolean(payload.next);
        const { data: pr } = await dbClient.from("profiles").select("affiliate_boost_credits").eq("id", payload.userId).single();
        const currCredits = Number(pr?.affiliate_boost_credits ?? 10);
        const nextCredits = nextVip ? Math.max(currCredits, 50) : currCredits;
        await dbClient.from("profiles").update({ is_affiliate_pro: nextVip, affiliate_boost_credits: nextCredits }).eq("id", payload.userId);
        if (nextVip) {
          await dbClient.from("aff_karma_ledger").insert({
            user_id: payload.userId,
            action_type: "vip_partner_grant",
            credits_delta: Math.max(0, nextCredits - currCredits),
            description_en: "Founding Partner Full Access Granted by Tanami360",
            description_he: "הוענקה גישת שותף מייסד מלאה באדיבות Tanami360",
          });
        }
        await audit(nextVip ? "Granted VIP Affiliate Partner Access" : "Revoked VIP Affiliate Access", String(payload.label || payload.userId));
        break;
      }
      case "save_affiliate_rules": {
        const rules = {
          freeLinksLimit: Math.max(1, Math.min(50, Number(payload.freeLinksLimit ?? 3))),
          progressiveUnlockEnabled: Boolean(payload.progressiveUnlockEnabled ?? true),
          proPriceDisplayUsd: Math.max(0, Number(payload.proPriceDisplayUsd ?? 29)),
          proPriceDisplayIls: Math.max(0, Number(payload.proPriceDisplayIls ?? 99)),
          proPromoBanner: String(payload.proPromoBanner || ""),
          proMonthlyPriceUsd: Math.max(0, Number(payload.proMonthlyPriceUsd ?? 9)),
          proMonthlyPriceIls: Math.max(0, Number(payload.proMonthlyPriceIls ?? 35)),
        };
        await dbClient.from("site_settings").upsert({ key: "affiliate_governance_rules", value: JSON.stringify(rules), updated_at: new Date().toISOString() }, { onConflict: "key" });
        await audit("Saved Affiliate Governance Rules", `freeLinks=${rules.freeLinksLimit}, progressive=${rules.progressiveUnlockEnabled}`);
        return NextResponse.json({ ok: true, rules });
      }
      case "get_affiliate_rules": {
        const { data: row } = await dbClient.from("site_settings").select("value").eq("key", "affiliate_governance_rules").maybeSingle();
        let rules = { freeLinksLimit: 3, progressiveUnlockEnabled: true, proPriceDisplayUsd: 29, proPriceDisplayIls: 99, proPromoBanner: "", proMonthlyPriceUsd: 9, proMonthlyPriceIls: 35 };
        if (row?.value) { try { rules = { ...rules, ...JSON.parse(row.value) }; } catch {} }
        return NextResponse.json({ ok: true, rules });
      }
      case "get_affiliate_usage_stats": {
        const { data: links } = await dbClient.from("aff_links").select("user_id");
        const { count: totalProfiles } = await dbClient.from("profiles").select("*", { count: "exact", head: true });
        const { data: rulesRow } = await dbClient.from("site_settings").select("value").eq("key", "affiliate_governance_rules").maybeSingle();
        let freeLimit = 3;
        if (rulesRow?.value) {
          try { freeLimit = Number(JSON.parse(rulesRow.value).freeLinksLimit) || 3; } catch {}
        }
        const perUser: Record<string, number> = {};
        (links || []).forEach((l: any) => { if (l.user_id) perUser[l.user_id] = (perUser[l.user_id] || 0) + 1; });
        const usersWithLinks = Object.keys(perUser).length;
        const over = Object.values(perUser).filter((c) => c > freeLimit).length;
        return NextResponse.json({
          ok: true,
          stats: {
            total: totalProfiles || 0,
            stuck: Math.max(0, (totalProfiles || 0) - usersWithLinks),
            active: usersWithLinks,
            over,
            freeLimit,
            generatedAt: new Date().toISOString(),
          },
        });
      }
      case "get_paywall_insights": {
        try {
          const { data: events, error } = await dbClient
            .from("paywall_events")
            .select("id, user_id, reason, stage, created_at")
            .order("created_at", { ascending: false })
            .limit(500);
          if (error) throw error;
          const eventsList = events || [];
          const reasonCounts: Record<string, number> = {};
          const userCounts: Record<string, number> = {};
          const stageCounts: Record<string, number> = {};
          eventsList.forEach((e: any) => {
            reasonCounts[e.reason] = (reasonCounts[e.reason] || 0) + 1;
            if (e.user_id) userCounts[e.user_id] = (userCounts[e.user_id] || 0) + 1;
            if (e.stage) stageCounts[String(e.stage)] = (stageCounts[String(e.stage)] || 0) + 1;
          });
          const topReasons = Object.entries(reasonCounts).map(([reason, count]) => ({ reason, count })).sort((a, b) => b.count - a.count).slice(0, 8);
          const topUsersRaw = Object.entries(userCounts).map(([user_id, count]) => ({ user_id, count })).sort((a, b) => b.count - a.count).slice(0, 10);
          const profileMap: Record<string, any> = {};
          if (topUsersRaw.length > 0) {
            try {
              const { data: profiles } = await dbClient
                .from("profiles")
                .select("id, full_name, is_affiliate_pro")
                .in("id", topUsersRaw.map((u) => u.user_id));
              (profiles || []).forEach((p: any) => { profileMap[p.id] = p; });
            } catch {}
          }
          return NextResponse.json({
            ok: true,
            insights: {
              total: eventsList.length,
              windowStart: eventsList[eventsList.length - 1]?.created_at || null,
              topReasons,
              topUsers: topUsersRaw.map((u) => ({ ...u, name: profileMap[u.user_id]?.full_name, is_pro: profileMap[u.user_id]?.is_affiliate_pro })),
              stageBreakdown: Object.entries(stageCounts).map(([stage, count]) => ({ stage, count })),
              recent: eventsList.slice(0, 20).map((e: any) => ({ id: e.id, reason: e.reason, stage: e.stage, user_id: e.user_id, created_at: e.created_at })),
            },
          });
        } catch (err: any) {
          return NextResponse.json({ ok: false, error: err?.message || "paywall_events not available" }, { status: 200 });
        }
      }
      case "prune_paywall_events": {
        const days = Math.max(1, Math.min(365, Number(payload.retentionDays ?? 30)));
        const cutoff = new Date(Date.now() - days * 86400000).toISOString();
        const { error, count } = await dbClient.from("paywall_events").delete({ count: "exact" }).lt("created_at", cutoff);
        if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 200 });
        await audit(`Pruned paywall events older than ${days} days`, String(count || 0));
        return NextResponse.json({ ok: true, deleted: count || 0, retentionDays: days });
      }
      case "grant_boost_credits": {
        const { data: pr } = await dbClient.from("profiles").select("affiliate_boost_credits").eq("id", payload.userId).single();
        const curr = Number(pr?.affiliate_boost_credits ?? 10);
        const delta = Number(payload.delta || 25);
        await dbClient.from("profiles").update({ affiliate_boost_credits: curr + delta }).eq("id", payload.userId);
        await dbClient.from("aff_karma_ledger").insert({ user_id: payload.userId, action_type: "admin_grant", credits_delta: delta, description_en: `Admin Boost Credit Award (+${delta})`, description_he: `מענק נקודות חשיפה מהאדמין (+${delta})` });
        await audit(`Granted +${delta} Boost Credits`, String(payload.userId));
        break;
      }
      case "warn_user": {
        await dbClient.from("profiles").update({ warning_message: String(payload.text || "") }).eq("id", payload.userId);
        await audit("Issued Official Policy Notice", `${payload.label}: ${payload.text}`);
        break;
      }
      case "ban_user": {
        await dbClient.from("profiles").update({ is_banned: true, ban_reason: String(payload.reason || "") }).eq("id", payload.userId);
        await audit("Suspended User Account", `${payload.label} (${payload.reason})`);
        break;
      }
      case "unban_user": {
        await dbClient.from("profiles").update({ is_banned: false, ban_reason: "" }).eq("id", payload.userId);
        await audit("Lifted User Suspension", String(payload.label || payload.userId));
        break;
      }
      case "approve_campaign": {
        if (payload.postId) await dbClient.from("feed_posts").update({ is_pinned: true, status: "approved", admin_verified: true }).eq("id", payload.postId);
        await dbClient.from("support_tickets").update({ admin_reply: "Commercial promotion campaign approved! Your project is now verified and pinned at the top of the Builder Proof Feed.", status: "resolved" }).eq("id", payload.ticketId);
        await audit("Approved & Pinned Commercial Campaign", `${payload.senderName} (${payload.postId || payload.ticketId})`);
        break;
      }
      case "reply_ticket": {
        await dbClient.from("support_tickets").update({ admin_reply: String(payload.reply || ""), status: "resolved" }).eq("id", payload.ticketId);
        await audit("Replied to Ticket", `${payload.senderName}: ${payload.reply}`);
        break;
      }
      case "toggle_pin_post": {
        const nextPin = Boolean(payload.nextPin);
        await dbClient.from("feed_posts").update({ is_pinned: nextPin, status: "approved" }).eq("id", payload.postId);
        await audit(nextPin ? "Pinned Feed Post" : "Unpinned Feed Post", String(payload.title || payload.postId));
        break;
      }
      case "delete_post": {
        await dbClient.from("feed_posts").delete().eq("id", payload.postId);
        await audit("Deleted Feed Post", String(payload.title || payload.postId));
        break;
      }
      case "save_track": {
        await dbClient.from("career_tracks").update({ name: String(payload.name || ""), subtitle: String(payload.subtitle || ""), price_ils: Number(payload.priceIls || 0) }).eq("level", Number(payload.level || 1));
        await audit(`Updated Track ${payload.level} Pricing`, `${payload.name} (₪${payload.priceIls})`);
        break;
      }
      case "save_broadcast": {
        await dbClient.from("site_settings").upsert({ key: "broadcast_banner", value: payload.broadcast, updated_at: new Date().toISOString() });
        await audit("Updated Live Broadcast Banner", payload.broadcast?.active ? String(payload.broadcast?.text || "") : "Disabled");
        break;
      }
      case "save_pages_cms": {
        await dbClient.from("site_settings").upsert({ key: "platform_pages_cms", value: payload.pages, updated_at: new Date().toISOString() });
        await audit("Updated 11-Page No-Code CMS Matrix", `${Array.isArray(payload.pages) ? payload.pages.length : 11} pages synced`);
        break;
      }
      default:
        return NextResponse.json({ error: "Unknown admin governance action." }, { status: 400 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Server governance error.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}