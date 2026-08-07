import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { User } from "../models/User";

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI required");

  await mongoose.connect(uri);
  const email = (process.env.ADMIN_EMAIL || "admin@jtech.local").toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "JTechAdmin2026!";
  const passwordHash = await bcrypt.hash(password, 10);

  await User.findOneAndUpdate(
    { email },
    { email, passwordHash, role: "admin" },
    { upsert: true },
  );

  console.log(`Admin user ready: ${email}`);
  await mongoose.disconnect();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
