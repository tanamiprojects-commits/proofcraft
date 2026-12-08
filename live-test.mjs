import { createClient } from '@supabase/supabase-js';
import fs from 'fs';

// Load .env.local manually
const envContent = fs.readFileSync('.env.local', 'utf8');
const envVars = {};
envContent.split(/\r?\n/).forEach(line => {
  const match = line.match(/^([^=]+)=(.*)$/);
  if (match) {
    envVars[match[1].trim()] = match[2].trim().replace(/^["']|["']$/g, '');
  }
});

const supabaseUrl = envVars['NEXT_PUBLIC_SUPABASE_URL'];
const serviceKey = envVars['SUPABASE_SERVICE_ROLE_KEY'];

if (!supabaseUrl || !serviceKey) {
  console.error("❌ Missing URL or Service Key in .env.local");
  process.exit(1);
}

// Initialize Supabase Client (handles new sb_* keys natively)
const supabase = createClient(supabaseUrl, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false }
});

console.log("\n═══════════════════════════════════════════════════════════");
console.log("  Live End-to-End Test (Node.js SDK)");
console.log("═══════════════════════════════════════════════════════════\n");

let pass = 0;
let fail = 0;
let testId = null;
const testReason = "live_test_" + Date.now();

async function runTest(name, fn) {
  process.stdout.write(`▶ ${name} `);
  try {
    const result = await fn();
    console.log("✅ PASS");
    pass++;
  } catch (err) {
    console.log("❌ FAIL");
    console.log(`   ${err.message}`);
    fail++;
  }
}

async function main() {
  await runTest("1. paywall_events accessible (service role)", async () => {
    const { error } = await supabase.from("paywall_events").select("id").limit(1);
    if (error) throw error;
  });

  await runTest("2. site_settings accessible + has affiliate_governance_rules", async () => {
    const { data, error } = await supabase.from("site_settings").select("value").eq("key", "affiliate_governance_rules").maybeSingle();
    if (error) throw error;
    if (!data) throw new Error("No affiliate_governance_rules row found — admin needs to save rules first");
    const parsed = typeof data.value === "string" ? JSON.parse(data.value) : data.value;
    if (parsed.freeLinksLimit === undefined) throw new Error("JSON malformed: missing freeLinksLimit");
  });

  await runTest("3. profiles.streak_days accessible", async () => {
    const { error } = await supabase.from("profiles").select("streak_days").limit(1);
    if (error) throw error;
  });

  await runTest("4. profiles.last_active_date accessible", async () => {
    const { error } = await supabase.from("profiles").select("last_active_date").limit(1);
    if (error) throw error;
  });

  await runTest("5. INSERT paywall_events (service role)", async () => {
    const { data, error } = await supabase.from("paywall_events").insert({
      user_id: null,
      reason: testReason,
      stage: 1,
      metadata: { test: true, source: "node-e2e-script" }
    }).select();
    if (error) throw error;
    if (!data || data.length === 0) throw new Error("Insert did not return data");
    testId = data[0].id;
  });

  await runTest("6. Verify inserted row visible (round-trip)", async () => {
    if (!testId) throw new Error("No testId (previous step failed)");
    const { data, error } = await supabase.from("paywall_events").select("reason, stage").eq("id", testId).single();
    if (error) throw error;
    if (data.reason !== testReason) throw new Error("Round-trip mismatch");
  });

  await runTest("7. RLS blocks anon from paywall_events", async () => {
    const anonClient = createClient(supabaseUrl, envVars['NEXT_PUBLIC_SUPABASE_ANON_KEY']);
    const { data, error } = await anonClient.from("paywall_events").select("id").limit(5);
    // If error occurs, it might be blocked by RLS (acceptable)
    if (error) {
      return "anon blocked (RLS working)";
    }
    if (data && data.length > 0) throw new Error("anon can read rows — RLS policy too permissive");
    return "anon sees 0 rows (RLS working)";
  });

  await runTest("8. site_settings.value is valid JSON", async () => {
    const { data, error } = await supabase.from("site_settings").select("value").eq("key", "affiliate_governance_rules").maybeSingle();
    if (error) throw error;
    if (!data) throw new Error("Row not found");
    const parsed = typeof data.value === "string" ? JSON.parse(data.value) : data.value;
    if (parsed.freeLinksLimit === undefined || parsed.progressiveUnlockEnabled === undefined) {
      throw new Error("Missing required keys in JSON");
    }
  });

  await runTest("9. DELETE test row (cleanup)", async () => {
    if (!testId) throw new Error("No testId (insert failed) — nothing to clean");
    const { error } = await supabase.from("paywall_events").delete().eq("id", testId);
    if (error) throw error;
    // verify
    const { data } = await supabase.from("paywall_events").select("id").eq("id", testId);
    if (data && data.length > 0) throw new Error("Row still exists after DELETE");
  });

  console.log("\n═══════════════════════════════════════════════════════════");
  console.log("  SUMMARY");
  console.log("═══════════════════════════════════════════════════════════");
  
  if (fail === 0) {
    console.log(`\n🎉 All ${pass} tests passed. System is end-to-end healthy.`);
    console.log(`   Ready for Stage 2 (Streak Rewards).`);
  } else {
    console.log(`\n⚠️ ${fail} of ${pass+fail} tests failed.`);
    console.log(`   Fix the failures above, then re-run.`);
  }
}

main();