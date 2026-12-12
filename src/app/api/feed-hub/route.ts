import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { checkRateLimit, verifyAdminBearer } from "@/lib/server-auth-guard";
import { sanitizeExternalUrl, sanitizePlainText } from "@/lib/security-utils";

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

      if (error) {
        console.error("[feed-hub GET] select error:", error);
      } else if (data?.value) {
        let value: any = data.value;
        // Handle both jsonb (already an array) and text (JSON string)
        if (typeof value === "string") {
          try { value = JSON.parse(value); } catch (e) { console.error("[feed-hub GET] JSON parse error:", e); }
        }
        if (Array.isArray(value)) {
          memoryFeedStore = value as Record<string, unknown>[];
          return NextResponse.json({ posts: value, source: "cloud" });
        }
        console.error("[feed-hub GET] value is not an array:", typeof value);
      }
    }
  } catch (e) {
    console.error("[feed-hub GET] exception:", e);
  }
  return NextResponse.json({ posts: memoryFeedStore, source: "memory" });
}

export async function POST(req: NextRequest) {
  const authHeader = req.headers.get("authorization") || "";
  const token = authHeader.replace(/^Bearer\s+/i, "").trim();
  if (!token) {
    console.error("[feed-hub POST] missing token");
    return NextResponse.json({ error: "Missing authorization token" }, { status: 401 });
  }

  const { data: { user }, error: authError } = await supabase.auth.getUser(token);
  if (authError || !user) {
    console.error("[feed-hub POST] auth error:", authError);
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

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

    memoryFeedStore = cleaned;

    if (supabase) {
      // Try saving as jsonb (array) first
      let { error: upsertError } = await supabase
        .from("site_settings")
        .upsert(
          { key: "unified_growth_feed_v3", value: cleaned, updated_at: new Date().toISOString() },
          { onConflict: "key" }
        );

      if (upsertError) {
        console.error("[feed-hub POST] upsert (jsonb) error:", upsertError);
        // Fallback: save as JSON string
        const { error: upsertError2 } = await supabase
          .from("site_settings")
          .upsert(
            { key: "unified_growth_feed_v3", value: JSON.stringify(cleaned), updated_at: new Date().toISOString() },
            { onConflict: "key" }
          );
        if (upsertError2) {
          console.error("[feed-hub POST] upsert (string) error:", upsertError2);
          return NextResponse.json({ ok: false, error: "Failed to save feed" }, { status: 500 });
        }
      }
    }

    return NextResponse.json({ ok: true, count: cleaned.length });
  } catch (e) {
    console.error("[feed-hub POST] exception:", e);
    return NextResponse.json({ ok: false, error: "Invalid request" }, { status: 400 });
  }
}