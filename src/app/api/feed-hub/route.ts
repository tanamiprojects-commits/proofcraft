import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { checkRateLimit, verifyAdminBearer } from "@/lib/server-auth-guard";
import { sanitizeExternalUrl, sanitizePlainText } from "@/lib/security-utils";

// יצירת לקוח צד שרת חזק ואמין
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || "",
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""
);

let memoryFeedStore: Record<string, unknown>[] = [];

function sanitizePostRecord(raw: unknown): Record<string, unknown> | null {
  if (!raw || typeof raw !== "object") return null;
  const p = raw as Record<string, unknown>;
  const id = sanitizePlainText(String(p.id || ""), 80);
  const projectTitle = sanitizePlainText(String(p.projectTitle || ""), 140);
  if (!id || !projectTitle) return null;

  const urlCheck = p.liveUrl ? sanitizeExternalUrl(String(p.liveUrl)) : { valid: true, cleanUrl: "" };
  const cleanLiveUrl = urlCheck.valid ? urlCheck.cleanUrl : "";

  return {
    ...p,
    id,
    authorName: sanitizePlainText(String(p.authorName || "Builder"), 80),
    projectTitle,
    summary: sanitizePlainText(String(p.summary || ""), 600),
    liveUrl: cleanLiveUrl,
    priceBadge: sanitizePlainText(String(p.priceBadge || ""), 48),
    ctaLabel: sanitizePlainText(String(p.ctaLabel || ""), 48),
    overlayCaption: sanitizePlainText(String(p.overlayCaption || ""), 140),
    overlaySticker: sanitizePlainText(String(p.overlaySticker || ""), 16),
  };
}

export async function GET() {
  try {
    if (supabase) {
      const { data, error } = await supabase
        .from("site_settings")
        .select("value")
        .eq("key", "unified_growth_feed_v3")
        .maybeSingle();
      if (!error && data?.value && Array.isArray(data.value)) {
        memoryFeedStore = data.value as Record<string, unknown>[];
        return NextResponse.json({ posts: data.value, source: "cloud" });
      }
    }
  } catch {}
  return NextResponse.json({ posts: memoryFeedStore, source: "memory" });
}

export async function POST(req: NextRequest) {
  // אבטחה: בדיקת טוקן התחברות
  const authHeader = req.headers.get("authorization") || "";
  const token = authHeader.replace(/^Bearer\s+/i, "");
  if (!token) return NextResponse.json({ error: "Missing authorization token" }, { status: 401 });
  
  const { data: { user }, error: authError } = await supabase.auth.getUser(token);
  if (authError || !user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const rl = checkRateLimit(req, "feed-hub-post", 25, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ ok: false, error: "Rate limit exceeded" }, { status: 429 });
  }
  try {
    const body = await req.json();
    if (!Array.isArray(body?.posts)) {
      return NextResponse.json({ ok: false, error: "Invalid posts array" }, { status: 400 });
    }
    const admin = await verifyAdminBearer(req);
    let cleaned = body.posts
      .slice(0, 120)
      .map(sanitizePostRecord)
      .filter((x: Record<string, unknown> | null): x is Record<string, unknown> => x !== null);

    if (!admin.ok && memoryFeedStore.length > 0 && cleaned.length < memoryFeedStore.length) {
      return NextResponse.json({ ok: false, error: "Admin privileges required to delete existing posts." }, { status: 403 });
    }

    if (!admin.ok && supabase) {
      const { data: cmsRow } = await supabase
        .from("site_settings")
        .select("value")
        .eq("key", "platform_pages_cms")
        .maybeSingle();
      const pagesList = Array.isArray(cmsRow?.value) ? (cmsRow.value as Record<string, unknown>[]) : [];
      const feedGate = pagesList.find((p) => p.route === "/feed" || p.route === "/affiliate");
      const enforceApproval = Boolean(feedGate?.requireAdminApprovalForActions || feedGate?.status === "approval_required");

      if (enforceApproval) {
        const existingIds = new Set(memoryFeedStore.map((item) => String(item.id || "")));
        cleaned = cleaned.map((post: Record<string, unknown>) => {
          const isNewSubmission = !existingIds.has(String(post.id || ""));
          if (isNewSubmission) {
            return { ...post, status: "pending", adminVerified: false, isPinned: false };
          }
          return post;
        });
      }
    }

    memoryFeedStore = cleaned;
    if (supabase) {
      await supabase
        .from("site_settings")
        .upsert(
          { key: "unified_growth_feed_v3", value: cleaned, updated_at: new Date().toISOString() },
          { onConflict: "key" }
        );
    }
    return NextResponse.json({ ok: true, count: cleaned.length });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}