import { NextResponse } from "next/server";
import { checkRateLimit, getPrivilegedDbClient, verifyAdminBearer } from "@/lib/server-auth-guard";
import { sanitizePlainText } from "@/lib/security-utils";

let memGov = { enabled: true, notice: "", requireAdminForReset: true };
let memTickets: Record<string, unknown>[] = [];

export async function GET() {
  try {
    const db = getPrivilegedDbClient();
    if (db) {
      const { data: g } = await db.from("site_settings").select("value").eq("key", "vault_governance").maybeSingle();
      const { data: t } = await db.from("site_settings").select("value").eq("key", "vault_reset_tickets").maybeSingle();
      if (g?.value) memGov = g.value;
      if (Array.isArray(t?.value)) memTickets = t.value as Record<string, unknown>[];
    }
  } catch {}
  return NextResponse.json({ governance: memGov, tickets: memTickets });
}

export async function POST(req: Request) {
  const rl = checkRateLimit(req, "vault-governance-post", 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ ok: false, error: "Too many requests. Please wait before retrying." }, { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } });
  }

  try {
    const body = await req.json();
    const key = body.key === "vault_reset_tickets" ? "vault_reset_tickets" : "vault_governance";
    const adminCheck = await verifyAdminBearer(req);

    if (key === "vault_governance" && !adminCheck.ok) {
      return NextResponse.json({ ok: false, error: adminCheck.error }, { status: adminCheck.status });
    }

    if (key === "vault_reset_tickets" && !adminCheck.ok) {
      if (!Array.isArray(body.value) || body.value.length === 0) {
        return NextResponse.json({ ok: false, error: "Invalid ticket payload." }, { status: 400 });
      }
      const newest = body.value.at(0) as Record<string, unknown> | undefined;
      const email = sanitizePlainText(String(newest?.userEmail || ""), 120);
      const isValidPendingTicket =
        newest &&
        typeof newest === "object" &&
        newest.status === "pending" &&
        !newest.approvalCode &&
        email.includes("@");

      if (!isValidPendingTicket || body.value.length < memTickets.length) {
        return NextResponse.json({ ok: false, error: "Admin authorization required to modify or approve vault tickets." }, { status: 403 });
      }
      body.value = [{ ...newest, userEmail: email }, ...memTickets].slice(0, 100);
    }

    if (key === "vault_governance") memGov = body.value;
    else memTickets = body.value;

    const db = getPrivilegedDbClient();
    if (db) {
      const { data: exists } = await db.from("site_settings").select("key").eq("key", key).maybeSingle();
      if (exists) await db.from("site_settings").update({ value: body.value, updated_at: new Date().toISOString() }).eq("key", key);
      else await db.from("site_settings").insert({ key, value: body.value, updated_at: new Date().toISOString() });
    }
    return NextResponse.json({ ok: true, value: body.value });
  } catch (e: unknown) {
    return NextResponse.json({ ok: false, error: String(e) }, { status: 400 });
  }
}