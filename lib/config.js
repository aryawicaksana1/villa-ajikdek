"use strict";

const fs = require("node:fs");
const path = require("node:path");

const ROOT_DIR = path.resolve(__dirname, "..");

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const content = fs.readFileSync(filePath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIdx = line.indexOf("=");
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    let value = line.slice(eqIdx + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

loadEnvFile(path.join(ROOT_DIR, ".env"));

function toPositiveInt(value, fallback) {
  const n = Number.parseInt(String(value ?? ""), 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

const isVercel = Boolean(process.env.VERCEL);
const isProduction = process.env.NODE_ENV === "production" || isVercel;
const port = toPositiveInt(process.env.PORT, 3000);
const host = (process.env.HOST || "127.0.0.1").trim();

const allowedOrigins = new Set(
  (process.env.ALLOWED_ORIGINS || `http://127.0.0.1:${port},http://localhost:${port}`)
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
);

// Automatically allow Vercel deployment & production hostnames
for (const envHost of [
  process.env.VERCEL_URL,
  process.env.VERCEL_BRANCH_URL,
  process.env.VERCEL_PROJECT_PRODUCTION_URL,
]) {
  if (envHost && typeof envHost === "string") {
    const clean = envHost.trim().replace(/^https?:\/\//, "").replace(/\/+$/, "");
    if (clean) allowedOrigins.add(`https://${clean}`);
  }
}

const databaseUrl = (process.env.DATABASE_URL || process.env.POSTGRES_URL || "").trim();

const dbPath = process.env.DB_PATH
  ? path.resolve(process.env.DB_PATH)
  : isVercel
    ? path.join("/tmp", "villa.db")
    : path.join(ROOT_DIR, "data", "villa.db");

const storageMode = databaseUrl
  ? "neon-postgres"
  : isVercel && !process.env.DB_PATH
    ? "vercel-tmp-ephemeral"
    : "local-sqlite";

const config = Object.freeze({
  rootDir: ROOT_DIR,
  publicDir: path.join(ROOT_DIR, "public"),
  databaseUrl,
  dbPath,
  storageMode,
  isVercel,
  isProduction,
  host,
  port,
  trustProxy: process.env.TRUST_PROXY === "true" || isVercel,
  forceSecureCookie: process.env.FORCE_SECURE_COOKIE === "true" || isProduction,
  allowedOrigins,
  adminBootstrap: Object.freeze({
    username: (process.env.ADMIN_USERNAME || "owner").trim(),
    password: process.env.ADMIN_PASSWORD || "",
  }),
  sessionTtlMs: 12 * 60 * 60 * 1000, // 12 jam
  maxBodyBytes: 16 * 1024,           // 16 KB batas payload JSON
  villa: Object.freeze({
    name: (process.env.VILLA_NAME || "Villa Ajidek").trim().slice(0, 80),
    location: (process.env.VILLA_LOCATION || "Lovina, Buleleng, Bali").trim().slice(0, 120),
    whatsappNumber: (process.env.WHATSAPP_NUMBER || "6281234567890").replace(/\D/g, "").slice(0, 16),
    email: (process.env.CONTACT_EMAIL || "hello@villaajidek.com").trim().slice(0, 120),
    baseRateIDR: toPositiveInt(process.env.BASE_RATE_IDR, 850000),
    cleaningFeeIDR: toPositiveInt(process.env.CLEANING_FEE_IDR, 150000),
    usdExchangeRate: toPositiveInt(process.env.USD_EXCHANGE_RATE, 15800),
    maxGuests: Math.min(Math.max(toPositiveInt(process.env.MAX_GUESTS, 6), 1), 16),
    maxNights: 180,
    discounts: Object.freeze({
      weekly: Object.freeze({ minNights: 7, rate: 0.10 }),
      monthly: Object.freeze({ minNights: 30, rate: 0.20 }),
    }),
    addonsIDR: Object.freeze({
      dolphin: Object.freeze({
        labelId: "Sunrise Dolphin Tour (perahu)",
        labelEn: "Sunrise Dolphin Tour (boat)",
        price: 350000,
        perNight: false,
      }),
      airport: Object.freeze({
        labelId: "Antar-Jemput Bandara DPS (1 arah)",
        labelEn: "Airport Transfer DPS (1 way)",
        price: 650000,
        perNight: false,
      }),
      scooter: Object.freeze({
        labelId: "Sewa Motor",
        labelEn: "Scooter Rental",
        price: 85000,
        perNight: true,
      }),
    }),
  }),
});

module.exports = { config };
