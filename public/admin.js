"use strict";

let csrfToken = "";

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => [...document.querySelectorAll(sel)];

function formatIDR(n) {
  return `Rp ${Math.round(Number(n) || 0).toLocaleString("id-ID")}`;
}

function showMsg(id, text) {
  const el = $(id);
  el.textContent = text;
  el.hidden = !text;
}

async function apiFetch(url, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  if (csrfToken && ["POST", "PATCH", "PUT", "DELETE"].includes((options.method || "GET").toUpperCase())) {
    headers["X-CSRF-Token"] = csrfToken;
  }

  const res = await fetch(url, {
    credentials: "same-origin",
    ...options,
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  const data = await res.json().catch(() => ({ ok: false, error: "Respon server tidak valid." }));
  if (!res.ok) {
    const err = new Error(data.error || `Error ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return data;
}

function makeCell(text, className = "") {
  const td = document.createElement("td");
  if (className) td.className = className;
  td.textContent = text;
  return td;
}

function makeBadge(status) {
  const span = document.createElement("span");
  span.className = `badge badge-${status}`;
  span.textContent = status;
  return span;
}

function makeBtn(label, className, onClick) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = `btn btn-sm ${className}`;
  btn.textContent = label;
  btn.addEventListener("click", onClick);
  return btn;
}

function showLogin() {
  csrfToken = "";
  $("#login-view").hidden = false;
  $("#dashboard-view").hidden = true;
}

function showDashboard(username) {
  $("#admin-username").textContent = username;
  $("#login-view").hidden = true;
  $("#dashboard-view").hidden = false;
}

function renderBookings(bookings) {
  const tbody = $("#bookings-tbody");
  tbody.innerHTML = "";
  if (!bookings.length) {
    const tr = document.createElement("tr");
    const td = makeCell("Belum ada permintaan reservasi.", "muted");
    td.colSpan = 7;
    tr.appendChild(td);
    tbody.appendChild(tr);
    return;
  }

  for (const b of bookings) {
    const tr = document.createElement("tr");
    tr.appendChild(makeCell(b.booking_code));
    tr.appendChild(makeCell(`${b.check_in} → ${b.check_out} (${b.nights} mlm)`));
    tr.appendChild(makeCell(`${b.guests} org${b.guest_name ? ` • ${b.guest_name}` : ""}`));
    tr.appendChild(makeCell(formatIDR(b.total_idr)));
    tr.appendChild(makeCell(b.guest_contact || "-"));

    const statusTd = document.createElement("td");
    statusTd.appendChild(makeBadge(b.status));
    tr.appendChild(statusTd);

    const actionTd = document.createElement("td");
    const wrap = document.createElement("div");
    wrap.className = "row-actions";

    if (b.status !== "confirmed") {
      wrap.appendChild(makeBtn("Konfirmasi", "btn-primary", () => updateBookingStatus(b.id, "confirmed")));
    }
    if (b.status !== "cancelled") {
      wrap.appendChild(makeBtn("Batal", "btn-ghost", () => updateBookingStatus(b.id, "cancelled")));
    }
    wrap.appendChild(makeBtn("Hapus", "btn-danger-outline", () => deleteBooking(b.id, b.booking_code)));

    actionTd.appendChild(wrap);
    tr.appendChild(actionTd);
    tbody.appendChild(tr);
  }
}

function renderInquiries(inquiries) {
  const tbody = $("#inquiries-tbody");
  tbody.innerHTML = "";
  if (!inquiries.length) {
    const tr = document.createElement("tr");
    const td = makeCell("Belum ada pesan masuk.", "muted");
    td.colSpan = 6;
    tr.appendChild(td);
    tbody.appendChild(tr);
    return;
  }

  for (const item of inquiries) {
    const tr = document.createElement("tr");
    tr.appendChild(makeCell(item.created_at));
    tr.appendChild(makeCell(item.name));
    tr.appendChild(makeCell(item.contact));
    tr.appendChild(makeCell(item.message));

    const statusTd = document.createElement("td");
    statusTd.appendChild(makeBadge(item.status));
    tr.appendChild(statusTd);

    const actionTd = document.createElement("td");
    const wrap = document.createElement("div");
    wrap.className = "row-actions";
    if (item.status !== "replied") {
      wrap.appendChild(makeBtn("Sudah Dibalas", "btn-primary", () => updateInquiryStatus(item.id, "replied")));
    }
    if (item.status !== "archived") {
      wrap.appendChild(makeBtn("Arsip", "btn-ghost", () => updateInquiryStatus(item.id, "archived")));
    }
    wrap.appendChild(makeBtn("Hapus", "btn-danger-outline", () => deleteInquiry(item.id)));
    actionTd.appendChild(wrap);
    tr.appendChild(actionTd);
    tbody.appendChild(tr);
  }
}

function renderBlockedDates(items) {
  const tbody = $("#blocked-tbody");
  tbody.innerHTML = "";
  if (!items.length) {
    const tr = document.createElement("tr");
    const td = makeCell("Tidak ada tanggal yang diblokir.", "muted");
    td.colSpan = 4;
    tr.appendChild(td);
    tbody.appendChild(tr);
    return;
  }

  for (const item of items) {
    const tr = document.createElement("tr");
    tr.appendChild(makeCell(item.start_date));
    tr.appendChild(makeCell(item.end_date));
    tr.appendChild(makeCell(item.reason));
    const td = document.createElement("td");
    td.appendChild(makeBtn("Buka Blokir", "btn-danger-outline", () => deleteBlockedDate(item.id)));
    tr.appendChild(td);
    tbody.appendChild(tr);
  }
}

function renderAuditLogs(logs) {
  const list = $("#audit-list");
  list.innerHTML = "";
  for (const log of logs) {
    const div = document.createElement("div");
    div.className = "log-item";
    const strong = document.createElement("strong");
    strong.textContent = log.event_type;
    const meta = document.createElement("span");
    meta.textContent = ` • ${log.actor} • ${log.created_at}${log.detail ? ` — ${log.detail}` : ""}`;
    div.appendChild(strong);
    div.appendChild(meta);
    list.appendChild(div);
  }
}

async function loadDashboard() {
  showMsg("#dash-error", "");
  try {
    const data = await apiFetch("/api/admin/dashboard");
    $("#storage-ok").hidden = data.storageMode !== "neon-postgres";
    $("#storage-warning").hidden = data.storageMode !== "vercel-tmp-ephemeral";
    $("#stat-pending").textContent = String(data.stats.pendingBookings);
    $("#stat-confirmed").textContent = String(data.stats.confirmedBookings);
    $("#stat-inquiries").textContent = String(data.stats.newInquiries);
    $("#stat-blocked").textContent = String(data.stats.blockedRanges);

    renderBookings(data.bookings);
    renderInquiries(data.inquiries);
    renderBlockedDates(data.blockedDates);
    renderAuditLogs(data.auditLogs);
  } catch (err) {
    if (err.status === 401) {
      showLogin();
      return;
    }
    showMsg("#dash-error", err.message);
  }
}

async function updateBookingStatus(id, status) {
  showMsg("#dash-error", "");
  showMsg("#dash-success", "");
  try {
    await apiFetch(`/api/admin/bookings/${id}`, { method: "PATCH", body: { status } });
    showMsg("#dash-success", `Status booking diubah menjadi "${status}".`);
    await loadDashboard();
  } catch (err) {
    showMsg("#dash-error", err.message);
  }
}

async function deleteBooking(id, code) {
  if (!window.confirm(`Hapus permanen booking ${code}?`)) return;
  showMsg("#dash-error", "");
  try {
    await apiFetch(`/api/admin/bookings/${id}`, { method: "DELETE" });
    showMsg("#dash-success", `Booking ${code} dihapus.`);
    await loadDashboard();
  } catch (err) {
    showMsg("#dash-error", err.message);
  }
}

async function updateInquiryStatus(id, status) {
  showMsg("#dash-error", "");
  try {
    await apiFetch(`/api/admin/inquiries/${id}`, { method: "PATCH", body: { status } });
    await loadDashboard();
  } catch (err) {
    showMsg("#dash-error", err.message);
  }
}

async function deleteInquiry(id) {
  if (!window.confirm("Hapus pesan ini?")) return;
  showMsg("#dash-error", "");
  try {
    await apiFetch(`/api/admin/inquiries/${id}`, { method: "DELETE" });
    await loadDashboard();
  } catch (err) {
    showMsg("#dash-error", err.message);
  }
}

async function deleteBlockedDate(id) {
  showMsg("#dash-error", "");
  try {
    await apiFetch(`/api/admin/blocked-dates/${id}`, { method: "DELETE" });
    showMsg("#dash-success", "Tanggal berhasil dibuka kembali.");
    await loadDashboard();
  } catch (err) {
    showMsg("#dash-error", err.message);
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  // Tab switching
  $$(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      $$(".tab-btn").forEach((b) => b.classList.toggle("is-active", b === btn));
      const target = btn.dataset.tab;
      $$("[data-panel]").forEach((p) => {
        p.hidden = p.dataset.panel !== target;
      });
    });
  });

  // Login form
  $("#login-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    showMsg("#login-error", "");
    try {
      const data = await apiFetch("/api/admin/login", {
        method: "POST",
        body: {
          username: $("#login-username").value.trim(),
          password: $("#login-password").value,
        },
      });
      csrfToken = data.csrfToken;
      $("#login-password").value = "";
      showDashboard(data.username);
      await loadDashboard();
    } catch (err) {
      showMsg("#login-error", err.message);
    }
  });

  // Logout
  $("#btn-logout").addEventListener("click", async () => {
    try {
      await apiFetch("/api/admin/logout", { method: "POST" });
    } catch { /* ignore */ }
    showLogin();
  });

  $("#btn-refresh").addEventListener("click", loadDashboard);

  // Block dates
  $("#block-date-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    showMsg("#dash-error", "");
    showMsg("#dash-success", "");
    try {
      await apiFetch("/api/admin/blocked-dates", {
        method: "POST",
        body: {
          startDate: $("#block-start").value,
          endDate: $("#block-end").value,
          reason: $("#block-reason").value.trim(),
        },
      });
      $("#block-reason").value = "";
      showMsg("#dash-success", "Rentang tanggal berhasil diblokir.");
      await loadDashboard();
    } catch (err) {
      showMsg("#dash-error", err.message);
    }
  });

  // Change password
  $("#change-password-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    showMsg("#dash-error", "");
    showMsg("#dash-success", "");
    try {
      await apiFetch("/api/admin/change-password", {
        method: "POST",
        body: {
          currentPassword: $("#pw-current").value,
          newPassword: $("#pw-new").value,
        },
      });
      $("#pw-current").value = "";
      $("#pw-new").value = "";
      showMsg("#dash-success", "Password berhasil diganti. Sesi perangkat lain telah dicabut.");
      await loadDashboard();
    } catch (err) {
      showMsg("#dash-error", err.message);
    }
  });

  // Restore active session
  try {
    const me = await apiFetch("/api/admin/me");
    csrfToken = me.csrfToken;
    showDashboard(me.username);
    await loadDashboard();
  } catch {
    showLogin();
  }
});
