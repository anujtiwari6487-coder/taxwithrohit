import { drizzle } from "drizzle-orm/mysql2";
import dotenv from "dotenv";
dotenv.config();

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is missing");
  process.exit(1);
}

try {
  console.log("Connecting to:", url.split("@")[1] || "hidden");
  const db = drizzle(url);
  const result = await db.execute("SELECT 1 as connected");
  console.log("DB_STATUS: CONNECTED", result[0]);
  process.exit(0);
} catch (e) {
  console.error("DB_STATUS: FAILED", e.message);
  process.exit(1);
}
