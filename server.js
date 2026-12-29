"use strict";

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const { config } = require("./lib/config");
const { initDatabase, writeAuditLog, hasDateConflict, purgeExpiredSessions } = require("./lib/db");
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
  RateLimiter,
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

// Dummy scrypt hash for constant-time timing mitigation when username is unknown
const DUMMY_PASSWORD_HASH = hashPassword(crypto.randomBytes(24).toString("hex"));

const db = initDatabase();
const rateLimiter = new RateLimiter();
const baseSecurityHeaders = buildSecurityHeaders();

// Bootstrap default owner account on very first run with a random strong password (never hardcoded!)
function ensureAdminBootstrap() {
  const row = db.prepare("SELECT COUNT(*) AS cnt FROM admin_users").get();
  if (row.cnt > 0) return;
  const generatedPassword = crypto.randomBytes(12).toString("base64url");
  const pwHash = hashPassword(generatedPassword);
  db.prepare("INSERT INTO admin_users (username, password_hash) VALUES (?, ?)").run("owner", pwHash);
  writeAuditLog(db, "admin_bootstrap", "system", "local", "Created initial owner account");

  console.log("\n============================================================");
  console.log("  AKUN ADMIN PERTAMA DIBUAT OTOMATIS (CATAT SEKARANG!)");
  console.log("  URL Panel : http://" + config.host + ":" + config.port + "/admin");
  console.log("  Username  : owner");
  console.log("  Password  : " + generatedPassword);
  console.log("  Ganti password lewat panel admin atau: npm run setup-admin");
  console.log("============================================================\n");
}

ensureAdminBootstrap();
purgeExpiredSessions(db);
const sessionCleanupTimer = setInterval(() => purgeExpiredSessions(db), 30 * 60 * 1000);
if (sessionCleanupTimer.unref) sessionCleanupTimer.unref();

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

function getAuthenticatedSession(req) {
  const cookies = parseCookies(req.headers.cookie);
  const rawToken = cookies[SESSION_COOKIE_NAME];
  if (!rawToken || rawToken.length < 20) return null;

  const tokenHash = hashSessionToken(rawToken);
  const session = db
    .prepare(
      `SELECT s.token_hash, s.admin_id, s.csrf_token, s.expires_at, u.username
       FROM sessions s
       JOIN admin_users u ON u.id = s.admin_id
       WHERE s.token_hash = ?`
    )
    .get(tokenHash);

  if (!session) return null;
  if (session.expires_at <= Date.now()) {
    db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(tokenHash);
    return null;
  }
  return session;
}

function requireAdmin(req, res, { requireCsrf = false } = {}) {
  const session = getAuthenticatedSession(req);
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

  // Origin check for state-changing requests
  if (["POST", "PATCH", "PUT", "DELETE"].includes(method) && !isOriginAllowed(req)) {
    writeAuditLog(db, "origin_blocked", "anonymous", ip, `${method} ${pathname}`);
    sendError(res, 403, "Origin tidak diizinkan.");
    return;
  }

  // General API rate limit
  const generalLimit = rateLimiter.check(`api:${ip}`, 90, 60 * 1000);
  if (!generalLimit.allowed) {
    writeAuditLog(db, "rate_limited", "anonymous", ip, `api ${pathname}`);
    sendError(res, 429, "Terlalu banyak permintaan. Coba lagi sebentar.", {
      "Retry-After": String(generalLimit.retryAfterSec),
    });
    return;
  }

  // ---------- PUBLIC ENDPOINTS ----------
  if (method === "GET" && pathname === "/api/health") {
    sendJson(res, 200, { ok: true, status: "healthy" });
    return;
  }

  if (method === "GET" && pathname === "/api/config") {
    sendJson(res, 200, { ok: true, villa: config.villa });
    return;
  }

  if (method === "GET" && pathname === "/api/availability") {
    const today = todayLocalISO();
    const confirmedBookings = db
      .prepare(
        `SELECT check_in AS start, check_out AS end, 'booked' AS type
         FROM bookings
         WHERE status = 'confirmed' AND check_out > ?
         ORDER BY check_in ASC`
      )
      .all(today);

    const blocked = db
      .prepare(
        `SELECT start_date AS start, end_date AS end, 'blocked' AS type
         FROM blocked_dates
         WHERE end_date > ?
         ORDER BY start_date ASC`
      )
      .all(today);

    sendJson(res, 200, {
      ok: true,
      unavailable: [...confirmedBookings, ...blocked].sort((a, b) => a.start.localeCompare(b.start)),
    });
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
    const conflict = hasDateConflict(db, stay.checkIn, stay.checkOut);
    sendJson(res, 200, { ok: true, quote, available: !conflict.conflict });
    return;
  }

  if (method === "POST" && pathname === "/api/bookings") {
    const limit = rateLimiter.check(`booking:${ip}`, 8, 15 * 60 * 1000);
    if (!limit.allowed) {
      writeAuditLog(db, "rate_limited", "anonymous", ip, "booking submit");
      sendError(res, 429, "Terlalu banyak permintaan booking. Silakan tunggu beberapa menit.", {
        "Retry-After": String(limit.retryAfterSec),
      });
      return;
    }

    const body = await readJsonBody(req);

    // Honeypot bot trap
    if (cleanText(body.website, 100).length > 0) {
      writeAuditLog(db, "honeypot_blocked", "bot", ip, "booking honeypot");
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
    let created;

    db.exec("BEGIN IMMEDIATE");
    try {
      const conflict = hasDateConflict(db, stay.checkIn, stay.checkOut);
      if (conflict.conflict) {
        db.exec("ROLLBACK");
        sendError(
          res,
          409,
          stay.lang === "en"
            ? "Selected dates are already booked or unavailable. Please choose other dates."
            : "Tanggal yang dipilih sudah terisi atau ditutup. Silakan pilih tanggal lain."
        );
        return;
      }

      // Ensure unique booking code
      for (let i = 0; i < 5; i += 1) {
        const exists = db.prepare("SELECT 1 FROM bookings WHERE booking_code = ?").get(bookingCode);
        if (!exists) break;
        bookingCode = generateBookingCode();
      }

      const stmt = db.prepare(`
        INSERT INTO bookings (
          booking_code, guest_name, guest_contact,
          check_in, check_out, nights, guests,
          addons_json, currency, lang,
          subtotal_idr, discount_idr, cleaning_idr, addons_idr, total_idr,
          notes, status, client_ip
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)
      `);

      created = stmt.run(
        bookingCode,
        guestName,
        guestContact,
        stay.checkIn,
        stay.checkOut,
        stay.nights,
        stay.guests,
        JSON.stringify(stay.addons),
        stay.currency,
        stay.lang,
        quote.subtotalIDR,
        quote.discountIDR,
        quote.cleaningIDR,
        quote.addonsIDR,
        quote.totalIDR,
        notes,
        ip
      );

      writeAuditLog(db, "booking_created", "guest", ip, `${bookingCode} ${stay.checkIn}..${stay.checkOut}`);
      db.exec("COMMIT");
    } catch (err) {
      try { db.exec("ROLLBACK"); } catch { /* ignore */ }
      throw err;
    }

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
      id: Number(created.lastInsertRowid),
      bookingCode,
      quote,
      message,
      whatsappUrl: `https://wa.me/${config.villa.whatsappNumber}?text=${encodeURIComponent(message)}`,
    });
    return;
  }

  if (method === "POST" && pathname === "/api/inquiries") {
    const limit = rateLimiter.check(`inquiry:${ip}`, 8, 15 * 60 * 1000);
    if (!limit.allowed) {
      writeAuditLog(db, "rate_limited", "anonymous", ip, "inquiry submit");
      sendError(res, 429, "Terlalu banyak pesan terkirim. Silakan tunggu beberapa menit.", {
        "Retry-After": String(limit.retryAfterSec),
      });
      return;
    }

    const body = await readJsonBody(req);

    // Honeypot bot trap
    if (cleanText(body.website, 100).length > 0) {
      writeAuditLog(db, "honeypot_blocked", "bot", ip, "inquiry honeypot");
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

    db.prepare(
      "INSERT INTO inquiries (name, contact, message, lang, status, client_ip) VALUES (?, ?, ?, ?, 'new', ?)"
    ).run(name, contact, message, lang, ip);

    writeAuditLog(db, "inquiry_created", "guest", ip, `From ${name}`);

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
    const limit = rateLimiter.check(`login:${ip}`, 5, 15 * 60 * 1000);
    if (!limit.allowed) {
      writeAuditLog(db, "login_rate_limited", "anonymous", ip, "Too many attempts");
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

    const user = db
      .prepare("SELECT id, username, password_hash FROM admin_users WHERE username = ?")
      .get(username);

    const passwordValid = user
      ? verifyPassword(password, user.password_hash)
      : verifyPassword(password, DUMMY_PASSWORD_HASH) && false;

    if (!passwordValid || !user) {
      writeAuditLog(db, "login_failed", username, ip, "Invalid credentials");
      sendError(res, 401, "Username atau password salah.");
      return;
    }

    rateLimiter.reset(`login:${ip}`);

    const rawToken = generateSessionToken();
    const tokenHash = hashSessionToken(rawToken);
    const csrfToken = generateCsrfToken();
    const expiresAt = Date.now() + config.sessionTtlMs;

    db.prepare(
      "INSERT INTO sessions (token_hash, admin_id, csrf_token, expires_at) VALUES (?, ?, ?, ?)"
    ).run(tokenHash, user.id, csrfToken, expiresAt);

    writeAuditLog(db, "login_success", user.username, ip, "Session started");

    sendJson(
      res,
      200,
      { ok: true, username: user.username, csrfToken },
      { "Set-Cookie": buildSessionCookie(rawToken, config.sessionTtlMs / 1000) }
    );
    return;
  }

  if (method === "POST" && pathname === "/api/admin/logout") {
    const session = getAuthenticatedSession(req);
    if (session) {
      const headerToken = String(req.headers["x-csrf-token"] || "");
      if (!headerToken || !safeEqualStrings(headerToken, session.csrf_token)) {
        sendError(res, 403, "Verifikasi CSRF gagal.");
        return;
      }
      db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(session.token_hash);
      writeAuditLog(db, "logout", session.username, ip, "Session revoked");
    }
    sendJson(res, 200, { ok: true }, { "Set-Cookie": buildClearSessionCookie() });
    return;
  }

  if (method === "GET" && pathname === "/api/admin/me") {
    const session = requireAdmin(req, res);
    if (!session) return;
    sendJson(res, 200, {
      ok: true,
      username: session.username,
      csrfToken: session.csrf_token,
    });
    return;
  }

  // ---------- PROTECTED ADMIN DATA ENDPOINTS ----------
  if (method === "GET" && pathname === "/api/admin/dashboard") {
    const session = requireAdmin(req, res);
    if (!session) return;

    const bookings = db
      .prepare(
        `SELECT id, booking_code, guest_name, guest_contact, check_in, check_out, nights, guests,
                addons_json, currency, subtotal_idr, discount_idr, cleaning_idr, addons_idr, total_idr,
                notes, status, created_at
         FROM bookings
         ORDER BY created_at DESC
         LIMIT 200`
      )
      .all();

    const inquiries = db
      .prepare(
        `SELECT id, name, contact, message, lang, status, created_at
         FROM inquiries
         ORDER BY created_at DESC
         LIMIT 200`
      )
      .all();

    const blockedDates = db
      .prepare(
        `SELECT id, start_date, end_date, reason, created_at
         FROM blocked_dates
         ORDER BY start_date ASC`
      )
      .all();

    const auditLogs = db
      .prepare(
        `SELECT id, event_type, actor, ip_address, detail, created_at
         FROM audit_logs
         ORDER BY id DESC
         LIMIT 40`
      )
      .all();

    const stats = {
      pendingBookings: bookings.filter((b) => b.status === "pending").length,
      confirmedBookings: bookings.filter((b) => b.status === "confirmed").length,
      newInquiries: inquiries.filter((i) => i.status === "new").length,
      blockedRanges: blockedDates.length,
    };

    sendJson(res, 200, { ok: true, stats, bookings, inquiries, blockedDates, auditLogs });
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
      const session = requireAdmin(req, res, { requireCsrf: true });
      if (!session) return;
      const body = await readJsonBody(req);
      const nextStatus = cleanText(body.status, 20);
      if (!["pending", "confirmed", "cancelled"].includes(nextStatus)) {
        sendError(res, 400, "Status harus pending, confirmed, atau cancelled.");
        return;
      }

      db.exec("BEGIN IMMEDIATE");
      try {
        const existing = db.prepare("SELECT id, booking_code, check_in, check_out, status FROM bookings WHERE id = ?").get(id);
        if (!existing) {
          db.exec("ROLLBACK");
          sendError(res, 404, "Booking tidak ditemukan.");
          return;
        }
        if (nextStatus === "confirmed") {
          const conflict = hasDateConflict(db, existing.check_in, existing.check_out, existing.id);
          if (conflict.conflict) {
            db.exec("ROLLBACK");
            sendError(res, 409, `Tidak bisa dikonfirmasi: bentrok dengan ${conflict.type} (${conflict.ref}).`);
            return;
          }
        }
        db.prepare("UPDATE bookings SET status = ?, updated_at = datetime('now') WHERE id = ?").run(nextStatus, id);
        writeAuditLog(db, "booking_status_changed", session.username, ip, `${existing.booking_code}: ${existing.status} -> ${nextStatus}`);
        db.exec("COMMIT");
      } catch (err) {
        try { db.exec("ROLLBACK"); } catch { /* ignore */ }
        throw err;
      }

      sendJson(res, 200, { ok: true, id, status: nextStatus });
      return;
    }

    if (method === "DELETE") {
      const session = requireAdmin(req, res, { requireCsrf: true });
      if (!session) return;
      const info = db.prepare("DELETE FROM bookings WHERE id = ?").run(id);
      if (info.changes === 0) {
        sendError(res, 404, "Booking tidak ditemukan.");
        return;
      }
      writeAuditLog(db, "booking_deleted", session.username, ip, `id=${id}`);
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
      const session = requireAdmin(req, res, { requireCsrf: true });
      if (!session) return;
      const body = await readJsonBody(req);
      const nextStatus = cleanText(body.status, 20);
      if (!["new", "replied", "archived"].includes(nextStatus)) {
        sendError(res, 400, "Status pesan tidak valid.");
        return;
      }
      const info = db.prepare("UPDATE inquiries SET status = ?, updated_at = datetime('now') WHERE id = ?").run(nextStatus, id);
      if (info.changes === 0) {
        sendError(res, 404, "Pesan tidak ditemukan.");
        return;
      }
      writeAuditLog(db, "inquiry_status_changed", session.username, ip, `id=${id} -> ${nextStatus}`);
      sendJson(res, 200, { ok: true, id, status: nextStatus });
      return;
    }

    if (method === "DELETE") {
      const session = requireAdmin(req, res, { requireCsrf: true });
      if (!session) return;
      const info = db.prepare("DELETE FROM inquiries WHERE id = ?").run(id);
      if (info.changes === 0) {
        sendError(res, 404, "Pesan tidak ditemukan.");
        return;
      }
      writeAuditLog(db, "inquiry_deleted", session.username, ip, `id=${id}`);
      sendJson(res, 200, { ok: true });
      return;
    }
  }

  if (method === "POST" && pathname === "/api/admin/blocked-dates") {
    const session = requireAdmin(req, res, { requireCsrf: true });
    if (!session) return;
    const body = await readJsonBody(req);
    const startDate = cleanText(body.startDate, 10);
    const endDate = cleanText(body.endDate, 10);
    const reason = cleanText(body.reason, 120) || "Tutup / Pemeliharaan";

    if (!isValidCalendarDate(startDate) || !isValidCalendarDate(endDate) || endDate <= startDate) {
      sendError(res, 400, "Rentang tanggal blokir tidak valid.");
      return;
    }

    const info = db
      .prepare("INSERT INTO blocked_dates (start_date, end_date, reason) VALUES (?, ?, ?)")
      .run(startDate, endDate, reason);

    writeAuditLog(db, "date_blocked", session.username, ip, `${startDate}..${endDate}`);
    sendJson(res, 201, { ok: true, id: Number(info.lastInsertRowid) });
    return;
  }

  const blockedMatch = pathname.match(/^\/api\/admin\/blocked-dates\/(\d+)$/);
  if (blockedMatch && method === "DELETE") {
    const session = requireAdmin(req, res, { requireCsrf: true });
    if (!session) return;
    const id = parsePositiveId(blockedMatch[1]);
    if (!id) {
      sendError(res, 400, "ID tidak valid.");
      return;
    }
    const info = db.prepare("DELETE FROM blocked_dates WHERE id = ?").run(id);
    if (info.changes === 0) {
      sendError(res, 404, "Rentang blokir tidak ditemukan.");
      return;
    }
    writeAuditLog(db, "date_unblocked", session.username, ip, `id=${id}`);
    sendJson(res, 200, { ok: true });
    return;
  }

  if (method === "POST" && pathname === "/api/admin/change-password") {
    const session = requireAdmin(req, res, { requireCsrf: true });
    if (!session) return;
    const body = await readJsonBody(req);
    const currentPassword = typeof body.currentPassword === "string" ? body.currentPassword : "";
    const newPassword = typeof body.newPassword === "string" ? body.newPassword : "";

    if (!isStrongPassword(newPassword)) {
      sendError(res, 400, "Password baru minimal 10 karakter.");
      return;
    }

    const user = db.prepare("SELECT id, password_hash FROM admin_users WHERE id = ?").get(session.admin_id);
    if (!user || !verifyPassword(currentPassword, user.password_hash)) {
      writeAuditLog(db, "password_change_failed", session.username, ip, "Wrong current password");
      sendError(res, 401, "Password saat ini salah.");
      return;
    }

    const newHash = hashPassword(newPassword);
    db.prepare("UPDATE admin_users SET password_hash = ?, updated_at = datetime('now') WHERE id = ?").run(newHash, user.id);
    // Revoke all other sessions for safety
    db.prepare("DELETE FROM sessions WHERE admin_id = ? AND token_hash != ?").run(user.id, session.token_hash);
    writeAuditLog(db, "password_changed", session.username, ip, "Other sessions revoked");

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

const server = http.createServer(async (req, res) => {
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
});

// Slowloris / timeout protections
server.headersTimeout = 15000;
server.requestTimeout = 20000;
server.keepAliveTimeout = 5000;

function shutdown() {
  clearInterval(sessionCleanupTimer);
  server.close(() => {
    try { db.close(); } catch { /* ignore */ }
    process.exit(0);
  });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

if (require.main === module) {
  server.listen(config.port, config.host, () => {
    console.log(`Villa Ajidek secure server running at http://${config.host}:${config.port}`);
    console.log(`Owner admin panel: http://${config.host}:${config.port}/admin`);
  });
}

module.exports = { server, db };
