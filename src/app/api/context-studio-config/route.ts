import { NextResponse } from "next/server";
import { ContextStudioConfig, DEFAULT_STUDIO_CONFIG } from "@/lib/context-packet-engine";
import { checkRateLimit, getPrivilegedDbClient, verifyAdminBearer } from "@/lib/server-auth-guard";

let inMemoryConfig: ContextStudioConfig = { ...DEFAULT_STUDIO_CONFIG };

export async function GET() {
  try {
    const supabase = getPrivilegedDbClient();
    if (supabase) {
      const { data } = await supabase.from("site_settings").select("value").eq("key", "context_studio_config").maybeSingle();
      if (data?.value && typeof data.value === "object") {
        inMemoryConfig = { ...DEFAULT_STUDIO_CONFIG, ...(data.value as Partial<ContextStudioConfig>) };
      }
    }
    return NextResponse.json({ ok: true, config: inMemoryConfig });
  } catch {
    return NextResponse.json({ ok: true, config: inMemoryConfig });
  }
}

export async function POST(req: Request) {
  const rl = checkRateLimit(req, "context-studio-config-post", 20, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ ok: false, error: "Too many requests. Try again shortly." }, { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } });
  }

  const auth = await verifyAdminBearer(req);
  if (!auth.ok) {
    return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });
  }

  try {
    const body = await req.json();
    inMemoryConfig = { ...inMemoryConfig, ...(body?.config || {}) };
    const supabase = getPrivilegedDbClient();
    let persistedToDb = false;
    if (supabase) {
      const { error } = await supabase.from("site_settings").upsert(
        { key: "context_studio_config", value: inMemoryConfig, updated_at: new Date().toISOString() },
        { onConflict: "key" }
      );
      if (!error) persistedToDb = true;
    }
    return NextResponse.json({ ok: true, config: inMemoryConfig, persistedToDb });
  } catch (err) {
    return NextResponse.json({ ok: false, error: err instanceof Error ? err.message : "Invalid payload" }, { status: 400 });
  }
}