import { supabase } from "./supabase";

async function testConnection() {
  console.log("⚡ Testing connection to Supabase...");
  console.log("URL:", process.env.SUPABASE_URL);

  try {
    const startTime = Date.now();
    // Query auth health / system or public tables
    const { data, error, status } = await supabase
      .from("profiles")
      .select("count", { count: "exact", head: true });

    const duration = Date.now() - startTime;

    if (error && status !== 404 && !error.message.includes("relation")) {
      console.error("❌ Supabase Connection Failed:", error.message);
      process.exit(1);
    }

    console.log("✅ Successfully connected to Supabase!");
    console.log(`⏱️ Response time: ${duration}ms`);
    console.log(`📊 HTTP Status Code: ${status}`);
    console.log("------------------------------------------");
    console.log("Supabase instance is reachable and ready.");
  } catch (err: any) {
    console.error("❌ Unexpected Error testing Supabase:", err.message || err);
    process.exit(1);
  }
}

testConnection();
