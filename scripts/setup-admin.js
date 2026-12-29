"use strict";

const readline = require("node:readline");
const { createStore } = require("../lib/store");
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

    const store = createStore();
    await store.ensureSchema();
    const pwHash = hashPassword(password);
    const existing = await store.getAdminByUsername(username);

    if (existing) {
      await store.updateAdminPassword(existing.id, pwHash);
      await store.deleteOtherSessions(existing.id, "");
      await store.writeAuditLog("admin_password_reset_cli", username, "local", "Reset via setup-admin CLI");
      console.log(`Password untuk akun "${username}" berhasil diperbarui di (${store.mode}) dan semua sesi lama dicabut.`);
    } else {
      await store.createAdminUser(username, pwHash);
      await store.writeAuditLog("admin_created_cli", username, "local", "Created via setup-admin CLI");
      console.log(`Akun admin "${username}" berhasil dibuat di (${store.mode}).`);
    }

    store.close();
  } finally {
    rl.close();
  }
}

main().catch((err) => {
  console.error("Gagal mengatur akun admin:", err);
  process.exit(1);
});
