"use strict";

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const { config } = require("./lib/config");
const { createStore } = require("./lib/store");
const {
  SESSION_COOKIE_NAME,
  hashPassword,
  verifyPassword,
  safeEqualStrings,
  generateSessionToken,
  generateCsrfToken,
  hashSessionToken,
  generateBookingCode,
  parseCookies,
  buildSessionCookie,
  buildClearSessionCookie,
  isStrongPassword,
} = require("./lib/auth");
const {
  buildSecurityHeaders,
  getClientIp,
  cleanText,
  todayLocalISO,
  isValidCalendarDate,
  validateStayInput,
  calculateQuote,
  resolveSafePublicFile,
  isOriginAllowed,
  buildBookingMessage,
} = require("./lib/security");

const MIME_TYPES = Object.freeze({
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
});

// Lazily generated dummy scrypt hash for constant-time timing mitigation when username is unknown
let _dummyPasswordHash = null;
function getDummyPasswordHash() {
  if (!_dummyPasswordHash) {
    _dummyPasswordHash = hashPassword(crypto.randomBytes(24).toString("hex"));
  }
  return _dummyPasswordHash;
}

const store = createStore();
const baseSecurityHeaders = buildSecurityHeaders();
let readyPromise = null;

async function ensureReady() {
  if (!readyPromise) {
    readyPromise = (async () => {
      await store.ensureSchema();
      await store.purgeExpiredSessions();

      const count = await store.countAdminUsers();
      if (count > 0) return;

      const envUsername = config.adminBootstrap.username || "owner";
      const envPassword = config.adminBootstrap.password;
      const usingEnv = typeof envPassword === "string" && isStrongPassword(envPassword);
      const initialPassword = usingEnv ? envPassword : crypto.randomBytes(12).toString("base64url");
      const pwHash = hashPassword(initialPassword);

      await store.createAdminUser(envUsername, pwHash);
      await store.writeAuditLog(
        "admin_bootstrap",
        "system",
        config.isVercel ? "vercel" : "local",
        usingEnv ? "Created owner account from env" : "Created initial owner account"
      );

      if (!usingEnv) {
        console.log("\n============================================================");
        console.log("  AKUN ADMIN PERTAMA DIBUAT OTOMATIS (CATAT SEKARANG!)");
        console.log("  URL Panel : http://" + config.host + ":" + config.port + "/admin");
        console.log("  Username  : " + envUsername);
        console.log("  Password  : " + initialPassword);
        console.log("  Ganti password lewat panel admin atau: npm run setup-admin");
        console.log("============================================================\n");
      }
    })().catch((err) => {
      readyPromise = null;
      throw err;
    });
  }
  return readyPromise;
}

const sessionCleanupTimer = config.isVercel
  ? null
  : setInterval(() => {
      store.purgeExpiredSessions().catch(() => { /* ignore background cleanup errors */ });
    }, 30 * 60 * 1000);
if (sessionCleanupTimer && sessionCleanupTimer.unref) sessionCleanupTimer.unref();

function sendJson(res, statusCode, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    ...baseSecurityHeaders,
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Content-Length": Buffer.byteLength(body),
    ...extraHeaders,
  });
  res.end(body);
}

function sendError(res, statusCode, message, extraHeaders = {}) {
  sendJson(res, statusCode, { ok: false, error: message }, extraHeaders);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const contentType = String(req.headers["content-type"] || "").toLowerCase();
    if (!contentType.includes("application/json")) {
      const err = new Error("Content-Type harus application/json.");
      err.statusCode = 415;
      reject(err);
      return;
    }

    const declaredLength = Number.parseInt(String(req.headers["content-length"] || "0"), 10);
    if (Number.isFinite(declaredLength) && declaredLength > config.maxBodyBytes) {
      const err = new Error("Ukuran data terlalu besar.");
      err.statusCode = 413;
      err.closeConnection = true;
      reject(err);
      return;
    }

    // Handle pre-parsed req.body on Vercel serverless runtime (prevents stream hang / 504!)
    if (req.body !== undefined && req.body !== null) {
      try {
        let parsed = req.body;
        if (Buffer.isBuffer(parsed)) {
          if (parsed.length > config.maxBodyBytes) {
            const err = new Error("Ukuran data terlalu besar.");
            err.statusCode = 413;
            reject(err);
            return;
          }
          parsed = JSON.parse(parsed.toString("utf8") || "{}");
        } else if (typeof parsed === "string") {
          if (Buffer.byteLength(parsed) > config.maxBodyBytes) {
            const err = new Error("Ukuran data terlalu besar.");
            err.statusCode = 413;
            reject(err);
            return;
          }
          parsed = JSON.parse(parsed || "{}");
        }
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
          const err = new Error("Format JSON tidak valid.");
          err.statusCode = 400;
          reject(err);
          return;
        }
        resolve(parsed);
        return;
      } catch {
        const err = new Error("JSON tidak dapat dibaca.");
        err.statusCode = 400;
        reject(err);
        return;
      }
    }

    let size = 0;
    let rejected = false;
    const chunks = [];

    req.on("data", (chunk) => {
      if (rejected) return;
      size += chunk.length;
      if (size > config.maxBodyBytes) {
        rejected = true;
        chunks.length = 0;
        const err = new Error("Ukuran data terlalu besar.");
        err.statusCode = 413;
        err.closeConnection = true;
        reject(err);
        return;
      }
      chunks.push(chunk);
    });

    req.on("end", () => {
      if (rejected) return;
      try {
        const text = Buffer.concat(chunks).toString("utf8");
        if (!text.trim()) {
          resolve({});
          return;
        }
        const parsed = JSON.parse(text);
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
          const err = new Error("Format JSON tidak valid.");
          err.statusCode = 400;
          reject(err);
          return;
        }
        resolve(parsed);
      } catch {
        const err = new Error("JSON tidak dapat dibaca.");
        err.statusCode = 400;
        reject(err);
      }
    });

    req.on("error", () => {
      if (rejected) return;
      const err = new Error("Gagal membaca permintaan.");
      err.statusCode = 400;
      reject(err);
    });
  });
}

async function getAuthenticatedSession(req) {
  const cookies = parseCookies(req.headers.cookie);
  const rawToken = cookies[SESSION_COOKIE_NAME];
  if (!rawToken || rawToken.length < 20) return null;

  const tokenHash = hashSessionToken(rawToken);
  const session = await store.getSessionByTokenHash(tokenHash);
  if (!session) return null;

  if (session.expires_at <= Date.now()) {
    await store.deleteSession(tokenHash);
    return null;
  }
  return session;
}

async function requireAdmin(req, res, { requireCsrf = false } = {}) {
  const session = await getAuthenticatedSession(req);
  if (!session) {
    sendError(res, 401, "Sesi tidak valid atau sudah berakhir. Silakan masuk kembali.");
    return null;
  }

  if (requireCsrf) {
    const headerToken = String(req.headers["x-csrf-token"] || "");
    if (!headerToken || !safeEqualStrings(headerToken, session.csrf_token)) {
      sendError(res, 403, "Verifikasi CSRF gagal.");
      return null;
    }
  }

  return session;
}

function parsePositiveId(raw) {
  if (!/^\d+$/.test(raw)) return null;
  const id = Number.parseInt(raw, 10);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

async function handleApi(req, res, urlObj) {
  const pathname = urlObj.pathname;
  const method = req.method || "GET";
  const ip = getClientIp(req);

  if (method === "GET" && pathname === "/api/health") {
    sendJson(res, 200, {
      ok: true,
      status: store.mode === "unconfigured" ? "needs-database" : "healthy",
      storageMode: store.mode,
    });
    return;
  }

  await ensureReady();

  // Origin check for state-changing requests
  if (["POST", "PATCH", "PUT", "DELETE"].includes(method) && !isOriginAllowed(req)) {
    await store.writeAuditLog("origin_blocked", "anonymous", ip, `${method} ${pathname}`);
    sendError(res, 403, "Origin tidak diizinkan.");
    return;
  }

  // General API rate limit (persistent in Neon Postgres when connected!)
  const generalLimit = await store.checkRateLimit(`api:${ip}`, 90, 60 * 1000);
  if (!generalLimit.allowed) {
    await store.writeAuditLog("rate_limited", "anonymous", ip, `api ${pathname}`);
    sendError(res, 429, "Terlalu banyak permintaan. Coba lagi sebentar.", {
      "Retry-After": String(generalLimit.retryAfterSec),
    });
    return;
  }

  // ---------- PUBLIC ENDPOINTS ----------
  if (method === "GET" && pathname === "/api/config") {
    sendJson(res, 200, { ok: true, villa: config.villa });
    return;
  }

  if (method === "GET" && pathname === "/api/availability") {
    const unavailable = await store.getPublicUnavailable(todayLocalISO());
    sendJson(res, 200, { ok: true, unavailable });
    return;
  }

  if (method === "POST" && pathname === "/api/quote") {
    const body = await readJsonBody(req);
    const stay = validateStayInput(body);
    if (stay.error) {
      sendError(res, 400, stay.error);
      return;
    }
    const quote = calculateQuote(stay);
    const conflict = await store.hasDateConflict(stay.checkIn, stay.checkOut);
    sendJson(res, 200, { ok: true, quote, available: !conflict.conflict });
    return;
  }

  if (method === "POST" && pathname === "/api/bookings") {
    const limit = await store.checkRateLimit(`booking:${ip}`, 8, 15 * 60 * 1000);
    if (!limit.allowed) {
      await store.writeAuditLog("rate_limited", "anonymous", ip, "booking submit");
      sendError(res, 429, "Terlalu banyak permintaan booking. Silakan tunggu beberapa menit.", {
        "Retry-After": String(limit.retryAfterSec),
      });
      return;
    }

    const body = await readJsonBody(req);

    if (cleanText(body.website, 100).length > 0) {
      await store.writeAuditLog("honeypot_blocked", "bot", ip, "booking honeypot");
      sendJson(res, 200, { ok: true, filtered: true });
      return;
    }

    const stay = validateStayInput(body);
    if (stay.error) {
      sendError(res, 400, stay.error);
      return;
    }

    const guestName = cleanText(body.guestName, 80);
    const guestContact = cleanText(body.guestContact, 120);
    const notes = cleanText(body.notes, 500);
    const quote = calculateQuote(stay);

    let bookingCode = generateBookingCode();
    for (let i = 0; i < 5; i += 1) {
      const exists = await store.bookingCodeExists(bookingCode);
      if (!exists) break;
      bookingCode = generateBookingCode();
    }

    const created = await store.createBookingAtomic({
      bookingCode,
      guestName,
      guestContact,
      checkIn: stay.checkIn,
      checkOut: stay.checkOut,
      nights: stay.nights,
      guests: stay.guests,
      addons: stay.addons,
      currency: stay.currency,
      lang: stay.lang,
      subtotalIDR: quote.subtotalIDR,
      discountIDR: quote.discountIDR,
      cleaningIDR: quote.cleaningIDR,
      addonsIDR: quote.addonsIDR,
      totalIDR: quote.totalIDR,
      notes,
      clientIp: ip,
    });

    if (created.conflict) {
      sendError(
        res,
        409,
        stay.lang === "en"
          ? "Selected dates are already booked or unavailable. Please choose other dates."
          : "Tanggal yang dipilih sudah terisi atau ditutup. Silakan pilih tanggal lain."
      );
      return;
    }

    await store.writeAuditLog("booking_created", "guest", ip, `${bookingCode} ${stay.checkIn}..${stay.checkOut}`);

    const message = buildBookingMessage({
      bookingCode,
      checkIn: stay.checkIn,
      checkOut: stay.checkOut,
      nights: stay.nights,
      guests: stay.guests,
      addonItems: quote.addonItems,
      totalIDR: quote.totalIDR,
      lang: stay.lang,
      currency: stay.currency,
    });

    sendJson(res, 201, {
      ok: true,
      id: created.id,
      bookingCode,
      quote,
      message,
      whatsappUrl: `https://wa.me/${config.villa.whatsappNumber}?text=${encodeURIComponent(message)}`,
    });
    return;
  }

  if (method === "POST" && pathname === "/api/inquiries") {
    const limit = await store.checkRateLimit(`inquiry:${ip}`, 8, 15 * 60 * 1000);
    if (!limit.allowed) {
      await store.writeAuditLog("rate_limited", "anonymous", ip, "inquiry submit");
      sendError(res, 429, "Terlalu banyak pesan terkirim. Silakan tunggu beberapa menit.", {
        "Retry-After": String(limit.retryAfterSec),
      });
      return;
    }

    const body = await readJsonBody(req);

    if (cleanText(body.website, 100).length > 0) {
      await store.writeAuditLog("honeypot_blocked", "bot", ip, "inquiry honeypot");
      sendJson(res, 200, { ok: true, filtered: true });
      return;
    }

    const name = cleanText(body.name, 80);
    const contact = cleanText(body.contact, 120);
    const message = cleanText(body.message, 1000);
    const lang = body.lang === "en" ? "en" : "id";

    if (name.length < 2) {
      sendError(res, 400, lang === "en" ? "Please enter your full name." : "Mohon isi nama lengkap minimal 2 karakter.");
      return;
    }
    if (contact.length < 5) {
      sendError(res, 400, lang === "en" ? "Please enter a valid email or WhatsApp number." : "Mohon isi email atau nomor WhatsApp yang valid.");
      return;
    }
    if (message.length < 5) {
      sendError(res, 400, lang === "en" ? "Please write a brief message." : "Mohon tulis pesan Anda.");
      return;
    }

    await store.createInquiry({ name, contact, message, lang, clientIp: ip });
    await store.writeAuditLog("inquiry_created", "guest", ip, `From ${name}`);

    const waText =
      lang === "en"
        ? `Hello ${config.villa.name}!\nName: ${name}\nContact: ${contact}\nMessage: ${message}`
        : `Halo ${config.villa.name}!\nNama: ${name}\nKontak: ${contact}\nPesan: ${message}`;

    sendJson(res, 201, {
      ok: true,
      whatsappUrl: `https://wa.me/${config.villa.whatsappNumber}?text=${encodeURIComponent(waText)}`,
    });
    return;
  }

  // ---------- ADMIN AUTH ENDPOINTS ----------
  if (method === "POST" && pathname === "/api/admin/login") {
    const limit = await store.checkRateLimit(`login:${ip}`, 5, 15 * 60 * 1000);
    if (!limit.allowed) {
      await store.writeAuditLog("login_rate_limited", "anonymous", ip, "Too many attempts");
      sendError(res, 429, "Terlalu banyak percobaan login gagal. Coba lagi dalam 15 menit.", {
        "Retry-After": String(limit.retryAfterSec),
      });
      return;
    }

    const body = await readJsonBody(req);
    const username = cleanText(body.username, 64);
    const password = typeof body.password === "string" ? body.password : "";

    if (!username || !password) {
      sendError(res, 400, "Username dan password wajib diisi.");
      return;
    }

    const user = await store.getAdminByUsername(username);
    const passwordValid = user
      ? verifyPassword(password, user.password_hash)
      : verifyPassword(password, getDummyPasswordHash()) && false;

    if (!passwordValid || !user) {
      await store.writeAuditLog("login_failed", username, ip, "Invalid credentials");
      sendError(res, 401, "Username atau password salah.");
      return;
    }

    await store.resetRateLimit(`login:${ip}`);

    const rawToken = generateSessionToken();
    const tokenHash = hashSessionToken(rawToken);
    const csrfToken = generateCsrfToken();
    const expiresAt = Date.now() + config.sessionTtlMs;

    await store.createSession(tokenHash, user.id, csrfToken, expiresAt);
    await store.writeAuditLog("login_success", user.username, ip, "Session started");

    sendJson(
      res,
      200,
      { ok: true, username: user.username, csrfToken },
      { "Set-Cookie": buildSessionCookie(rawToken, config.sessionTtlMs / 1000) }
    );
    return;
  }

  if (method === "POST" && pathname === "/api/admin/logout") {
    const session = await getAuthenticatedSession(req);
    if (session) {
      const headerToken = String(req.headers["x-csrf-token"] || "");
      if (!headerToken || !safeEqualStrings(headerToken, session.csrf_token)) {
        sendError(res, 403, "Verifikasi CSRF gagal.");
        return;
      }
      await store.deleteSession(session.token_hash);
      await store.writeAuditLog("logout", session.username, ip, "Session revoked");
    }
    sendJson(res, 200, { ok: true }, { "Set-Cookie": buildClearSessionCookie() });
    return;
  }

  if (method === "GET" && pathname === "/api/admin/me") {
    const session = await requireAdmin(req, res);
    if (!session) return;
    sendJson(res, 200, { ok: true, username: session.username, csrfToken: session.csrf_token });
    return;
  }

  // ---------- PROTECTED ADMIN DATA ENDPOINTS ----------
  if (method === "GET" && pathname === "/api/admin/dashboard") {
    const session = await requireAdmin(req, res);
    if (!session) return;

    await store.purgeExpiredSessions();
    const [bookings, inquiries, blockedDates, auditLogs] = await Promise.all([
      store.listBookings(),
      store.listInquiries(),
      store.listBlockedDates(),
      store.listAuditLogs(),
    ]);

    const stats = {
      pendingBookings: bookings.filter((b) => b.status === "pending").length,
      confirmedBookings: bookings.filter((b) => b.status === "confirmed").length,
      newInquiries: inquiries.filter((i) => i.status === "new").length,
      blockedRanges: blockedDates.length,
    };

    sendJson(res, 200, { ok: true, storageMode: store.mode, stats, bookings, inquiries, blockedDates, auditLogs });
    return;
  }

  const bookingMatch = pathname.match(/^\/api\/admin\/bookings\/(\d+)$/);
  if (bookingMatch) {
    const id = parsePositiveId(bookingMatch[1]);
    if (!id) {
      sendError(res, 400, "ID booking tidak valid.");
      return;
    }

    if (method === "PATCH") {
      const session = await requireAdmin(req, res, { requireCsrf: true });
      if (!session) return;
      const body = await readJsonBody(req);
      const nextStatus = cleanText(body.status, 20);
      if (!["pending", "confirmed", "cancelled"].includes(nextStatus)) {
        sendError(res, 400, "Status harus pending, confirmed, atau cancelled.");
        return;
      }

      const result = await store.updateBookingStatusAtomic(id, nextStatus);
      if (result.status === "not_found") {
        sendError(res, 404, "Booking tidak ditemukan.");
        return;
      }
      if (result.status === "conflict") {
        const c = result.conflict;
        sendError(res, 409, `Tidak bisa dikonfirmasi: bentrok dengan ${c.type} (${c.ref}).`);
        return;
      }

      await store.writeAuditLog(
        "booking_status_changed",
        session.username,
        ip,
        `${result.existing.booking_code}: ${result.existing.status} -> ${nextStatus}`
      );
      sendJson(res, 200, { ok: true, id, status: nextStatus });
      return;
    }

    if (method === "DELETE") {
      const session = await requireAdmin(req, res, { requireCsrf: true });
      if (!session) return;
      const deleted = await store.deleteBooking(id);
      if (!deleted) {
        sendError(res, 404, "Booking tidak ditemukan.");
        return;
      }
      await store.writeAuditLog("booking_deleted", session.username, ip, `id=${id}`);
      sendJson(res, 200, { ok: true });
      return;
    }
  }

  const inquiryMatch = pathname.match(/^\/api\/admin\/inquiries\/(\d+)$/);
  if (inquiryMatch) {
    const id = parsePositiveId(inquiryMatch[1]);
    if (!id) {
      sendError(res, 400, "ID pesan tidak valid.");
      return;
    }

    if (method === "PATCH") {
      const session = await requireAdmin(req, res, { requireCsrf: true });
      if (!session) return;
      const body = await readJsonBody(req);
      const nextStatus = cleanText(body.status, 20);
      if (!["new", "replied", "archived"].includes(nextStatus)) {
        sendError(res, 400, "Status pesan tidak valid.");
        return;
      }
      const updated = await store.updateInquiryStatus(id, nextStatus);
      if (!updated) {
        sendError(res, 404, "Pesan tidak ditemukan.");
        return;
      }
      await store.writeAuditLog("inquiry_status_changed", session.username, ip, `id=${id} -> ${nextStatus}`);
      sendJson(res, 200, { ok: true, id, status: nextStatus });
      return;
    }

    if (method === "DELETE") {
      const session = await requireAdmin(req, res, { requireCsrf: true });
      if (!session) return;
      const deleted = await store.deleteInquiry(id);
      if (!deleted) {
        sendError(res, 404, "Pesan tidak ditemukan.");
        return;
      }
      await store.writeAuditLog("inquiry_deleted", session.username, ip, `id=${id}`);
      sendJson(res, 200, { ok: true });
      return;
    }
  }

  if (method === "POST" && pathname === "/api/admin/blocked-dates") {
    const session = await requireAdmin(req, res, { requireCsrf: true });
    if (!session) return;
    const body = await readJsonBody(req);
    const startDate = cleanText(body.startDate, 10);
    const endDate = cleanText(body.endDate, 10);
    const reason = cleanText(body.reason, 120) || "Tutup / Pemeliharaan";

    if (!isValidCalendarDate(startDate) || !isValidCalendarDate(endDate) || endDate <= startDate) {
      sendError(res, 400, "Rentang tanggal blokir tidak valid.");
      return;
    }

    const id = await store.createBlockedDate(startDate, endDate, reason);
    await store.writeAuditLog("date_blocked", session.username, ip, `${startDate}..${endDate}`);
    sendJson(res, 201, { ok: true, id });
    return;
  }

  const blockedMatch = pathname.match(/^\/api\/admin\/blocked-dates\/(\d+)$/);
  if (blockedMatch && method === "DELETE") {
    const session = await requireAdmin(req, res, { requireCsrf: true });
    if (!session) return;
    const id = parsePositiveId(blockedMatch[1]);
    if (!id) {
      sendError(res, 400, "ID tidak valid.");
      return;
    }
    const deleted = await store.deleteBlockedDate(id);
    if (!deleted) {
      sendError(res, 404, "Rentang blokir tidak ditemukan.");
      return;
    }
    await store.writeAuditLog("date_unblocked", session.username, ip, `id=${id}`);
    sendJson(res, 200, { ok: true });
    return;
  }

  if (method === "POST" && pathname === "/api/admin/change-password") {
    const session = await requireAdmin(req, res, { requireCsrf: true });
    if (!session) return;
    const body = await readJsonBody(req);
    const currentPassword = typeof body.currentPassword === "string" ? body.currentPassword : "";
    const newPassword = typeof body.newPassword === "string" ? body.newPassword : "";

    if (!isStrongPassword(newPassword)) {
      sendError(res, 400, "Password baru minimal 10 karakter.");
      return;
    }

    const user = await store.getAdminById(session.admin_id);
    if (!user || !verifyPassword(currentPassword, user.password_hash)) {
      await store.writeAuditLog("password_change_failed", session.username, ip, "Wrong current password");
      sendError(res, 401, "Password saat ini salah.");
      return;
    }

    const newHash = hashPassword(newPassword);
    await store.updateAdminPassword(user.id, newHash);
    await store.deleteOtherSessions(user.id, session.token_hash);
    await store.writeAuditLog("password_changed", session.username, ip, "Other sessions revoked");

    sendJson(res, 200, { ok: true });
    return;
  }

  sendError(res, 404, "Endpoint API tidak ditemukan.");
}

function serveStatic(req, res, urlObj) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    sendError(res, 405, "Metode tidak diizinkan.");
    return;
  }

  const resolved = resolveSafePublicFile(config.rootDir, urlObj.pathname);
  if (!resolved) {
    res.writeHead(404, { ...baseSecurityHeaders, "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not Found");
    return;
  }

  if (!fs.existsSync(resolved.filePath) || fs.statSync(resolved.filePath).isDirectory()) {
    res.writeHead(404, { ...baseSecurityHeaders, "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not Found");
    return;
  }

  const ext = path.extname(resolved.filePath).toLowerCase();
  const stat = fs.statSync(resolved.filePath);
  const cacheControl = resolved.isAdmin
    ? "no-store"
    : ext === ".html"
      ? "no-cache"
      : "public, max-age=3600";

  res.writeHead(200, {
    ...baseSecurityHeaders,
    "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
    "Content-Length": stat.size,
    "Cache-Control": cacheControl,
  });

  if (req.method === "HEAD") {
    res.end();
    return;
  }

  fs.createReadStream(resolved.filePath).pipe(res);
}

async function handleRequest(req, res) {
  try {
    const urlObj = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
    if (urlObj.pathname.startsWith("/api/")) {
      await handleApi(req, res, urlObj);
      return;
    }
    serveStatic(req, res, urlObj);
  } catch (err) {
    const status = err && Number.isInteger(err.statusCode) ? err.statusCode : 500;
    const message = status < 500 ? err.message : "Terjadi kesalahan internal pada server.";
    if (status >= 500) {
      console.error("[SERVER ERROR]", err);
    }
    if (!res.headersSent) {
      sendError(res, status, message, err && err.closeConnection ? { Connection: "close" } : {});
    } else {
      res.end();
    }
  }
}

const server = http.createServer(handleRequest);

// Slowloris / timeout protections
server.headersTimeout = 15000;
server.requestTimeout = 20000;
server.keepAliveTimeout = 5000;

function shutdown() {
  if (sessionCleanupTimer) clearInterval(sessionCleanupTimer);
  server.close(() => {
    store.close();
    process.exit(0);
  });
}

if (require.main === module) {
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
  ensureReady()
    .then(() => {
      server.listen(config.port, config.host, () => {
        console.log(`Villa Ajidek secure server running at http://${config.host}:${config.port} (${store.mode})`);
        console.log(`Owner admin panel: http://${config.host}:${config.port}/admin`);
      });
    })
    .catch((err) => {
      console.error("[BOOTSTRAP ERROR]", err);
      process.exit(1);
    });
}

module.exports = { server, handleRequest, store, ensureReady, db: store.rawDb };
