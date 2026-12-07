// ================= Gentle Hands shared logic =================
const USERS_KEY = "gh_users";
const SESSION_KEY = "gh_session";
const APPTS_KEY = "gh_appts";

// New sign-ups are USER. Only the admin account is ADMIN.
const NEW_ACCOUNT_ROLE = "USER";

// Must match the options in the booking form
const SERVICES = ["Preventive care", "Grooming", "Pet Vaccination", "General Check-up"];
const TIME_SLOTS = ["09:00", "10:00", "11:00", "13:00", "14:00", "15:00", "16:00"];

// Admin account. Log in with these to reach admin.html
const DEFAULT_ADMIN = { username: "admin", password: "admin123", role: "ADMIN", created: new Date().toISOString() };

// ---------- Storage ----------
function getUsers() {
  let u = JSON.parse(localStorage.getItem(USERS_KEY) || "null");
  if (!u) { u = [DEFAULT_ADMIN]; localStorage.setItem(USERS_KEY, JSON.stringify(u)); }
  return u;
}
function saveUsers(u) { localStorage.setItem(USERS_KEY, JSON.stringify(u)); }
function getAppts() { return JSON.parse(localStorage.getItem(APPTS_KEY) || "[]"); }
function saveAppts(a) { localStorage.setItem(APPTS_KEY, JSON.stringify(a)); }
function getSession() { return JSON.parse(localStorage.getItem(SESSION_KEY) || "null"); }
function setSession(s) { localStorage.setItem(SESSION_KEY, JSON.stringify(s)); }
function clearSession() { localStorage.removeItem(SESSION_KEY); }

// ---------- Routing ----------
function homeFor(role) { return role === "ADMIN" ? "admin.html" : "dashboard.html"; }

// Put this at the top of protected pages. wantRole: "ADMIN" or "USER"
function guard(wantRole) {
  const s = getSession();
  if (!s) { location.replace("login.html"); return null; }
  if (s.role !== wantRole) { location.replace(homeFor(s.role)); return null; }
  return s;
}

// ---------- Booking ----------
// A slot is taken when an active booking has the same service, date and time
function isTaken(service, date, time) {
  return getAppts().some(a => a.service === service && a.date === date && a.time === time && a.status !== "Cancelled");
}

function makeRef() {
  const d = new Date();
  const ymd = d.getFullYear() + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0");
  return "GH-" + ymd + "-" + Math.random().toString(36).substring(2, 6).toUpperCase();
}

function statusBadge(status) {
  if (status === "Done") return `<span class="badge badge-gh px-3 py-2">Done</span>`;
  if (status === "Cancelled") return `<span class="badge badge-unavailable px-3 py-2">Cancelled</span>`;
  return `<span class="badge badge-available px-3 py-2">Booked</span>`;
}

// ---------- Formatting ----------
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
function todayStr() {
  const d = new Date();
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}
function fmtDate(s) {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" });
}
function fmtTime(t) {
  let [h, m] = t.split(":").map(Number);
  const ap = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return h + ":" + String(m).padStart(2, "0") + " " + ap;
}

// ---------- Bootstrap alert messages ----------
function showMsg(id, text, type) {
  const el = document.getElementById(id);
  el.textContent = text;
  el.className = "alert mb-3 " + (type === "error" ? "alert-danger" : "alert-success");
}
function clearMsg(id) {
  const el = document.getElementById(id);
  el.className = "alert d-none mb-3";
  el.textContent = "";
}

// Create the admin account on first load
getUsers();