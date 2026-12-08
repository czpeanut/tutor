// 用法：npm run create-admin -- <email> <password> [name]
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

// tsx 不會自動讀 .env；已設定的環境變數優先
try {
  process.loadEnvFile();
} catch {
  // 沒有 .env 時改用環境變數
}

async function main() {
  const [email, password, name = "管理員"] = process.argv.slice(2);
  if (!email || !password || password.length < 8) {
    console.error("用法：npm run create-admin -- <email> <password（至少 8 字元）> [name]");
    process.exit(1);
  }

  const db = new PrismaClient();
  const passwordHash = await bcrypt.hash(password, 10);
  const normalized = email.trim().toLowerCase();
  await db.user.upsert({
    where: { email: normalized },
    create: { email: normalized, passwordHash, name, role: "ADMIN" },
    update: { passwordHash, role: "ADMIN" },
  });
  await db.$disconnect();
  console.log(`管理員帳號 ${normalized} 已建立`);
}

main();
