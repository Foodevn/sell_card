import { randomBytes, randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";

import { isValidEmail } from "@shared/lib/validation";

import { execute, pool, selectOne } from "../src/db/pool";

// npm run admin:create -- ten@example.com
// Email đã có tài khoản: nâng lên quản trị. Chưa có: tạo mới với mật khẩu ngẫu nhiên, in ra một lần.

const email = process.argv[2]?.trim().toLowerCase() ?? "";

try {
  if (!isValidEmail(email)) throw new Error("Dùng: npm run admin:create -- ten@example.com");

  const user = await selectOne<{ id: string }>("SELECT id FROM users WHERE email = ?", [email]);
  if (user) {
    await execute("UPDATE users SET role = 'admin' WHERE id = ?", [user.id]);
    console.info(`${email} giờ là quản trị.`);
  } else {
    const password = randomBytes(12).toString("base64url");
    await execute(
      "INSERT INTO users (id, email, email_verified_at, password_hash, full_name, role) VALUES (?, ?, UTC_TIMESTAMP(3), ?, 'Quản trị', 'admin')",
      [randomUUID(), email, await bcrypt.hash(password, 12)],
    );
    console.info(`Đã tạo tài khoản quản trị.\n  Email:    ${email}\n  Mật khẩu: ${password}\nĐổi mật khẩu ở trang "Quên mật khẩu".`);
  }
} catch (error) {
  console.error((error as Error).message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
