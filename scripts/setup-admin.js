"use strict";

const readline = require("node:readline");
const { initDatabase, writeAuditLog } = require("../lib/db");
const { hashPassword, isStrongPassword } = require("../lib/auth");

function ask(rl, prompt) {
  return new Promise((resolve) => rl.question(prompt, resolve));
}

async function main() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  try {
    console.log("=== Pengaturan Akun Admin Villa Ajidek ===");
    const username = ((await ask(rl, "Username admin [owner]: ")) || "owner").trim();
    if (!/^[a-zA-Z0-9._-]{3,32}$/.test(username)) {
      console.error("Username harus 3–32 karakter (huruf, angka, titik, _, -).");
      process.exitCode = 1;
      return;
    }

    const password = (await ask(rl, "Password baru (min. 10 karakter): ")).trim();
    if (!isStrongPassword(password)) {
      console.error("Password minimal 10 karakter!");
      process.exitCode = 1;
      return;
    }

    const db = initDatabase();
    const pwHash = hashPassword(password);
    const existing = db.prepare("SELECT id FROM admin_users WHERE username = ?").get(username);

    if (existing) {
      db.prepare("UPDATE admin_users SET password_hash = ?, updated_at = datetime('now') WHERE id = ?").run(pwHash, existing.id);
      db.prepare("DELETE FROM sessions WHERE admin_id = ?").run(existing.id);
      writeAuditLog(db, "admin_password_reset_cli", username, "local", "Reset via setup-admin CLI");
      console.log(`Password untuk akun "${username}" berhasil diperbarui dan semua sesi lama dicabut.`);
    } else {
      db.prepare("INSERT INTO admin_users (username, password_hash) VALUES (?, ?)").run(username, pwHash);
      writeAuditLog(db, "admin_created_cli", username, "local", "Created via setup-admin CLI");
      console.log(`Akun admin "${username}" berhasil dibuat.`);
    }

    db.close();
  } finally {
    rl.close();
  }
}

main();
