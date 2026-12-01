import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

let memoryFeedStore: unknown[] = [];

export async function GET() {
  try {
    if (supabase) {
      const { data, error } = await supabase
        .from("platform_settings")
        .select("value")
        .eq("key", "unified_growth_feed_v3")
        .maybeSingle();
      if (!error && data?.value && Array.isArray(data.value)) {
        memoryFeedStore = data.value;
        return NextResponse.json({ posts: data.value, source: "cloud" });
      }
    }
  } catch {
    // Fallback to memory store
  }
  return NextResponse.json({ posts: memoryFeedStore, source: "memory" });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const posts = Array.isArray(body?.posts) ? body.posts.slice(0, 120) : [];
    memoryFeedStore = posts;

    if (supabase) {
      await supabase
        .from("platform_settings")
        .upsert(
          { key: "unified_growth_feed_v3", value: posts, updated_at: new Date().toISOString() },
          { onConflict: "key" }
        );
    }
    return NextResponse.json({ ok: true, count: posts.length });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}