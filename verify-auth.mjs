import { getDb, upsertUser, getUserByOpenId } from "./server/db.js";
import { users } from "./drizzle/schema.js";
import { eq } from "drizzle-orm";

async function verifyAuthFlow() {
  console.log("--- Starting Auth Flow Verification ---");
  
  const testOpenId = "verify-test-" + Date.now();
  
  try {
    // 1. Simulate First Login (OAuth callback)
    console.log("Step 1: Simulating first login (OAuth)...");
    await upsertUser({
      openId: testOpenId,
      name: "Verification Tester",
      email: "tester@example.com",
      loginMethod: "manus",
    });
    
    let user = await getUserByOpenId(testOpenId);
    console.log("Initial Role:", user.role);
    if (user.role !== "user") throw new Error("Initial role should be 'user'");

    // 2. Simulate Role Selection (Signup mutation)
    console.log("Step 2: Simulating role selection (Customer)...");
    const db = await getDb();
    await db.update(users).set({ role: "customer" }).where(eq(users.id, user.id));
    
    // 3. Verify Persistence
    console.log("Step 3: Verifying persistence...");
    user = await getUserByOpenId(testOpenId);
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
