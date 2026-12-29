"use strict";

const path = require("node:path");
const { config } = require("./config");

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const CONTROL_CHAR_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

function buildSecurityHeaders() {
  const csp = [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "script-src 'self'",
    "style-src 'self' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' https://images.unsplash.com data:",
    "frame-src https://www.openstreetmap.org",
    "connect-src 'self'",
    "form-action 'self' https://wa.me",
  ].join("; ");

  const headers = {
    "Content-Security-Policy": csp,
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "geolocation=(), microphone=(), camera=(), payment=(), usb=()",
    "Cross-Origin-Opener-Policy": "same-origin",
    "Cross-Origin-Resource-Policy": "same-origin",
  };

  if (config.isProduction || config.forceSecureCookie) {
    headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains";
  }

  return headers;
}

function getClientIp(req) {
  if (config.trustProxy) {
    const fwd = req.headers["x-forwarded-for"];
    if (typeof fwd === "string" && fwd.trim()) {
      return fwd.split(",")[0].trim().slice(0, 64);
    }
  }
  return String(req.socket.remoteAddress || "unknown").slice(0, 64);
}

class RateLimiter {
  constructor() {
    this.buckets = new Map();
    this.cleanupInterval = setInterval(() => this.cleanup(), 5 * 60 * 1000);
    if (this.cleanupInterval.unref) this.cleanupInterval.unref();
  }

  check(key, maxRequests, windowMs) {
    const now = Date.now();
    const entry = this.buckets.get(key);
    if (!entry || entry.resetAt <= now) {
      this.buckets.set(key, { count: 1, resetAt: now + windowMs });
      return { allowed: true, retryAfterSec: 0 };
    }
    entry.count += 1;
    if (entry.count > maxRequests) {
      const retryAfterSec = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
      return { allowed: false, retryAfterSec };
    }
    return { allowed: true, retryAfterSec: 0 };
  }

  reset(key) {
    this.buckets.delete(key);
  }

  cleanup() {
    const now = Date.now();
    for (const [k, v] of this.buckets.entries()) {
      if (v.resetAt <= now) this.buckets.delete(k);
    }
  }
}

function cleanText(value, maxLen) {
  if (typeof value !== "string") return "";
  return value.replace(CONTROL_CHAR_RE, "").trim().slice(0, maxLen);
}

function todayLocalISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function isValidCalendarDate(iso) {
  if (typeof iso !== "string" || !ISO_DATE_RE.test(iso)) return false;
  const [y, m, d] = iso.split("-").map((n) => Number.parseInt(n, 10));
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

function diffDaysISO(startISO, endISO) {
  const [sy, sm, sd] = startISO.split("-").map((n) => Number.parseInt(n, 10));
  const [ey, em, ed] = endISO.split("-").map((n) => Number.parseInt(n, 10));
  const s = Date.UTC(sy, sm - 1, sd);
  const e = Date.UTC(ey, em - 1, ed);
  return Math.round((e - s) / 86400000);
}

function validateStayInput(body, { allowPastDates = false } = {}) {
  const checkIn = cleanText(body.checkIn, 10);
  const checkOut = cleanText(body.checkOut, 10);
  if (!isValidCalendarDate(checkIn) || !isValidCalendarDate(checkOut)) {
    return { error: "Format tanggal tidak valid (gunakan YYYY-MM-DD)." };
  }

  if (!allowPastDates && checkIn < todayLocalISO()) {
    return { error: "Tanggal check-in tidak boleh di masa lalu." };
  }

  const nights = diffDaysISO(checkIn, checkOut);
  if (nights < 1) {
    return { error: "Tanggal check-out harus setelah check-in." };
  }
  if (nights > config.villa.maxNights) {
    return { error: `Durasi menginap maksimal ${config.villa.maxNights} malam.` };
  }

  const rawGuests = body.guests === undefined ? 2 : Number(body.guests);
  if (!Number.isInteger(rawGuests) || rawGuests < 1 || rawGuests > config.villa.maxGuests) {
    return { error: `Jumlah tamu harus antara 1 hingga ${config.villa.maxGuests}.` };
  }

  const rawAddons = Array.isArray(body.addons) ? body.addons : [];
  const validAddonKeys = [...new Set(rawAddons.filter((k) => typeof k === "string" && Object.hasOwn(config.villa.addonsIDR, k)))];

  const lang = body.lang === "en" ? "en" : "id";
  const currency = body.currency === "USD" ? "USD" : "IDR";

  return {
    checkIn,
    checkOut,
    nights,
    guests: rawGuests,
    addons: validAddonKeys,
    lang,
    currency,
  };
}

function calculateQuote({ nights, addons, lang }) {
  const v = config.villa;
  const subtotalIDR = nights * v.baseRateIDR;

  let discountRate = 0;
  let discountLabel = "";
  if (nights >= v.discounts.monthly.minNights) {
    discountRate = v.discounts.monthly.rate;
    discountLabel = lang === "en" ? "Monthly Discount (20%)" : "Diskon Bulanan (20%)";
  } else if (nights >= v.discounts.weekly.minNights) {
    discountRate = v.discounts.weekly.rate;
    discountLabel = lang === "en" ? "Weekly Discount (10%)" : "Diskon Mingguan (10%)";
  }

  const discountIDR = Math.round(subtotalIDR * discountRate);
  const cleaningIDR = v.cleaningFeeIDR;

  let addonsIDR = 0;
  const addonItems = [];
  for (const key of addons) {
    const def = v.addonsIDR[key];
    if (!def) continue;
    const cost = def.perNight ? def.price * nights : def.price;
    addonsIDR += cost;
    addonItems.push({
      key,
      label: lang === "en" ? def.labelEn : def.labelId,
      costIDR: cost,
    });
  }

  const totalIDR = subtotalIDR - discountIDR + cleaningIDR + addonsIDR;

  return {
    baseRateIDR: v.baseRateIDR,
    nights,
    subtotalIDR,
    discountRate,
    discountLabel,
    discountIDR,
    cleaningIDR,
    addonsIDR,
    addonItems,
    totalIDR,
    totalUSD: Math.round(totalIDR / v.usdExchangeRate),
  };
}

function resolveSafePublicFile(rootDir, rawUrlPath) {
  let decoded;
  try {
    decoded = decodeURIComponent(rawUrlPath);
  } catch {
    return null;
  }

  if (decoded.includes("\0") || decoded.includes("\\")) return null;

  const publicDir = path.resolve(rootDir, "public");

  const exactAllowlist = new Map([
    ["/", "index.html"],
    ["/index.html", "index.html"],
    ["/styles.css", "styles.css"],
    ["/villa.js", "villa.js"],
    ["/admin", "admin.html"],
    ["/admin/", "admin.html"],
    ["/admin.html", "admin.html"],
    ["/admin.css", "admin.css"],
    ["/admin.js", "admin.js"],
  ]);

  if (exactAllowlist.has(decoded)) {
    const rel = exactAllowlist.get(decoded);
    return {
      filePath: path.join(publicDir, rel),
      isAdmin: rel.startsWith("admin"),
    };
  }

  if (decoded.startsWith("/gambar/")) {
    const safeExt = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif", ".svg"]);
    const gambarDir = path.resolve(publicDir, "gambar");
    const candidate = path.resolve(publicDir, decoded.slice(1));
    if (!candidate.startsWith(gambarDir + path.sep)) return null;
    const base = path.basename(candidate);
    if (base.startsWith(".")) return null;
    if (!safeExt.has(path.extname(base).toLowerCase())) return null;
    return { filePath: candidate, isAdmin: false };
  }

  return null;
}

function isOriginAllowed(req) {
  const origin = req.headers.origin;
  if (!origin) return true; // Non-browser/same-origin GET requests often omit Origin
  if (config.allowedOrigins.has(origin)) return true;
  const host = req.headers.host;
  if (host) {
    if (origin === `http://${host}` || origin === `https://${host}`) return true;
  }
  return false;
}

function formatMoneyForMessage(amountIDR, currency) {
  if (currency === "USD") {
    return `$${Math.round(amountIDR / config.villa.usdExchangeRate).toLocaleString("en-US")}`;
  }
  return `Rp ${Math.round(amountIDR).toLocaleString("id-ID")}`;
}

function buildBookingMessage({ bookingCode, checkIn, checkOut, nights, guests, addonItems, totalIDR, lang, currency }) {
  const addonsLine = addonItems.length
    ? addonItems.map((a) => a.label).join(", ")
    : lang === "en" ? "None" : "Tidak ada";

  if (lang === "en") {
    return [
      `Hello ${config.villa.name} Lovina!`,
      `Ref Code: ${bookingCode}`,
      `I would like to inquire about booking with these details:`,
      `• Check-in: ${checkIn}`,
      `• Check-out: ${checkOut} (${nights} ${nights === 1 ? "night" : "nights"})`,
      `• Guests: ${guests}`,
      `• Add-ons: ${addonsLine}`,
      `• Verified Estimate: ${formatMoneyForMessage(totalIDR, currency)}`,
      ``,
      `Are these dates available? Thank you.`,
    ].join("\n");
  }

  return [
    `Halo ${config.villa.name} Lovina!`,
    `Kode Referensi: ${bookingCode}`,
    `Saya tertarik menyewa villa dengan rincian berikut:`,
    `• Check-in: ${checkIn}`,
    `• Check-out: ${checkOut} (${nights} malam)`,
    `• Jumlah Tamu: ${guests} orang`,
    `• Tambahan: ${addonsLine}`,
    `• Estimasi Terverifikasi: ${formatMoneyForMessage(totalIDR, currency)}`,
    ``,
    `Apakah tanggal tersebut masih tersedia? Terima kasih.`,
  ].join("\n");
}

module.exports = {
  buildSecurityHeaders,
  getClientIp,
  RateLimiter,
  cleanText,
  todayLocalISO,
  isValidCalendarDate,
  diffDaysISO,
  validateStayInput,
  calculateQuote,
  resolveSafePublicFile,
  isOriginAllowed,
  buildBookingMessage,
};
