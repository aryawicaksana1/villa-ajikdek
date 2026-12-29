"use strict";

const { config } = require("./config");
const { RateLimiter } = require("./security");

/* =====================================================================
   NEON POSTGRES STORE (Production / Vercel permanent storage)
   Uses lazy initialization so builds never crash before DATABASE_URL is set.
   ===================================================================== */
function createPostgresStore(databaseUrl) {
  const { neon } = require("@neondatabase/serverless");
  let _sql = null;
  let _schemaPromise = null;

  function sqlClient() {
    if (!_sql) _sql = neon(databaseUrl);
    return _sql;
  }

  async function query(text, params = []) {
    return sqlClient().query(text, params);
  }

  async function initSchema() {
    const stmts = [
      `CREATE TABLE IF NOT EXISTS admin_users (
        id SERIAL PRIMARY KEY,
        username TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`,
      `CREATE TABLE IF NOT EXISTS sessions (
        token_hash TEXT PRIMARY KEY,
        admin_id INTEGER NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
        csrf_token TEXT NOT NULL,
        expires_at BIGINT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`,
      `CREATE TABLE IF NOT EXISTS bookings (
        id SERIAL PRIMARY KEY,
        booking_code TEXT NOT NULL UNIQUE,
        guest_name TEXT NOT NULL DEFAULT '',
        guest_contact TEXT NOT NULL DEFAULT '',
        check_in TEXT NOT NULL,
        check_out TEXT NOT NULL,
        nights INTEGER NOT NULL,
        guests INTEGER NOT NULL,
        addons_json TEXT NOT NULL DEFAULT '[]',
        currency TEXT NOT NULL DEFAULT 'IDR',
        lang TEXT NOT NULL DEFAULT 'id',
        subtotal_idr INTEGER NOT NULL,
        discount_idr INTEGER NOT NULL,
        cleaning_idr INTEGER NOT NULL,
        addons_idr INTEGER NOT NULL,
        total_idr INTEGER NOT NULL,
        notes TEXT NOT NULL DEFAULT '',
        status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled')),
        client_ip TEXT NOT NULL DEFAULT '',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`,
      `CREATE TABLE IF NOT EXISTS inquiries (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        contact TEXT NOT NULL,
        message TEXT NOT NULL,
        lang TEXT NOT NULL DEFAULT 'id',
        status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'replied', 'archived')),
        client_ip TEXT NOT NULL DEFAULT '',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`,
      `CREATE TABLE IF NOT EXISTS blocked_dates (
        id SERIAL PRIMARY KEY,
        start_date TEXT NOT NULL,
        end_date TEXT NOT NULL,
        reason TEXT NOT NULL DEFAULT 'Tutup / Pemeliharaan',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`,
      `CREATE TABLE IF NOT EXISTS audit_logs (
        id SERIAL PRIMARY KEY,
        event_type TEXT NOT NULL,
        actor TEXT NOT NULL DEFAULT 'anonymous',
        ip_address TEXT NOT NULL DEFAULT '',
        detail TEXT NOT NULL DEFAULT '',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`,
      `CREATE TABLE IF NOT EXISTS rate_limits (
        bucket_key TEXT PRIMARY KEY,
        count INTEGER NOT NULL,
        reset_at BIGINT NOT NULL
      )`,
      `CREATE INDEX IF NOT EXISTS idx_bookings_dates ON bookings(check_in, check_out, status)`,
      `CREATE INDEX IF NOT EXISTS idx_blocked_dates ON blocked_dates(start_date, end_date)`,
      `CREATE INDEX IF NOT EXISTS idx_sessions_expiry ON sessions(expires_at)`,
    ];

    for (const s of stmts) {
      await query(s);
    }
  }

  async function ensureSchema() {
    if (!_schemaPromise) {
      _schemaPromise = initSchema().catch((err) => {
        _schemaPromise = null;
        throw err;
      });
    }
    return _schemaPromise;
  }

  return {
    mode: "neon-postgres",
    ensureSchema,

    async countAdminUsers() {
      const rows = await query("SELECT COUNT(*)::int AS cnt FROM admin_users");
      return rows[0]?.cnt ?? 0;
    },

    async createAdminUser(username, passwordHash) {
      await query(
        "INSERT INTO admin_users (username, password_hash) VALUES ($1, $2) ON CONFLICT (username) DO NOTHING",
        [username, passwordHash]
      );
    },

    async getAdminByUsername(username) {
      const rows = await query(
        "SELECT id, username, password_hash FROM admin_users WHERE LOWER(username) = LOWER($1) LIMIT 1",
        [username]
      );
      return rows[0] || null;
    },

    async getAdminById(id) {
      const rows = await query(
        "SELECT id, username, password_hash FROM admin_users WHERE id = $1 LIMIT 1",
        [id]
      );
      return rows[0] || null;
    },

    async updateAdminPassword(id, passwordHash) {
      await query(
        "UPDATE admin_users SET password_hash = $1, updated_at = NOW() WHERE id = $2",
        [passwordHash, id]
      );
    },

    async createSession(tokenHash, adminId, csrfToken, expiresAt) {
      await query(
        "INSERT INTO sessions (token_hash, admin_id, csrf_token, expires_at) VALUES ($1, $2, $3, $4)",
        [tokenHash, adminId, csrfToken, expiresAt]
      );
    },

    async getSessionByTokenHash(tokenHash) {
      const rows = await query(
        `SELECT s.token_hash, s.admin_id, s.csrf_token, s.expires_at, u.username
         FROM sessions s
         JOIN admin_users u ON u.id = s.admin_id
         WHERE s.token_hash = $1
         LIMIT 1`,
        [tokenHash]
      );
      if (!rows[0]) return null;
      return { ...rows[0], expires_at: Number(rows[0].expires_at) };
    },

    async deleteSession(tokenHash) {
      await query("DELETE FROM sessions WHERE token_hash = $1", [tokenHash]);
    },

    async deleteOtherSessions(adminId, keepTokenHash) {
      await query(
        "DELETE FROM sessions WHERE admin_id = $1 AND token_hash != $2",
        [adminId, keepTokenHash]
      );
    },

    async purgeExpiredSessions() {
      await query("DELETE FROM sessions WHERE expires_at <= $1", [Date.now()]);
      await query("DELETE FROM rate_limits WHERE reset_at <= $1", [Date.now()]);
    },

    async getPublicUnavailable(today) {
      const booked = await query(
        `SELECT check_in AS start, check_out AS "end", 'booked' AS type
         FROM bookings
         WHERE status = 'confirmed' AND check_out > $1
         ORDER BY check_in ASC`,
        [today]
      );
      const blocked = await query(
        `SELECT start_date AS start, end_date AS "end", 'blocked' AS type
         FROM blocked_dates
         WHERE end_date > $1
         ORDER BY start_date ASC`,
        [today]
      );
      return [...booked, ...blocked].sort((a, b) => a.start.localeCompare(b.start));
    },

    async hasDateConflict(checkIn, checkOut, excludeBookingId = null) {
      const bRows = excludeBookingId !== null
        ? await query(
            `SELECT id, booking_code FROM bookings
             WHERE status = 'confirmed' AND id != $1 AND check_in < $2 AND check_out > $3
             LIMIT 1`,
            [excludeBookingId, checkOut, checkIn]
          )
        : await query(
            `SELECT id, booking_code FROM bookings
             WHERE status = 'confirmed' AND check_in < $1 AND check_out > $2
             LIMIT 1`,
            [checkOut, checkIn]
          );

      if (bRows[0]) {
        return { conflict: true, type: "booking", ref: bRows[0].booking_code };
      }

      const blRows = await query(
        `SELECT start_date, end_date FROM blocked_dates
         WHERE start_date < $1 AND end_date > $2
         LIMIT 1`,
        [checkOut, checkIn]
      );

      if (blRows[0]) {
        return { conflict: true, type: "blocked", ref: `${blRows[0].start_date}..${blRows[0].end_date}` };
      }
      return { conflict: false };
    },

    async bookingCodeExists(code) {
      const rows = await query("SELECT 1 FROM bookings WHERE booking_code = $1 LIMIT 1", [code]);
      return rows.length > 0;
    },

    async createBookingAtomic(b) {
      // Atomic conditional insert prevents race-condition double booking across serverless instances
      const rows = await query(
        `INSERT INTO bookings (
           booking_code, guest_name, guest_contact,
           check_in, check_out, nights, guests,
           addons_json, currency, lang,
           subtotal_idr, discount_idr, cleaning_idr, addons_idr, total_idr,
           notes, status, client_ip
         )
         SELECT $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,'pending',$17
         WHERE NOT EXISTS (
           SELECT 1 FROM bookings
           WHERE status = 'confirmed' AND check_in < $5 AND check_out > $4
         )
         AND NOT EXISTS (
           SELECT 1 FROM blocked_dates
           WHERE start_date < $5 AND end_date > $4
         )
         RETURNING id`,
        [
          b.bookingCode, b.guestName, b.guestContact,
          b.checkIn, b.checkOut, b.nights, b.guests,
          JSON.stringify(b.addons), b.currency, b.lang,
          b.subtotalIDR, b.discountIDR, b.cleaningIDR, b.addonsIDR, b.totalIDR,
          b.notes, b.clientIp,
        ]
      );

      if (!rows[0]) {
        return { conflict: true };
      }
      return { conflict: false, id: Number(rows[0].id) };
    },

    async listBookings() {
      return query(
        `SELECT id, booking_code, guest_name, guest_contact, check_in, check_out, nights, guests,
                addons_json, currency, subtotal_idr, discount_idr, cleaning_idr, addons_idr, total_idr,
                notes, status, to_char(created_at, 'YYYY-MM-DD HH24:MI') AS created_at
         FROM bookings
         ORDER BY id DESC
         LIMIT 200`
      );
    },

    async updateBookingStatusAtomic(id, nextStatus) {
      const existingRows = await query(
        "SELECT id, booking_code, check_in, check_out, status FROM bookings WHERE id = $1 LIMIT 1",
        [id]
      );
      const existing = existingRows[0];
      if (!existing) return { status: "not_found" };

      if (nextStatus === "confirmed") {
        const updated = await query(
          `UPDATE bookings
           SET status = 'confirmed', updated_at = NOW()
           WHERE id = $1
             AND NOT EXISTS (
               SELECT 1 FROM bookings
               WHERE status = 'confirmed' AND id != $1 AND check_in < $2 AND check_out > $3
             )
             AND NOT EXISTS (
               SELECT 1 FROM blocked_dates
               WHERE start_date < $2 AND end_date > $3
             )
           RETURNING id`,
          [id, existing.check_out, existing.check_in]
        );
        if (!updated[0]) {
          const conflict = await this.hasDateConflict(existing.check_in, existing.check_out, id);
          return { status: "conflict", conflict };
        }
        return { status: "ok", existing };
      }

      await query("UPDATE bookings SET status = $1, updated_at = NOW() WHERE id = $2", [nextStatus, id]);
      return { status: "ok", existing };
    },

    async deleteBooking(id) {
      const rows = await query("DELETE FROM bookings WHERE id = $1 RETURNING id", [id]);
      return rows.length > 0;
    },

    async createInquiry({ name, contact, message, lang, clientIp }) {
      await query(
        "INSERT INTO inquiries (name, contact, message, lang, status, client_ip) VALUES ($1, $2, $3, $4, 'new', $5)",
        [name, contact, message, lang, clientIp]
      );
    },

    async listInquiries() {
      return query(
        `SELECT id, name, contact, message, lang, status, to_char(created_at, 'YYYY-MM-DD HH24:MI') AS created_at
         FROM inquiries
         ORDER BY id DESC
         LIMIT 200`
      );
    },

    async updateInquiryStatus(id, nextStatus) {
      const rows = await query(
        "UPDATE inquiries SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING id",
        [nextStatus, id]
      );
      return rows.length > 0;
    },

    async deleteInquiry(id) {
      const rows = await query("DELETE FROM inquiries WHERE id = $1 RETURNING id", [id]);
      return rows.length > 0;
    },

    async listBlockedDates() {
      return query(
        `SELECT id, start_date, end_date, reason, to_char(created_at, 'YYYY-MM-DD HH24:MI') AS created_at
         FROM blocked_dates
         ORDER BY start_date ASC`
      );
    },

    async createBlockedDate(startDate, endDate, reason) {
      const rows = await query(
        "INSERT INTO blocked_dates (start_date, end_date, reason) VALUES ($1, $2, $3) RETURNING id",
        [startDate, endDate, reason]
      );
      return Number(rows[0].id);
    },

    async deleteBlockedDate(id) {
      const rows = await query("DELETE FROM blocked_dates WHERE id = $1 RETURNING id", [id]);
      return rows.length > 0;
    },

    async writeAuditLog(eventType, actor, ipAddress, detail = "") {
      await query(
        "INSERT INTO audit_logs (event_type, actor, ip_address, detail) VALUES ($1, $2, $3, $4)",
        [
          String(eventType).slice(0, 64),
          String(actor || "anonymous").slice(0, 64),
          String(ipAddress || "").slice(0, 64),
          String(detail || "").slice(0, 300),
        ]
      );
    },

    async listAuditLogs() {
      return query(
        `SELECT id, event_type, actor, ip_address, detail, to_char(created_at, 'YYYY-MM-DD HH24:MI') AS created_at
         FROM audit_logs
         ORDER BY id DESC
         LIMIT 40`
      );
    },

    async checkRateLimit(key, maxRequests, windowMs) {
      const now = Date.now();
      const resetAt = now + windowMs;
      const rows = await query(
        `INSERT INTO rate_limits (bucket_key, count, reset_at)
         VALUES ($1, 1, $2)
         ON CONFLICT (bucket_key) DO UPDATE SET
           count = CASE WHEN rate_limits.reset_at <= $3 THEN 1 ELSE rate_limits.count + 1 END,
           reset_at = CASE WHEN rate_limits.reset_at <= $3 THEN $2 ELSE rate_limits.reset_at END
         RETURNING count, reset_at`,
        [key, resetAt, now]
      );
      const count = Number(rows[0].count);
      const bucketReset = Number(rows[0].reset_at);
      if (count > maxRequests) {
        return { allowed: false, retryAfterSec: Math.max(1, Math.ceil((bucketReset - now) / 1000)) };
      }
      return { allowed: true, retryAfterSec: 0 };
    },

    async resetRateLimit(key) {
      await query("DELETE FROM rate_limits WHERE bucket_key = $1", [key]);
    },

    rawDb: null,
    close() {
      // HTTP serverless driver needs no persistent socket close
    },
  };
}

/* =====================================================================
   LOCAL SQLITE STORE (Local development & fallback)
   ===================================================================== */
function createSqliteStore(dbPath, storageMode) {
  // Lazy-require node:sqlite so Vercel Postgres deployments never load it (works on Node 20/22/24/26!)
  const { initDatabase, writeAuditLog: sqliteAudit, hasDateConflict: sqliteConflict, purgeExpiredSessions: sqlitePurge } = require("./db");
  const db = initDatabase(dbPath);
  const rateLimiter = new RateLimiter();

  return {
    mode: storageMode,
    rawDb: db,

    async ensureSchema() {
      // Schema already created synchronously by initDatabase()
    },

    async countAdminUsers() {
      return db.prepare("SELECT COUNT(*) AS cnt FROM admin_users").get().cnt;
    },

    async createAdminUser(username, passwordHash) {
      db.prepare("INSERT INTO admin_users (username, password_hash) VALUES (?, ?)").run(username, passwordHash);
    },

    async getAdminByUsername(username) {
      return db.prepare("SELECT id, username, password_hash FROM admin_users WHERE username = ?").get(username) || null;
    },

    async getAdminById(id) {
      return db.prepare("SELECT id, username, password_hash FROM admin_users WHERE id = ?").get(id) || null;
    },

    async updateAdminPassword(id, passwordHash) {
      db.prepare("UPDATE admin_users SET password_hash = ?, updated_at = datetime('now') WHERE id = ?").run(passwordHash, id);
    },

    async createSession(tokenHash, adminId, csrfToken, expiresAt) {
      db.prepare("INSERT INTO sessions (token_hash, admin_id, csrf_token, expires_at) VALUES (?, ?, ?, ?)").run(
        tokenHash, adminId, csrfToken, expiresAt
      );
    },

    async getSessionByTokenHash(tokenHash) {
      return db
        .prepare(
          `SELECT s.token_hash, s.admin_id, s.csrf_token, s.expires_at, u.username
           FROM sessions s
           JOIN admin_users u ON u.id = s.admin_id
           WHERE s.token_hash = ?`
        )
        .get(tokenHash) || null;
    },

    async deleteSession(tokenHash) {
      db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(tokenHash);
    },

    async deleteOtherSessions(adminId, keepTokenHash) {
      db.prepare("DELETE FROM sessions WHERE admin_id = ? AND token_hash != ?").run(adminId, keepTokenHash);
    },

    async purgeExpiredSessions() {
      sqlitePurge(db);
    },

    async getPublicUnavailable(today) {
      const booked = db
        .prepare(
          `SELECT check_in AS start, check_out AS end, 'booked' AS type
           FROM bookings WHERE status = 'confirmed' AND check_out > ? ORDER BY check_in ASC`
        )
        .all(today);
      const blocked = db
        .prepare(
          `SELECT start_date AS start, end_date AS end, 'blocked' AS type
           FROM blocked_dates WHERE end_date > ? ORDER BY start_date ASC`
        )
        .all(today);
      return [...booked, ...blocked].sort((a, b) => a.start.localeCompare(b.start));
    },

    async hasDateConflict(checkIn, checkOut, excludeBookingId = null) {
      return sqliteConflict(db, checkIn, checkOut, excludeBookingId);
    },

    async bookingCodeExists(code) {
      return Boolean(db.prepare("SELECT 1 FROM bookings WHERE booking_code = ?").get(code));
    },

    async createBookingAtomic(b) {
      db.exec("BEGIN IMMEDIATE");
      try {
        const conflict = sqliteConflict(db, b.checkIn, b.checkOut);
        if (conflict.conflict) {
          db.exec("ROLLBACK");
          return { conflict: true };
        }
        const info = db
          .prepare(
            `INSERT INTO bookings (
               booking_code, guest_name, guest_contact,
               check_in, check_out, nights, guests,
               addons_json, currency, lang,
               subtotal_idr, discount_idr, cleaning_idr, addons_idr, total_idr,
               notes, status, client_ip
             ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)`
          )
          .run(
            b.bookingCode, b.guestName, b.guestContact,
            b.checkIn, b.checkOut, b.nights, b.guests,
            JSON.stringify(b.addons), b.currency, b.lang,
            b.subtotalIDR, b.discountIDR, b.cleaningIDR, b.addonsIDR, b.totalIDR,
            b.notes, b.clientIp
          );
        db.exec("COMMIT");
        return { conflict: false, id: Number(info.lastInsertRowid) };
      } catch (err) {
        try { db.exec("ROLLBACK"); } catch { /* ignore */ }
        throw err;
      }
    },

    async listBookings() {
      return db
        .prepare(
          `SELECT id, booking_code, guest_name, guest_contact, check_in, check_out, nights, guests,
                  addons_json, currency, subtotal_idr, discount_idr, cleaning_idr, addons_idr, total_idr,
                  notes, status, created_at
           FROM bookings ORDER BY id DESC LIMIT 200`
        )
        .all();
    },

    async updateBookingStatusAtomic(id, nextStatus) {
      db.exec("BEGIN IMMEDIATE");
      try {
        const existing = db.prepare("SELECT id, booking_code, check_in, check_out, status FROM bookings WHERE id = ?").get(id);
        if (!existing) {
          db.exec("ROLLBACK");
          return { status: "not_found" };
        }
        if (nextStatus === "confirmed") {
          const conflict = sqliteConflict(db, existing.check_in, existing.check_out, existing.id);
          if (conflict.conflict) {
            db.exec("ROLLBACK");
            return { status: "conflict", conflict };
          }
        }
        db.prepare("UPDATE bookings SET status = ?, updated_at = datetime('now') WHERE id = ?").run(nextStatus, id);
        db.exec("COMMIT");
        return { status: "ok", existing };
      } catch (err) {
        try { db.exec("ROLLBACK"); } catch { /* ignore */ }
        throw err;
      }
    },

    async deleteBooking(id) {
      return db.prepare("DELETE FROM bookings WHERE id = ?").run(id).changes > 0;
    },

    async createInquiry({ name, contact, message, lang, clientIp }) {
      db.prepare("INSERT INTO inquiries (name, contact, message, lang, status, client_ip) VALUES (?, ?, ?, ?, 'new', ?)").run(
        name, contact, message, lang, clientIp
      );
    },

    async listInquiries() {
      return db
        .prepare("SELECT id, name, contact, message, lang, status, created_at FROM inquiries ORDER BY id DESC LIMIT 200")
        .all();
    },

    async updateInquiryStatus(id, nextStatus) {
      return db.prepare("UPDATE inquiries SET status = ?, updated_at = datetime('now') WHERE id = ?").run(nextStatus, id).changes > 0;
    },

    async deleteInquiry(id) {
      return db.prepare("DELETE FROM inquiries WHERE id = ?").run(id).changes > 0;
    },

    async listBlockedDates() {
      return db
        .prepare("SELECT id, start_date, end_date, reason, created_at FROM blocked_dates ORDER BY start_date ASC")
        .all();
    },

    async createBlockedDate(startDate, endDate, reason) {
      return Number(
        db.prepare("INSERT INTO blocked_dates (start_date, end_date, reason) VALUES (?, ?, ?)").run(startDate, endDate, reason).lastInsertRowid
      );
    },

    async deleteBlockedDate(id) {
      return db.prepare("DELETE FROM blocked_dates WHERE id = ?").run(id).changes > 0;
    },

    async writeAuditLog(eventType, actor, ipAddress, detail = "") {
      sqliteAudit(db, eventType, actor, ipAddress, detail);
    },

    async listAuditLogs() {
      return db
        .prepare("SELECT id, event_type, actor, ip_address, detail, created_at FROM audit_logs ORDER BY id DESC LIMIT 40")
        .all();
    },

    async checkRateLimit(key, maxRequests, windowMs) {
      return rateLimiter.check(key, maxRequests, windowMs);
    },

    async resetRateLimit(key) {
      rateLimiter.reset(key);
    },

    close() {
      try { db.close(); } catch { /* ignore */ }
    },
  };
}

function createMissingDbStore(causeMessage) {
  const err = () => {
    const e = new Error(
      `Database belum siap: tambahkan DATABASE_URL (Neon Postgres) di Vercel Environment Variables / menu Storage. (${causeMessage})`
    );
    e.statusCode = 503;
    return e;
  };
  return {
    mode: "unconfigured",
    rawDb: null,
    async ensureSchema() { throw err(); },
    async checkRateLimit() { return { allowed: true, retryAfterSec: 0 }; },
    async writeAuditLog() {},
    async purgeExpiredSessions() {},
    close() {},
  };
}

function createStore() {
  if (config.databaseUrl) {
    return createPostgresStore(config.databaseUrl);
  }
  try {
    return createSqliteStore(config.dbPath, config.storageMode);
  } catch (error) {
    return createMissingDbStore(error && error.message ? error.message : "SQLite tidak tersedia");
  }
}

module.exports = { createStore };
