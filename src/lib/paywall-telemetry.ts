// src/lib/paywall-telemetry.ts — fail-safe telemetry, never throws
export type PaywallReason =
  | "stage_locked"
  | "link_quota"
  | "link_quota_reactive"
  | "clone_quota"
  | "prompt_pro"
  | "qr_pro"
  | "manual_upgrade";

export async function logPaywallEvent(params: {
  supabase: any;
  userId: string | null;
  reason: PaywallReason;
  stage?: number | null;
  metadata?: Record<string, any>;
}): Promise<void> {
  if (!params.userId) return;
  try {
    await params.supabase.from("paywall_events").insert({
      user_id: params.userId,
      reason: params.reason,
      stage: params.stage ?? null,
      metadata: params.metadata ?? {},
    });
  } catch { /* never break UX */ }
}