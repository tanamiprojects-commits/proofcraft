import { NextRequest } from "next/server";
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
const ADMIN_EMAIL = (process.env.NEXT_PUBLIC_ADMIN_EMAIL || "tanami.projects@gmail.com").toLowerCase();

const rateBuckets = new Map<string, { count: number; resetAt: number }>();

export function checkRateLimit(req: NextRequest | Request, bucket: string, maxRequests = 20, windowMs = 60_000): { allowed: boolean; retryAfterSec: number } {
  const fwd = req.headers.get("x-forwarded-for") || "";
  const ip = fwd.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown-client";
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  const entry = rateBuckets.get(key);

  if (!entry || now > entry.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSec: 0 };
  }

  if (entry.count >= maxRequests) {
    return { allowed: false, retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)) };
  }

  entry.count += 1;
  return { allowed: true, retryAfterSec: 0 };
}

export async function verifyAdminBearer(req: NextRequest | Request): Promise<{ ok: boolean; status: number; error?: string; email?: string }> {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    return { ok: false, status: 500, error: "Supabase auth environment not configured." };
  }
  const authHeader = req.headers.get("authorization") || "";
  const token = authHeader.replace(/^Bearer\s+/i, "").trim();
  if (!token) {
    return { ok: false, status: 401, error: "Missing authorization token." };
  }

  const authClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    global: { headers: { Authorization: `Bearer ${token}` } },
  });
  const { data, error } = await authClient.auth.getUser();
  const email = (data?.user?.email || "").toLowerCase();

  if (error || !email || email !== ADMIN_EMAIL) {
    return { ok: false, status: 403, error: "Forbidden: Admin privileges required." };
  }
  return { ok: true, status: 200, email };
}

export function getPrivilegedDbClient() {
  const key = SUPABASE_SERVICE_KEY || SUPABASE_ANON_KEY;
  return SUPABASE_URL && key ? createClient(SUPABASE_URL, key, { auth: { persistSession: false } }) : null;
}