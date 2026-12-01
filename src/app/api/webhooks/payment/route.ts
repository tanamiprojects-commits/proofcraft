import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { createClient } from "@supabase/supabase-js";
import { checkRateLimit } from "@/lib/server-auth-guard";

export async function POST(req: NextRequest) {
  const rl = checkRateLimit(req, "payment-webhook", 40, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many webhook requests" }, { status: 429 });
  }

  try {
    const rawBody = await req.text();
    const signature = req.headers.get("x-signature") || "";
    const secret = process.env.LEMONSQUEEZY_WEBHOOK_SECRET || process.env.PAYMENT_WEBHOOK_SECRET || "";

    if (!secret) {
      return NextResponse.json({ ok: false, mode: "waitlist_only", message: "Live payment webhook not activated yet." }, { status: 200 });
    }

    const hmacBuf = Buffer.from(crypto.createHmac("sha256", secret).update(rawBody).digest("hex"), "utf8");
    const sigBuf = Buffer.from(signature, "utf8");
    if (!signature || hmacBuf.length !== sigBuf.length || !crypto.timingSafeEqual(hmacBuf, sigBuf)) {
      return NextResponse.json({ error: "Invalid HMAC signature" }, { status: 401 });
    }

    const payload = JSON.parse(rawBody);
    const eventName = payload?.meta?.event_name;
    const customData = payload?.meta?.custom_data || {};
    const userId = String(customData.user_id || "");
    const targetTier = Math.min(4, Math.max(1, Number(customData.target_tier || 2)));
    const paidIls = Math.max(0, Number(customData.paid_ils || 0));

    if (eventName === "order_created" && userId && process.env.SUPABASE_SERVICE_ROLE_KEY && process.env.NEXT_PUBLIC_SUPABASE_URL) {
      const adminClient = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL,
        process.env.SUPABASE_SERVICE_ROLE_KEY
      );
      await adminClient.from("profiles").update({
        purchased_track_level: targetTier,
        total_paid_ils: paidIls,
      }).eq("id", userId);
    }

    return NextResponse.json({ received: true });
  } catch {
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 400 });
  }
}