import { getDb, upsertUser, getUserByOpenId } from "./server/db";
import { users } from "./drizzle/schema";
import { eq } from "drizzle-orm";

async function verifyAuthFlow() {
  console.log("--- Starting Auth Flow Verification ---");
  
  const testOpenId = "verify-test-" + Date.now();
  
  try {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    // 1. Simulate First Login (OAuth callback)
    console.log("Step 1: Simulating first login (OAuth)...");
    await upsertUser({
      openId: testOpenId,
      name: "Verification Tester",
      email: "tester@example.com",
      loginMethod: "manus",
    });
    
    let user = await getUserByOpenId(testOpenId);
    if (!user) throw new Error("User not found after upsert");
    console.log("Initial Role:", user.role);
    if (user.role !== "user") throw new Error("Initial role should be 'user'");

    // 2. Simulate Role Selection (Signup mutation)
    console.log("Step 2: Simulating role selection (Customer)...");
    await db.update(users).set({ role: "customer" }).where(eq(users.id, user.id));
    
    // 3. Verify Persistence
    console.log("Step 3: Verifying persistence...");
    user = await getUserByOpenId(testOpenId);
    if (!user) throw new Error("User not found after update");
    console.log("Final Role:", user.role);
    
    if (user.role === "customer") {
      console.log("✅ SUCCESS: Auth flow and role persistence verified.");
    } else {
      console.log("❌ FAILURE: Role not persisted correctly.");
    }
    
    // Cleanup
    await db.delete(users).where(eq(users.id, user.id));
    
  } catch (error) {
    console.error("❌ ERROR during verification:", error);
    process.exit(1);
  }
}

verifyAuthFlow();
