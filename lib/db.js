"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { DatabaseSync } = require("node:sqlite");
const { config } = require("./config");

function initDatabase(dbPath = config.dbPath) {
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const db = new DatabaseSync(dbPath);

  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");
  db.exec("PRAGMA busy_timeout = 5000;");

  db.exec(`
    CREATE TABLE IF NOT EXISTS admin_users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE COLLATE NOCASE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      admin_id INTEGER NOT NULL,
      csrf_token TEXT NOT NULL,
      expires_at INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (admin_id) REFERENCES admin_users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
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
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS inquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      contact TEXT NOT NULL,
      message TEXT NOT NULL,
      lang TEXT NOT NULL DEFAULT 'id',
      status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'replied', 'archived')),
      client_ip TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS blocked_dates (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      start_date TEXT NOT NULL,
      end_date TEXT NOT NULL,
      reason TEXT NOT NULL DEFAULT 'Tutup / Pemeliharaan',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_type TEXT NOT NULL,
      actor TEXT NOT NULL DEFAULT 'anonymous',
      ip_address TEXT NOT NULL DEFAULT '',
      detail TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_bookings_dates ON bookings(check_in, check_out, status);
    CREATE INDEX IF NOT EXISTS idx_blocked_dates ON blocked_dates(start_date, end_date);
    CREATE INDEX IF NOT EXISTS idx_sessions_expiry ON sessions(expires_at);
  `);

  return db;
}

function writeAuditLog(db, eventType, actor, ipAddress, detail = "") {
  const safeDetail = String(detail).slice(0, 300);
  const safeActor = String(actor || "anonymous").slice(0, 64);
  const safeIp = String(ipAddress || "").slice(0, 64);
  db.prepare(
    "INSERT INTO audit_logs (event_type, actor, ip_address, detail) VALUES (?, ?, ?, ?)"
  ).run(String(eventType).slice(0, 64), safeActor, safeIp, safeDetail);
}

function hasDateConflict(db, checkIn, checkOut, excludeBookingId = null) {
  let bookingConflict;
  if (excludeBookingId !== null) {
    bookingConflict = db
      .prepare(
        `SELECT id, booking_code, check_in, check_out FROM bookings
         WHERE status = 'confirmed' AND id != ? AND check_in < ? AND check_out > ?
         LIMIT 1`
      )
      .get(excludeBookingId, checkOut, checkIn);
  } else {
    bookingConflict = db
      .prepare(
        `SELECT id, booking_code, check_in, check_out FROM bookings
         WHERE status = 'confirmed' AND check_in < ? AND check_out > ?
         LIMIT 1`
      )
      .get(checkOut, checkIn);
  }

  if (bookingConflict) {
    return { conflict: true, type: "booking", ref: bookingConflict.booking_code };
  }

  const blockConflict = db
    .prepare(
      `SELECT id, start_date, end_date FROM blocked_dates
       WHERE start_date < ? AND end_date > ?
       LIMIT 1`
    )
    .get(checkOut, checkIn);

  if (blockConflict) {
    return { conflict: true, type: "blocked", ref: `${blockConflict.start_date}..${blockConflict.end_date}` };
  }

  return { conflict: false };
}

function purgeExpiredSessions(db) {
  db.prepare("DELETE FROM sessions WHERE expires_at <= ?").run(Date.now());
}

module.exports = {
  initDatabase,
  writeAuditLog,
  hasDateConflict,
  purgeExpiredSessions,
};
