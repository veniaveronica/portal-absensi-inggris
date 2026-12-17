/* ============ PENGATURAN SISTEM ============ */
const CONFIG = {
  // Empty = demo mode (data saved in browser, login admin / admin).
  // Fill with Neon API URL, e.g. "/api" after deployment (see SETUP.md).
  API_URL: "/api",
  SCHOOL: "Teacher Portal",
  // Standard School Classes
  CLASSES: ["XA", "XB", "XC", "XD", "XIA", "XIB", "XIC", "XIIA", "XIIB", "XIIC"],
  // 10 School Learning Apps & Web Modules
  APPS: [
    {
      name: "1. Narrative Text",
      desc: "Interactive English Learning Media — Narrative Text stories, structures & fun quizzes.",
      url: "https://narrativetextlearn.netlify.app",
      shareUrl: "https://narrativetextlearn.netlify.app",
      icon: "bi-journal-richtext",
      tag: "Module 1",
      featured: true
    },
    {
      name: "2. Descriptive Text",
      desc: "Interactive English Learning Media — Descriptive Text identification & sensory details.",
      url: "https://descriptivetextlearn.netlify.app",
      shareUrl: "https://descriptivetextlearn.netlify.app",
      icon: "bi-card-text",
      tag: "Module 2",
      featured: true
    },
    {
      name: "3. Recount Text",
      desc: "Interactive English Learning Media — Recount Text personal experiences & past events.",
      url: "https://recounttextlearn.netlify.app",
      shareUrl: "https://recounttextlearn.netlify.app",
      icon: "bi-clock-history",
      tag: "Module 3",
      featured: true
    },
    {
      name: "4. Argumentative Text",
      desc: "Interactive English Learning Media — Argumentative Text claims, evidence & debates.",
      url: "https://argumentativelearn.netlify.app",
      shareUrl: "https://argumentativelearn.netlify.app",
      icon: "bi-chat-square-quote-fill",
      tag: "Module 4",
      featured: true
    },
    {
      name: "5. Procedure Text",
      desc: "Interactive English Learning Media — Procedure Text sequential steps & clear instructions.",
      url: "https://proseduretextlearn.netlify.app",
      shareUrl: "https://proseduretextlearn.netlify.app",
      icon: "bi-list-check",
      tag: "Module 5",
      featured: true
    },
    {
      name: "6. Hortatory Exposition",
      desc: "Interactive English Learning Media — Hortatory Exposition persuasion & recommendations.",
      url: "https://hortatory.netlify.app",
      shareUrl: "https://hortatory.netlify.app",
      icon: "bi-megaphone-fill",
      tag: "Module 6",
      featured: true
    },
    {
      name: "7. Report Text",
      desc: "Interactive English Learning Media — Report Text general classification & factual descriptions.",
      url: "https://reportlearn.netlify.app",
      shareUrl: "https://reportlearn.netlify.app",
      icon: "bi-file-earmark-text-fill",
      tag: "Module 7",
      featured: true
    },
    {
      name: "8. Exposition Text",
      desc: "Interactive English Learning Media — Exposition Text thesis, arguments & reiteration.",
      url: "https://expositiontextlearn.netlify.app",
      shareUrl: "https://expositiontextlearn.netlify.app",
      icon: "bi-lightbulb-fill",
      tag: "Module 8",
      featured: true
    },
    {
      name: "9. Discussion Text",
      desc: "Interactive English Learning Media — Discussion Text pros, cons & balanced viewpoints.",
      url: "https://discusslearn.netlify.app",
      shareUrl: "https://discusslearn.netlify.app",
      icon: "bi-people-fill",
      tag: "Module 9",
      featured: true
    },
    {
      name: "10. Listening & Dictation",
      desc: "Interactive English Listening & Writing — Short story videos & native audio conversations.",
      url: "https://listening-dictation-learn.netlify.app",
      shareUrl: "https://listening-dictation-learn.netlify.app",
      icon: "bi-headphones",
      tag: "Module 10",
      featured: true
    }
  ]
};

const STATUS = {
  H: { label: "Present", color: "var(--color-success)", bg: "var(--color-success-light)", icon: "bi-check-circle-fill" },
  I: { label: "Permit", color: "var(--color-accent)", bg: "var(--color-accent-light)", icon: "bi-info-circle-fill" },
  S: { label: "Sick", color: "var(--color-purple)", bg: "var(--color-purple-light)", icon: "bi-heart-pulse-fill" },
  A: { label: "Absent", color: "var(--color-danger)", bg: "var(--color-danger-light)", icon: "bi-x-circle-fill" }
};

/* ============ LAPISAN DATA & DEMO SEED ============ */
let token = "", teacher = "Miss Zeze";

const ls = {
  get(k, d) {
    try {
      const v = JSON.parse(localStorage.getItem(k));
      return v == null ? d : v;
    } catch (e) {
      return d;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch (e) {}
  }
};

// Ensure clean/empty student data on initialization in demo mode
function ensureDemoSeed() {
  const existing = localStorage.getItem("students");
  const hasSample = existing && (existing.includes("Aditya Pratama") || existing.includes('"8A"') || existing.includes('"8B"'));
  if (existing === null || hasSample) {
    ls.set("students", []);
    ls.set("att", {});
  }

  // Purge unwanted test classes like "11" and "12" from custom classes
  try {
    const custom = ls.get("custom_classes", []);
    if (Array.isArray(custom)) {
      const cleaned = custom.filter(c => c && c !== "11" && c !== "12");
      if (cleaned.length !== custom.length) {
        ls.set("custom_classes", cleaned);
      }
    }
    // Also remove any students saved with class "11" or "12"
    const students = ls.get("students", []);
    if (Array.isArray(students)) {
      const cleanedStudents = students.filter(s => s.class !== "11" && s.class !== "12");
      if (cleanedStudents.length !== students.length) {
        ls.set("students", cleanedStudents);
      }
    }
  } catch (err) {
    console.warn("Class purge error:", err);
  }
}
ensureDemoSeed();

async function api(action, d = {}) {
  if (!CONFIG.API_URL) return demo(action, d);
  const r = await fetch(CONFIG.API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
    body: JSON.stringify({ action, ...d })
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || "An error occurred on the server");
  return j;
}

function demo(action, d) {
  const st = ls.get("students", []);
  const att = ls.get("att", {});
  switch (action) {
    case "login":
      if (d.username === "admin" && d.password === "admin") {
        return { token: "demo", name: "Miss Zeze" };
      }
      throw new Error("Invalid username or password");
    case "students":
      return st.filter(s => !d.class || s.class === d.class).sort((a, b) => a.name.localeCompare(b.name));
    case "addStudent":
      st.push({ id: Date.now(), name: d.name, class: d.class });
      ls.set("students", st);
      return { ok: 1 };
    case "delStudent":
      ls.set("students", st.filter(s => s.id !== d.id));
      return { ok: 1 };
    case "clearStudents":
      ls.set("students", []);
      ls.set("att", {});
      return { ok: 1 };
    case "getAtt":
      return att[d.date] || {};
    case "saveAtt": {
      att[d.date] = att[d.date] || {};
      d.records.forEach(r => {
        att[d.date][r.student_id] = {
          status: r.status,
          note: (r.note || "").trim()
        };
      });
      ls.set("att", att);
      return { ok: 1 };
    }
    case "recap": {
      const out = st.filter(s => !d.class || s.class === d.class).map(s => ({
        id: s.id,
        name: s.name,
        class: s.class,
        H: 0, I: 0, S: 0, A: 0,
        notes: []
      }));
      for (const [date, m] of Object.entries(att)) {
        if (date.startsWith(d.month)) {
          for (const o of out) {
            const entry = m[o.id];
            const status = (typeof entry === "object" && entry !== null) ? entry.status : entry;
            const note = (typeof entry === "object" && entry !== null) ? entry.note : "";
            if (status && o[status] !== undefined) {
              o[status]++;
              if (note) {
                const dayPart = date.slice(8);
                o.notes.push(`${dayPart}: ${note} (${status})`);
              }
            }
          }
        }
      }
      return out;
    }
    case "submitListening": {
      const scores = ls.get("listening_scores", []);
      scores.unshift({
        id: Date.now(),
        student_name: d.student_name,
        student_class: d.student_class,
        student_nis: d.student_nis || "",
        topic_title: d.topic_title || "",
        lesson_title: d.lesson_title,
        score: Number(d.score) || 0,
        correct_count: Number(d.correct_count) || 0,
        total_count: Number(d.total_count) || 0,
        submitted_at: d.submitted_at || new Date().toISOString()
      });
      ls.set("listening_scores", scores.slice(0, 200));
      return { ok: 1 };
    }
    case "listeningScores": {
      const scores = ls.get("listening_scores", []);
      return d.class ? scores.filter(s => s.student_class === d.class) : scores;
    }
  }
}

/* ============ HELPERS ============ */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const today = () => new Date().toISOString().slice(0, 10);

function formatDateID(dateStr) {
  try {
    const d = new Date(dateStr + "T00:00:00");
    return d.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
  } catch (e) {
    return dateStr;
  }
}

function toast(msg, icon = "bi-check-circle-fill") {
  const e = $("#toast");
  $("#toastMsg").textContent = msg;
  e.querySelector("i").className = `bi ${icon}`;
  e.classList.add("show");
  clearTimeout(e._t);
  e._t = setTimeout(() => e.classList.remove("show"), 2500);
}

function addCustomClass(newClassStr) {
  if (!newClassStr) return null;
  const clean = newClassStr.trim().toUpperCase().replace(/\s+/g, "");
  if (!clean || clean === "11" || clean === "12") return null;
  const custom = (ls.get("custom_classes", []) || []).filter(c => c && c !== "11" && c !== "12");
  const base = CONFIG.CLASSES || [];
  if (!custom.includes(clean) && !base.includes(clean)) {
    custom.push(clean);
    ls.set("custom_classes", custom);
  }
  return clean;
}

function deleteCustomClass(classStr) {
  if (!classStr) return false;
  const clean = classStr.trim().toUpperCase().replace(/\s+/g, "");
  const custom = (ls.get("custom_classes", []) || []).filter(c => c && c !== "11" && c !== "12");
  const updated = custom.filter(c => c.toUpperCase() !== clean);
  ls.set("custom_classes", updated);
  return true;
}

async function classList() {
  const students = await api("students");
  const studentClasses = students.map(s => s.class).filter(c => c && c !== "11" && c !== "12");
  const rawCustom = ls.get("custom_classes", []) || [];
  const customClasses = rawCustom.filter(c => c && c !== "11" && c !== "12");
  if (rawCustom.length !== customClasses.length) {
    ls.set("custom_classes", customClasses);
  }
  const baseClasses = CONFIG.CLASSES || ["XA", "XB", "XC", "XD", "XIA", "XIB", "XIC", "XIIA", "XIIB", "XIIC"];
  const mergedBase = [...new Set([...baseClasses, ...customClasses])];
  const allUnique = [...new Set([...mergedBase, ...studentClasses])];
  return allUnique.sort((a, b) => {
    const idxA = mergedBase.indexOf(a);
    const idxB = mergedBase.indexOf(b);
    if (idxA !== -1 && idxB !== -1) return idxA - idxB;
    if (idxA !== -1) return -1;
    if (idxB !== -1) return 1;
    return a.localeCompare(b);
  });
}

function classSelect(id, list, val = "") {
  return `<select id="${id}">
    ${list.map(c => `<option value="${esc(c)}" ${c === val ? "selected" : ""}>Class ${esc(c)}</option>`).join("")}
  </select>`;
}

/* Format live English date on topbar */
function updateLiveDate() {
  const now = new Date();
  const str = now.toLocaleDateString("en-US", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
  const el = $("#currentDateStr");
  if (el) el.textContent = str;
}
updateLiveDate();

/* ============ LOGIN HANDLERS ============ */
if (CONFIG.SCHOOL) {
  document.title = `${CONFIG.SCHOOL} — Teacher Portal`;
  $("#schoolBrand").textContent = CONFIG.SCHOOL;
  $("#portalTitle").textContent = CONFIG.SCHOOL;
}

if (CONFIG.API_URL) {
  $("#demoBanner").style.display = "none";
  if ($("#envBadge")) {
    $("#envBadge").innerHTML = `<i class="bi bi-cloud-check-fill" style="color:var(--color-primary);font-size:0.75rem;"></i> Neon DB`;
    $("#envBadge").className = "badge-soft badge-pink";
    $("#envBadge").style.display = "inline-flex";
  }
} else {
  $("#btnFillDemo").onclick = () => {
    $("#lu").value = "admin";
    $("#lp").value = "admin";
    $("#loginAlert").style.display = "none";
  };
}

// Toggle password visibility
$("#togglePw").onclick = () => {
  const p = $("#lp");
  const isPw = p.type === "password";
  p.type = isPw ? "text" : "password";
  $("#togglePw").innerHTML = isPw ? `<i class="bi bi-eye-slash"></i>` : `<i class="bi bi-eye"></i>`;
};

$("#lf").onsubmit = async e => {
  e.preventDefault();
  const alertBox = $("#loginAlert");
  const errSpan = $("#lerr");
  alertBox.style.display = "none";

  try {
    const r = await api("login", {
      username: $("#lu").value.trim(),
      password: $("#lp").value
    });
    token = r.token;
    teacher = r.name || "Miss Zeze";

    // Set user UI
    $("#uName").textContent = teacher;
    $("#uAvatar").textContent = teacher.charAt(0).toUpperCase();

    $("#login").style.display = "none";
    $("#app").style.display = "grid";

    buildNav();
    go("home");
    toast(`Welcome back, ${teacher}!`, "bi-emoji-smile-fill");
  } catch (err) {
    errSpan.textContent = err.message || "Sign in failed";
    alertBox.style.display = "flex";
  }
};

/* Logout */
$("#btnOut").onclick = () => {
  if (confirm("Are you sure you want to sign out?")) {
    location.reload();
  }
};

/* Mobile sidebar drawer */
$("#mobileToggle").onclick = () => {
  $("#sidebar").classList.toggle("open");
  $("#sidebarOverlay").classList.toggle("open");
};
$("#sidebarOverlay").onclick = () => {
  $("#sidebar").classList.remove("open");
  $("#sidebarOverlay").classList.remove("open");
};

/* ============ NAVIGATION ============ */
const MAIN_PAGES = [
  { key: "home", label: "Dashboard", icon: "bi-grid-1x2-fill" },
  { key: "absensi", label: "Daily Attendance", icon: "bi-check2-circle" },
  { key: "rekap", label: "Attendance Recap", icon: "bi-calendar3-range-fill" },
  { key: "siswa", label: "Students", icon: "bi-people-fill" },
  { key: "listening", label: "Listening Scores", icon: "bi-headphones" }
];

function buildNav() {
  const nav = $("#sidebarNav");
  let html = `<div class="nav-section-label">Main Menu</div>`;

  MAIN_PAGES.forEach(p => {
    html += `
      <div class="nav-item" data-p="${p.key}">
        <i class="bi ${p.icon}"></i>
        <span>${p.label}</span>
      </div>`;
  });

  html += `<div class="nav-section-label" style="margin-top:0.75rem;">Learning Apps & Modules</div>`;

  CONFIG.APPS.forEach((a, i) => {
    const icon = a.icon || "bi-app-indicator";
    html += `
      <div class="nav-item" data-p="app${i}">
        <i class="bi ${icon}"></i>
        <span>${esc(a.name)}</span>
      </div>`;
  });

  nav.innerHTML = html;

  nav.onclick = e => {
    const item = e.target.closest(".nav-item");
    if (!item) return;
    const p = item.dataset.p;
    if (p) {
      go(p);
      // Close mobile drawer if open
      $("#sidebar").classList.remove("open");
      $("#sidebarOverlay").classList.remove("open");
    }
  };
}

let activePage = "home";

function go(p) {
  activePage = p;
  document.querySelectorAll(".sidebar-nav .nav-item").forEach(el => {
    el.classList.toggle("active", el.dataset.p === p);
  });

  if (p.startsWith("app")) {
    const idx = parseInt(p.slice(3), 10);
    viewApp(idx);
    return;
  }

  const routes = {
    home: viewHome,
    absensi: viewAbsensi,
    rekap: viewRekap,
    siswa: viewSiswa,
    listening: viewListeningScores
  };

  if (routes[p]) routes[p]();
}

function setTopbar(title, subtitle) {
  $("#topbarTitle").textContent = title;
  $("#topbarSubtitle").textContent = subtitle;
}

/* ===========================================================
   PAGE 1: DASHBOARD (HOME)
   =========================================================== */
async function viewHome() {
  setTopbar("Dashboard", "Academic overview and quick access to learning media");
  $("#main").onclick = null;

  // Load live stats
  const students = await api("students");
  const todayAtt = await api("getAtt", { date: today() });
  const totalStudents = students.length;

  let hadirToday = 0;
  let izinSakitToday = 0;
  Object.values(todayAtt).forEach(s => {
    const status = (typeof s === "object" && s !== null) ? s.status : s;
    if (status === "H") hadirToday++;
    if (status === "I" || status === "S") izinSakitToday++;
  });

  const attendanceRate = totalStudents > 0 ? Math.round((hadirToday / totalStudents) * 100) : 0;

  $("#main").innerHTML = `
    <!-- Hero Banner -->
    <div class="hero-banner">
      <div class="hero-banner-content">
        <span class="badge-soft badge-pink" style="margin-bottom:0.75rem;">
          <i class="bi bi-stars"></i> Welcome Back
        </span>
        <h2>Hello, ${esc(teacher || "Miss Zeze")}! 👋</h2>
        <p>Ready to teach today? Record student attendance quickly and manage your classroom with ease.</p>
        <div class="hero-banner-btns">
          <button class="btn-banner-pri" id="btnHeroAbsensi">
            <i class="bi bi-check-circle-fill"></i> Take Attendance Today
          </button>
        </div>
      </div>
    </div>

    <!-- Quick Stats Grid -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="icon-box pink"><i class="bi bi-people-fill"></i></div>
        <div>
          <div class="stat-card-val">${totalStudents}</div>
          <div class="stat-card-label">Total Registered Students</div>
        </div>
      </div>

      <div class="stat-card">
        <div class="icon-box green"><i class="bi bi-person-check-fill"></i></div>
        <div>
          <div class="stat-card-val">${hadirToday} <span style="font-size:0.9rem;font-weight:600;color:var(--color-text-muted)">/ ${totalStudents}</span></div>
          <div class="stat-card-label">Present Today (${attendanceRate}%)</div>
        </div>
      </div>

      <div class="stat-card">
        <div class="icon-box orange"><i class="bi bi-envelope-paper-fill"></i></div>
        <div>
          <div class="stat-card-val">${izinSakitToday}</div>
          <div class="stat-card-label">Permit & Sick Today</div>
        </div>
      </div>

      <div class="stat-card">
        <div class="icon-box purple"><i class="bi bi-collection-play-fill"></i></div>
        <div>
          <div class="stat-card-val">${CONFIG.APPS.length}</div>
          <div class="stat-card-label">Learning Apps & Modules</div>
        </div>
      </div>
    </div>

    <!-- Section: Media & Modul Pembelajaran -->
    <div class="section-title-wrap">
      <h3 class="section-title"><i class="bi bi-grid-fill" style="color:var(--color-primary)"></i> Learning Apps & Web Modules</h3>
      <span class="badge-soft badge-pink">${CONFIG.APPS.length} Integrated Modules</span>
    </div>

    <div class="apps-grid">
      ${CONFIG.APPS.map((a, i) => `
        <div class="app-card ${a.featured ? "featured" : ""}" data-appid="${i}">
          <div class="app-card-top">
            <div class="icon-box ${i % 2 === 0 ? "pink" : "purple"}">
              <i class="bi ${a.icon || "bi-globe"}"></i>
            </div>
          </div>
          <div class="app-card-title">${esc(a.name)}</div>
          <div class="app-card-desc">${esc(a.desc)}</div>
          <div class="app-card-foot">
            <span>Open Module <i class="bi bi-arrow-right-short"></i></span>
            <small style="color:var(--color-text-muted)">Ready</small>
          </div>
        </div>
      `).join("")}
    </div>
  `;

  // Attach click handlers
  $("#btnHeroAbsensi").onclick = () => go("absensi");

  document.querySelectorAll(".app-card").forEach(c => {
    c.onclick = () => go(`app${c.dataset.appid}`);
  });
}

/* ===========================================================
   PAGE 2: DAILY ATTENDANCE
   =========================================================== */
async function viewAbsensi() {
  setTopbar("Daily Attendance", "Mark and save student attendance by class");
  $("#main").onclick = null;

  const cls = await classList();

  $("#main").innerHTML = `
    <!-- Filter Card -->
    <div class="filter-bar">
      <div class="filter-group">
        <div style="display:flex; align-items:center; gap:0.5rem;">
          <i class="bi bi-funnel-fill" style="color:var(--color-primary)"></i>
          ${classSelect("clFilter", cls)}
        </div>
        <div style="display:flex; align-items:center; gap:0.5rem;">
          <i class="bi bi-calendar-event" style="color:var(--color-primary)"></i>
          <input type="date" id="dtFilter" value="${today()}">
        </div>
      </div>

      <div class="filter-group">
        <button class="btn btn-outline" id="btnMarkAllH">
          <i class="bi bi-check-all"></i> Mark All Present
        </button>
        <button class="btn btn-primary" id="btnSaveAtt">
          <i class="bi bi-floppy-fill"></i> Save Attendance
        </button>
      </div>
    </div>

    <!-- Live Counter Summary -->
    <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:0.75rem; margin-bottom:1rem;">
      <div class="counter-pills" id="counterPills">
        <span class="counter-pill H"><i class="bi bi-check-circle-fill"></i> Present: <b id="cntH">0</b></span>
        <span class="counter-pill I"><i class="bi bi-info-circle-fill"></i> Permit: <b id="cntI">0</b></span>
        <span class="counter-pill S"><i class="bi bi-heart-pulse-fill"></i> Sick: <b id="cntS">0</b></span>
        <span class="counter-pill A"><i class="bi bi-x-circle-fill"></i> Absent: <b id="cntA">0</b></span>
        <span class="counter-pill" style="background:#e2e8f0; color:#475569"><i class="bi bi-dash-circle"></i> Unmarked: <b id="cntUn">0</b></span>
      </div>
      <div style="font-size:0.85rem; color:var(--color-text-muted);" id="attDateLabel">
        ${formatDateID(today())}
      </div>
    </div>

    <!-- Student Attendance List -->
    <div class="att-list" id="studentAttList">
      <div class="card" style="text-align:center; padding:2rem; color:var(--color-text-muted);">
        <i class="bi bi-arrow-repeat" style="font-size:1.5rem; display:inline-block; animation:spin 1s linear infinite;"></i>
        <p style="margin-top:0.5rem;">Loading student list...</p>
      </div>
    </div>
  `;

  let students = [];
  let marks = {};
  let notes = {};

  function updateCounters() {
    let h = 0, i = 0, s = 0, a = 0, un = 0;
    students.forEach(st => {
      const stt = marks[st.id];
      if (stt === "H") h++;
      else if (stt === "I") i++;
      else if (stt === "S") s++;
      else if (stt === "A") a++;
      else un++;
    });
    $("#cntH").textContent = h;
    $("#cntI").textContent = i;
    $("#cntS").textContent = s;
    $("#cntA").textContent = a;
    $("#cntUn").textContent = un;
  }

  function renderList() {
    const list = $("#studentAttList");
    if (!students.length) {
      list.innerHTML = `
        <div class="card" style="text-align:center; padding:3rem 1.5rem;">
          <div class="icon-box pink" style="margin:0 auto 1rem; width:52px; height:52px; font-size:1.5rem;"><i class="bi bi-people"></i></div>
          <h4 style="font-weight:700;">No students found in this class</h4>
          <p style="color:var(--color-text-muted); font-size:0.88rem; max-width:400px; margin:0 auto 1.25rem;">
            Please select another class or add new students via the Students menu.
          </p>
          <button class="btn btn-primary" onclick="go('siswa')">
            <i class="bi bi-plus-circle-fill"></i> Add Student Now
          </button>
        </div>`;
      updateCounters();
      return;
    }

    list.innerHTML = students.map(s => {
      const currentStatus = marks[s.id] || "";
      const currentNote = notes[s.id] || "";
      const initials = s.name.split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase();
      return `
        <div class="att-row" data-sid="${s.id}">
          <div class="att-student">
            <div class="student-avatar">${initials}</div>
            <div>
              <div class="student-name">${esc(s.name)}</div>
              <span class="student-class-badge"><i class="bi bi-mortarboard" style="font-size:0.65rem"></i> Class ${esc(s.class)}</span>
            </div>
          </div>
          <div class="att-actions-wrap">
            <div class="seg-att" data-id="${s.id}">
              <button class="seg-btn ${currentStatus === "H" ? "on" : ""}" data-s="H" title="Present (Hadir)">Present</button>
              <button class="seg-btn ${currentStatus === "I" ? "on" : ""}" data-s="I" title="Permit (Izin)">Permit</button>
              <button class="seg-btn ${currentStatus === "S" ? "on" : ""}" data-s="S" title="Sick (Sakit)">Sick</button>
              <button class="seg-btn ${currentStatus === "A" ? "on" : ""}" data-s="A" title="Absent (Alpa)">Absent</button>
            </div>
            <div class="att-note-box">
              <i class="bi bi-pencil-square" style="color:var(--color-primary); font-size:0.85rem;"></i>
              <input type="text" class="att-note-input" data-nid="${s.id}" value="${esc(currentNote)}" placeholder="Keterangan / Notes..." title="Catatan keterangan (surat dokter, izin acara, terlambat, dll)">
            </div>
          </div>
        </div>
      `;
    }).join("");

    updateCounters();
  }

  const loadData = async () => {
    const selClass = $("#clFilter").value;
    const selDate = $("#dtFilter").value;
    $("#attDateLabel").textContent = formatDateID(selDate);

    students = await api("students", { class: selClass });
    const rawAtt = await api("getAtt", { date: selDate });
    marks = {};
    notes = {};
    Object.entries(rawAtt).forEach(([id, val]) => {
      if (typeof val === "object" && val !== null) {
        marks[id] = val.status || "";
        notes[id] = val.note || "";
      } else {
        marks[id] = String(val || "");
        notes[id] = "";
      }
    });
    renderList();
  };

  $("#clFilter").onchange = loadData;
  $("#dtFilter").onchange = loadData;

  // Toggle status button click
  $("#studentAttList").onclick = e => {
    const btn = e.target.closest(".seg-btn");
    if (!btn) return;
    const sid = btn.parentNode.dataset.id;
    const val = btn.dataset.s;

    marks[sid] = (marks[sid] === val) ? "" : val;
    btn.parentNode.querySelectorAll(".seg-btn").forEach(b => {
      b.classList.toggle("on", b.dataset.s === marks[sid]);
    });
    updateCounters();
  };

  // Input notes handler
  $("#studentAttList").oninput = e => {
    const inp = e.target.closest(".att-note-input");
    if (!inp) return;
    const sid = inp.dataset.nid;
    notes[sid] = inp.value;
  };

  // Mark all present
  $("#btnMarkAllH").onclick = () => {
    if (!students.length) return;
    students.forEach(s => { marks[s.id] = "H"; });
    renderList();
    toast("All students marked as Present!", "bi-check-all");
  };

  // Save attendance
  $("#btnSaveAtt").onclick = async () => {
    const dateVal = $("#dtFilter").value;
    const records = students
      .filter(s => marks[s.id] || (notes[s.id] && notes[s.id].trim()))
      .map(s => ({
        student_id: s.id,
        status: marks[s.id] || "H",
        note: (notes[s.id] || "").trim()
      }));

    try {
      await api("saveAtt", { date: dateVal, records });
      toast("Attendance & notes saved successfully!", "bi-floppy-fill");
    } catch (err) {
      toast(err.message || "Failed to save attendance", "bi-exclamation-octagon-fill");
    }
  };

  await loadData();
}

/* ===========================================================
   EXCEL RECAP EXPORTER
   =========================================================== */
function exportToExcel(rows, selClass, selMonth) {
  if (!rows || !rows.length) {
    toast("No attendance data to export", "bi-exclamation-triangle");
    return;
  }

  let monthLabel = selMonth;
  try {
    const parts = selMonth.split("-");
    const d = new Date(Number(parts[0]), Number(parts[1]) - 1, 1);
    monthLabel = d.toLocaleDateString("id-ID", { month: "long", year: "numeric" });
  } catch (e) {}

  const classLabel = selClass ? `Kelas ${selClass}` : "Semua Kelas";
  const nowStr = new Date().toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  let sumH = 0, sumI = 0, sumS = 0, sumA = 0;
  rows.forEach(r => {
    sumH += (r.H || 0);
    sumI += (r.I || 0);
    sumS += (r.S || 0);
    sumA += (r.A || 0);
  });
  const totalDaysAll = sumH + sumI + sumS + sumA;
  const overallPct = totalDaysAll > 0 ? Math.round((sumH / totalDaysAll) * 100) : 0;

  const tableRows = rows.map((r, idx) => {
    const totalDays = (r.H + r.I + r.S + r.A);
    const pct = totalDays > 0 ? Math.round((r.H / totalDays) * 100) : 0;
    const bgRow = (idx % 2 === 0) ? "#ffffff" : "#f8fafc";
    const notesStr = (r.notes && r.notes.length) ? r.notes.join("; ") : "-";
    return `
      <tr style="background-color:${bgRow};">
        <td style="text-align:center; border:1px solid #94a3b8; padding:6px 4px; font-size:10pt;">${idx + 1}</td>
        <td style="text-align:left; border:1px solid #94a3b8; padding:6px 8px; font-size:10pt; font-weight:600; color:#0f172a;">${esc(r.name)}</td>
        <td style="text-align:center; border:1px solid #94a3b8; padding:6px 4px; font-size:10pt;">${esc(r.class || selClass || "-")}</td>
        <td style="text-align:center; border:1px solid #94a3b8; padding:6px 4px; font-size:10pt; font-weight:bold;">${r.H}</td>
        <td style="text-align:center; border:1px solid #94a3b8; padding:6px 4px; font-size:10pt; font-weight:bold;">${r.I}</td>
        <td style="text-align:center; border:1px solid #94a3b8; padding:6px 4px; font-size:10pt; font-weight:bold;">${r.S}</td>
        <td style="text-align:center; border:1px solid #94a3b8; padding:6px 4px; font-size:10pt; font-weight:bold;">${r.A}</td>
        <td style="text-align:center; border:1px solid #94a3b8; padding:6px 4px; font-size:10pt; font-weight:bold;">${totalDays}</td>
        <td style="text-align:center; border:1px solid #94a3b8; padding:6px 4px; font-size:10pt; font-weight:bold; color:#1e3a8a;">${pct}%</td>
        <td style="text-align:left; border:1px solid #94a3b8; padding:6px 8px; font-size:9.5pt; color:#334155;">${esc(notesStr)}</td>
      </tr>
    `;
  }).join("");

  const excelContent = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office"
          xmlns:x="urn:schemas-microsoft-com:office:excel"
          xmlns="http://www.w3.org/TR/REC-html40">
    <head>
      <meta http-equiv="content-type" content="application/vnd.ms-excel; charset=UTF-8">
      <!--[if gte mso 9]>
      <xml>
        <x:ExcelWorkbook>
          <x:ExcelWorksheets>
            <x:ExcelWorksheet>
              <x:Name>Rekap Presensi</x:Name>
              <x:WorksheetOptions>
                <x:DisplayGridlines/>
              </x:WorksheetOptions>
            </x:ExcelWorksheet>
          </x:ExcelWorksheets>
        </x:ExcelWorkbook>
      </xml>
      <![endif]-->
      <style>
        body { font-family: 'Calibri', 'Segoe UI', Arial, sans-serif; font-size: 11pt; color: #000000; }
        table { border-collapse: collapse; width: 100%; }
        th { font-family: 'Calibri', 'Segoe UI', Arial, sans-serif; font-weight: bold; border: 1px solid #0f172a; padding: 7px 4px; font-size: 10pt; }
        td { font-family: 'Calibri', 'Segoe UI', Arial, sans-serif; border: 1px solid #94a3b8; padding: 6px 6px; font-size: 10pt; }
      </style>
    </head>
    <body>
      <table>
        <!-- KOP LAPORAN FORMAL -->
        <tr>
          <td colspan="10" style="border:none; text-align:center; font-size:15pt; font-weight:bold; color:#0f172a; padding:4px 0;">
            LAPORAN REKAPITULASI PRESENSI SISWA
          </td>
        </tr>
        <tr>
          <td colspan="10" style="border:none; text-align:center; font-size:11pt; font-weight:bold; color:#1e3a8a; padding:2px 0;">
            ${esc(CONFIG.SCHOOL || "SEKOLAH").toUpperCase()}
          </td>
        </tr>
        <tr>
          <td colspan="10" style="border:none; text-align:center; font-size:10pt; color:#475569; padding-bottom:6px;">
            Tahun Ajaran 2026/2027
          </td>
        </tr>
        <tr>
          <td colspan="10" style="border:none; border-bottom:2px solid #0f172a; height:2px; padding:0;"></td>
        </tr>
        <tr><td colspan="10" style="border:none;" height="10"></td></tr>

        <!-- INFORMASI / METADATA DOKUMEN -->
        <tr>
          <td colspan="2" style="background:#f1f5f9; font-weight:bold; border:1px solid #cbd5e1; font-size:9.5pt;">Kelas:</td>
          <td colspan="3" style="font-weight:bold; color:#0f172a; border:1px solid #cbd5e1; font-size:9.5pt;">${esc(classLabel)}</td>
          <td colspan="2" style="background:#f1f5f9; font-weight:bold; border:1px solid #cbd5e1; font-size:9.5pt;">Periode / Bulan:</td>
          <td colspan="3" style="font-weight:bold; color:#0f172a; border:1px solid #cbd5e1; font-size:9.5pt;">${esc(monthLabel)}</td>
        </tr>
        <tr>
          <td colspan="2" style="background:#f1f5f9; font-weight:bold; border:1px solid #cbd5e1; font-size:9.5pt;">Guru Pengajar:</td>
          <td colspan="3" style="border:1px solid #cbd5e1; font-size:9.5pt;">${esc(teacher || "Miss Zeze")}</td>
          <td colspan="2" style="background:#f1f5f9; font-weight:bold; border:1px solid #cbd5e1; font-size:9.5pt;">Tanggal Cetak:</td>
          <td colspan="3" style="border:1px solid #cbd5e1; font-size:9.5pt;">${esc(nowStr)}</td>
        </tr>
        <tr><td colspan="10" style="border:none;" height="12"></td></tr>

        <!-- REKAPITULASI STATISTIK KELAS -->
        <tr>
          <td colspan="10" style="background:#1e293b; color:#ffffff; font-weight:bold; text-align:center; border:1px solid #0f172a; font-size:10pt; padding:6px;">
            RINGKASAN STATISTIK KEHADIRAN KELAS
          </td>
        </tr>
        <tr style="text-align:center; font-weight:bold;">
          <td colspan="2" style="background:#f1f5f9; border:1px solid #94a3b8; font-size:9.5pt;">TOTAL SISWA</td>
          <td style="background:#f1f5f9; border:1px solid #94a3b8; font-size:9.5pt;">HADIR (H)</td>
          <td style="background:#f1f5f9; border:1px solid #94a3b8; font-size:9.5pt;">IZIN (I)</td>
          <td style="background:#f1f5f9; border:1px solid #94a3b8; font-size:9.5pt;">SAKIT (S)</td>
          <td style="background:#f1f5f9; border:1px solid #94a3b8; font-size:9.5pt;">ALPA (A)</td>
          <td colspan="2" style="background:#f1f5f9; border:1px solid #94a3b8; font-size:9.5pt;">TOTAL PERTEMUAN</td>
          <td colspan="2" style="background:#f1f5f9; border:1px solid #94a3b8; font-size:9.5pt;">RATA-RATA KEHADIRAN</td>
        </tr>
        <tr style="text-align:center; font-weight:bold; font-size:11pt;">
          <td colspan="2" style="border:1px solid #94a3b8; background:#ffffff;">${rows.length} Siswa</td>
          <td style="border:1px solid #94a3b8; background:#ffffff; color:#15803d;">${sumH}</td>
          <td style="border:1px solid #94a3b8; background:#ffffff; color:#b45309;">${sumI}</td>
          <td style="border:1px solid #94a3b8; background:#ffffff; color:#6d28d9;">${sumS}</td>
          <td style="border:1px solid #94a3b8; background:#ffffff; color:#b91c1c;">${sumA}</td>
          <td colspan="2" style="border:1px solid #94a3b8; background:#ffffff;">${totalDaysAll}</td>
          <td colspan="2" style="border:1px solid #94a3b8; background:#ffffff; color:#1e3a8a;">${overallPct}%</td>
        </tr>
        <tr><td colspan="10" style="border:none;" height="14"></td></tr>

        <!-- HEADER TABEL UTAMA -->
        <thead>
          <tr style="background:#1e3a8a; color:#ffffff;">
            <th style="width:40px; background:#1e3a8a; color:#ffffff; font-weight:bold; text-align:center; border:1px solid #0f172a;">NO</th>
            <th style="width:230px; background:#1e3a8a; color:#ffffff; font-weight:bold; text-align:left; border:1px solid #0f172a; padding-left:8px;">NAMA LENGKAP SISWA</th>
            <th style="width:85px; background:#1e3a8a; color:#ffffff; font-weight:bold; text-align:center; border:1px solid #0f172a;">KELAS</th>
            <th style="width:75px; background:#1e3a8a; color:#ffffff; font-weight:bold; text-align:center; border:1px solid #0f172a;">HADIR (H)</th>
            <th style="width:75px; background:#1e3a8a; color:#ffffff; font-weight:bold; text-align:center; border:1px solid #0f172a;">IZIN (I)</th>
            <th style="width:75px; background:#1e3a8a; color:#ffffff; font-weight:bold; text-align:center; border:1px solid #0f172a;">SAKIT (S)</th>
            <th style="width:75px; background:#1e3a8a; color:#ffffff; font-weight:bold; text-align:center; border:1px solid #0f172a;">ALPA (A)</th>
            <th style="width:90px; background:#1e3a8a; color:#ffffff; font-weight:bold; text-align:center; border:1px solid #0f172a;">TOTAL</th>
            <th style="width:110px; background:#1e3a8a; color:#ffffff; font-weight:bold; text-align:center; border:1px solid #0f172a;">PERSENTASE</th>
            <th style="width:230px; background:#1e3a8a; color:#ffffff; font-weight:bold; text-align:left; border:1px solid #0f172a; padding-left:8px;">CATATAN / KETERANGAN</th>
          </tr>
        </thead>
        <tbody>
          ${tableRows}
        </tbody>
        <tfoot>
          <tr style="background:#e2e8f0; font-weight:bold;">
            <td colspan="3" style="text-align:center; font-weight:bold; border:1px solid #475569; padding:8px; font-size:10pt;">JUMLAH TOTAL KESELURUHAN</td>
            <td style="text-align:center; font-weight:bold; border:1px solid #475569; font-size:10.5pt; color:#15803d;">${sumH}</td>
            <td style="text-align:center; font-weight:bold; border:1px solid #475569; font-size:10.5pt; color:#b45309;">${sumI}</td>
            <td style="text-align:center; font-weight:bold; border:1px solid #475569; font-size:10.5pt; color:#6d28d9;">${sumS}</td>
            <td style="text-align:center; font-weight:bold; border:1px solid #475569; font-size:10.5pt; color:#b91c1c;">${sumA}</td>
            <td style="text-align:center; font-weight:bold; border:1px solid #475569; font-size:10.5pt;">${totalDaysAll}</td>
            <td style="text-align:center; font-weight:bold; border:1px solid #475569; font-size:10.5pt; color:#1e3a8a;">${overallPct}%</td>
            <td style="border:1px solid #475569; font-size:9.5pt; text-align:center; color:#64748b;">-</td>
          </tr>
          <tr><td colspan="10" style="border:none;" height="26"></td></tr>

          <!-- TANDA TANGAN FORMAL PENGESAHAN -->
          <tr>
            <td colspan="3" style="border:none; text-align:center; font-size:10pt;">
              Mengetahui,<br>
              <b>Kepala Sekolah</b><br><br><br><br><br>
              <b><u>( ___________________________ )</u></b><br>
              NIP. ....................................................
            </td>
            <td colspan="4" style="border:none;"></td>
            <td colspan="3" style="border:none; text-align:center; font-size:10pt;">
              Guru Mata Pelajaran,<br><br><br><br><br>
              <b><u>( ${esc(teacher || "Miss Zeze")} )</u></b><br>
              NIP. ....................................................
            </td>
          </tr>
        </tfoot>
      </table>
    </body>
    </html>
  `;

  const blob = new Blob(["\ufeff", excelContent], { type: "application/vnd.ms-excel;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const cleanClass = (selClass || "Semua_Kelas").replace(/[^a-zA-Z0-9_-]/g, "_");
  a.href = url;
  a.download = `Laporan_Rekap_Presensi_${cleanClass}_${selMonth}.xls`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  toast("Excel recap downloaded successfully!", "bi-file-earmark-excel-fill");
}

/* ===========================================================
   PAGE 3: ATTENDANCE RECAP
   =========================================================== */
async function viewRekap() {
  setTopbar("Attendance Recap", "Monthly student attendance report & export recap");
  $("#main").onclick = null;

  const cls = await classList();
  const currentMonth = today().slice(0, 7);

  let currentRekapRows = [];
  let currentRekapClass = "";
  let currentRekapMonth = "";

  $("#main").innerHTML = `
    <!-- Filter Bar -->
    <div class="filter-bar">
      <div class="filter-group">
        <div style="display:flex; align-items:center; gap:0.5rem;">
          <i class="bi bi-funnel-fill" style="color:var(--color-primary)"></i>
          ${classSelect("clRekap", cls)}
        </div>
        <div style="display:flex; align-items:center; gap:0.5rem;">
          <i class="bi bi-calendar-month" style="color:var(--color-primary)"></i>
          <input type="month" id="moRekap" value="${currentMonth}">
        </div>
      </div>
      <div class="filter-group">
        <button class="btn btn-excel" id="btnExportExcel" title="Unduh rekap presensi dalam format Excel">
          <i class="bi bi-file-earmark-excel-fill" style="color:#059669; font-size:1.05rem;"></i> Export Excel (.xls)
        </button>
      </div>
    </div>

    <!-- Summary KPI Cards -->
    <div class="stats-grid" id="rekapKpis" style="margin-bottom:1.35rem;">
      <!-- Populated dynamically -->
    </div>

    <!-- Table Rekap -->
    <div class="table-card" id="rekapTableWrap">
      <div class="card" style="text-align:center; padding:2rem; color:var(--color-text-muted);">
        <i class="bi bi-arrow-repeat" style="font-size:1.5rem; display:inline-block; animation:spin 1s linear infinite;"></i>
        <p style="margin-top:0.5rem;">Loading attendance recap...</p>
      </div>
    </div>
  `;

  const loadRekap = async () => {
    const selClass = $("#clRekap").value;
    const selMonth = $("#moRekap").value;

    const rows = await api("recap", { class: selClass, month: selMonth });
    currentRekapRows = rows;
    currentRekapClass = selClass;
    currentRekapMonth = selMonth;

    const wrap = $("#rekapTableWrap");
    const kpiWrap = $("#rekapKpis");

    if (!rows.length) {
      kpiWrap.innerHTML = "";
      wrap.innerHTML = `
        <div style="text-align:center; padding:3.5rem 1.5rem;">
          <div class="icon-box orange" style="margin:0 auto 1rem; width:52px; height:52px; font-size:1.5rem;"><i class="bi bi-inbox"></i></div>
          <h4 style="font-weight:700;">No data available for this period</h4>
          <p style="color:var(--color-text-muted); font-size:0.88rem;">Select another class or month to view attendance recap.</p>
        </div>`;
      return;
    }

    // Calculate totals
    let sumH = 0, sumI = 0, sumS = 0, sumA = 0;
    rows.forEach(r => {
      sumH += (r.H || 0);
      sumI += (r.I || 0);
      sumS += (r.S || 0);
      sumA += (r.A || 0);
    });
    const totalRecords = sumH + sumI + sumS + sumA;
    const avgAttendance = totalRecords > 0 ? Math.round((sumH / totalRecords) * 100) : 0;

    kpiWrap.innerHTML = `
      <div class="stat-card">
        <div class="icon-box green"><i class="bi bi-check-circle-fill"></i></div>
        <div>
          <div class="stat-card-val">${sumH}</div>
          <div class="stat-card-label">Total Present (P)</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="icon-box orange"><i class="bi bi-info-circle-fill"></i></div>
        <div>
          <div class="stat-card-val">${sumI}</div>
          <div class="stat-card-label">Total Permit (I)</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="icon-box purple"><i class="bi bi-heart-pulse-fill"></i></div>
        <div>
          <div class="stat-card-val">${sumS}</div>
          <div class="stat-card-label">Total Sick (S)</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="icon-box pink"><i class="bi bi-pie-chart-fill"></i></div>
        <div>
          <div class="stat-card-val">${avgAttendance}%</div>
          <div class="stat-card-label">Class Attendance Rate</div>
        </div>
      </div>
    `;

    wrap.innerHTML = `
      <div class="table-responsive">
        <table class="rekap-table">
          <thead>
            <tr>
              <th style="width:40px;">No</th>
              <th>Student Name</th>
              <th>Class</th>
              <th style="color:var(--color-success)">Present (P)</th>
              <th style="color:var(--color-accent)">Permit (I)</th>
              <th style="color:var(--color-purple)">Sick (S)</th>
              <th style="color:var(--color-danger)">Absent (A)</th>
              <th>Attendance Rate</th>
              <th>Keterangan / Notes</th>
            </tr>
          </thead>
          <tbody>
            ${rows.map((r, idx) => {
              const totalDays = (r.H + r.I + r.S + r.A);
              const pct = totalDays > 0 ? Math.round((r.H / totalDays) * 100) : 0;
              let barColor = "var(--color-success)";
              if (pct < 70) barColor = "var(--color-danger)";
              else if (pct < 85) barColor = "var(--color-accent)";

              return `
                <tr>
                  <td style="color:var(--color-text-muted);font-weight:600;">${idx + 1}</td>
                  <td><b>${esc(r.name)}</b></td>
                  <td><span class="student-class-badge">${esc(r.class || selClass || "-")}</span></td>
                  <td><span class="badge-soft badge-green">${r.H}</span></td>
                  <td><span class="badge-soft badge-orange">${r.I}</span></td>
                  <td><span class="badge-soft badge-purple">${r.S}</span></td>
                  <td><span class="badge-soft badge-red">${r.A}</span></td>
                  <td>
                    <div class="pct-bar-wrap">
                      <div class="pct-bar-fill" style="width:${pct}%; background:${barColor}"></div>
                    </div>
                    <b>${pct}%</b>
                  </td>
                  <td>
                    ${r.notes && r.notes.length
                      ? r.notes.map(n => `<span class="note-pill"><i class="bi bi-tag-fill" style="font-size:0.65rem; color:var(--color-primary)"></i> ${esc(n)}</span>`).join(" ")
                      : `<span style="color:var(--color-text-muted); font-size:0.85rem;">-</span>`}
                  </td>
                </tr>
              `;
            }).join("")}
          </tbody>
        </table>
      </div>
    `;
  };

  $("#clRekap").onchange = loadRekap;
  $("#moRekap").onchange = loadRekap;
  $("#btnExportExcel").onclick = () => exportToExcel(currentRekapRows, currentRekapClass, currentRekapMonth);

  loadRekap();
}

/* ===========================================================
   PAGE 4: STUDENTS DIRECTORY
   =========================================================== */
async function viewSiswa() {
  setTopbar("Students", "Manage student directory and class assignments");
  $("#main").onclick = null;

  const cls = await classList();

  $("#main").innerHTML = `
    <!-- Form Add Student -->
    <div class="card" style="margin-bottom:1.5rem;">
      <h3 style="font-size:1.05rem; font-weight:800; margin-bottom:1rem; display:flex; align-items:center; gap:0.5rem;">
        <i class="bi bi-person-plus-fill" style="color:var(--color-primary)"></i> Add New Student
      </h3>
      <form id="fAddStudent" style="display:flex; flex-wrap:wrap; gap:0.75rem; align-items:center;">
        <div class="input-group" style="flex:1 1 240px; margin:0;">
          <i class="bi bi-person input-icon"></i>
          <input id="newStdName" placeholder="Student full name" required>
        </div>
        <div class="input-group" style="flex:0 1 180px; margin:0;">
          <i class="bi bi-mortarboard input-icon"></i>
          <select id="newStdClass" required>
            <option value="" disabled selected>Select Class...</option>
            ${cls.map(c => `<option value="${esc(c)}">Class ${esc(c)}</option>`).join("")}
          </select>
        </div>
        <button type="button" class="btn btn-outline" id="btnAddNewClass" title="Add new class name" style="padding:0.7rem 0.95rem; font-size:0.88rem;">
          <i class="bi bi-plus-circle-fill" style="color:var(--color-primary);"></i> Add Class
        </button>
        <button type="button" class="btn btn-outline" id="btnDeleteCustomClass" title="Delete a custom class" style="padding:0.7rem 0.95rem; font-size:0.88rem; color:var(--color-danger); border-color:#fecaca;">
          <i class="bi bi-trash3"></i> Delete Class
        </button>
        <button type="submit" class="btn btn-primary">
          <i class="bi bi-plus-lg"></i> Add Student
        </button>
      </form>
    </div>

    <!-- Student List Header & Search -->
    <div class="section-title-wrap">
      <h3 class="section-title"><i class="bi bi-people-fill" style="color:var(--color-primary)"></i> Registered Students</h3>
      <div style="display:flex; gap:0.5rem; align-items:center; flex-wrap:wrap;">
        <select id="filterStdClass" style="padding:0.4rem 0.85rem; font-size:0.85rem; border-radius:var(--radius-pill); cursor:pointer;">
          <option value="">All Classes (${cls.length})</option>
          ${cls.map(c => `<option value="${esc(c)}">Class ${esc(c)}</option>`).join("")}
        </select>
        <input type="text" id="searchStd" placeholder="Search name or class..." style="padding:0.4rem 0.85rem; font-size:0.85rem; border-radius:var(--radius-pill);">
        <button type="button" class="btn btn-outline btn-sm" id="btnClearAllStudents" style="color:var(--color-danger); border-color:#fecaca;" title="Clear all students">
          <i class="bi bi-trash3"></i> Clear All
        </button>
      </div>
    </div>

    <!-- Student Cards / Table Container -->
    <div class="att-list" id="siswaListWrap">
      <!-- Populated dynamically -->
    </div>
  `;

  let studentList = [];

  const renderSiswaList = () => {
    const wrap = $("#siswaListWrap");
    const q = ($("#searchStd") ? $("#searchStd").value : "").toLowerCase().trim();
    const cFilter = $("#filterStdClass") ? $("#filterStdClass").value : "";

    const filtered = studentList.filter(s => {
      const matchClass = !cFilter || s.class === cFilter;
      const matchQuery = !q || s.name.toLowerCase().includes(q) || (s.class || "").toLowerCase().includes(q);
      return matchClass && matchQuery;
    });

    if (!filtered.length) {
      wrap.innerHTML = `
        <div class="card" style="text-align:center; padding:3rem 1.5rem;">
          <div class="icon-box pink" style="margin:0 auto 1rem; width:52px; height:52px; font-size:1.5rem;"><i class="bi bi-person-x"></i></div>
          <h4 style="font-weight:700;">No matching students found</h4>
          <p style="color:var(--color-text-muted); font-size:0.88rem;">Add students using the form above.</p>
        </div>`;
      return;
    }

    wrap.innerHTML = filtered.map(s => {
      const initials = s.name.split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase();
      return `
        <div class="att-row">
          <div class="att-student">
            <div class="student-avatar">${initials}</div>
            <div>
              <div class="student-name">${esc(s.name)}</div>
              <span class="student-class-badge"><i class="bi bi-mortarboard"></i> Class ${esc(s.class)}</span>
            </div>
          </div>
          <div>
            <button class="btn btn-danger-outline btn-sm" data-delsid="${s.id}" title="Delete student">
              <i class="bi bi-trash3-fill"></i> Delete
            </button>
          </div>
        </div>
      `;
    }).join("");
  };

  const loadSiswa = async () => {
    studentList = await api("students");
    renderSiswaList();
  };

  $("#searchStd").oninput = () => renderSiswaList();
  $("#filterStdClass").onchange = () => renderSiswaList();

  const handleAddClassFlow = async () => {
    const entered = prompt("Enter new class name (e.g. XIID, XIE, 7A):");
    if (!entered) return;

    const clean = addCustomClass(entered);
    if (!clean) return;

    toast(`Class "${clean}" added successfully!`, "bi-check-circle-fill");

    const updatedCls = await classList();

    const sel = $("#newStdClass");
    if (sel) {
      sel.innerHTML = `
        <option value="" disabled>Select Class...</option>
        ${updatedCls.map(c => `<option value="${esc(c)}" ${c === clean ? "selected" : ""}>Class ${esc(c)}</option>`).join("")}
      `;
      sel.value = clean;
    }

    const filterSel = $("#filterStdClass");
    if (filterSel) {
      const currentVal = filterSel.value;
      filterSel.innerHTML = `
        <option value="">All Classes (${updatedCls.length})</option>
        ${updatedCls.map(c => `<option value="${esc(c)}" ${c === currentVal ? "selected" : ""}>Class ${esc(c)}</option>`).join("")}
      `;
    }
  };

  $("#btnAddNewClass").onclick = () => {
    handleAddClassFlow();
  };

  $("#btnDeleteCustomClass").onclick = async () => {
    const custom = (ls.get("custom_classes", []) || []).filter(c => c && c !== "11" && c !== "12");
    if (!custom.length) {
      alert("No custom classes to delete. Standard classes (XA - XIIC) cannot be deleted.");
      return;
    }
    const entered = prompt(`Enter the custom class you want to delete:\nAvailable custom classes: ${custom.join(", ")}`);
    if (!entered) return;
    const target = entered.trim().toUpperCase().replace(/\s+/g, "");
    if (!custom.includes(target)) {
      alert(`Class "${target}" was not found in custom classes list.`);
      return;
    }
    if (!confirm(`Are you sure you want to delete Class "${target}"?`)) return;
    deleteCustomClass(target);
    toast(`Class "${target}" deleted successfully!`, "bi-trash3-fill");

    const updatedCls = await classList();

    const sel = $("#newStdClass");
    if (sel) {
      sel.innerHTML = `
        <option value="" disabled selected>Select Class...</option>
        ${updatedCls.map(c => `<option value="${esc(c)}">Class ${esc(c)}</option>`).join("")}
      `;
    }

    const filterSel = $("#filterStdClass");
    if (filterSel) {
      const cur = filterSel.value === target ? "" : filterSel.value;
      filterSel.innerHTML = `
        <option value="">All Classes (${updatedCls.length})</option>
        ${updatedCls.map(c => `<option value="${esc(c)}" ${c === cur ? "selected" : ""}>Class ${esc(c)}</option>`).join("")}
      `;
      filterSel.value = cur;
      renderSiswaList();
    }
  };

  $("#fAddStudent").onsubmit = async e => {
    e.preventDefault();
    const nameVal = $("#newStdName").value.trim();
    const classVal = $("#newStdClass").value.trim();
    if (!nameVal || !classVal) return;

    try {
      await api("addStudent", { name: nameVal, class: classVal });
      $("#newStdName").value = "";
      $("#newStdClass").selectedIndex = 0;
      toast(`Student "${nameVal}" added to Class ${classVal}!`, "bi-check-circle-fill");
      loadSiswa();
    } catch (err) {
      toast(err.message || "Failed to add student", "bi-exclamation-triangle-fill");
    }
  };

  $("#siswaListWrap").onclick = async e => {
    const btn = e.target.closest("[data-delsid]");
    if (!btn) return;
    const sid = btn.dataset.delsid;
    if (confirm("Are you sure you want to delete this student and their attendance history?")) {
      try {
        await api("delStudent", { id: Number(sid) });
        toast("Student record deleted successfully", "bi-trash3-fill");
        loadSiswa();
      } catch (err) {
        toast(err.message || "Failed to delete student", "bi-exclamation-triangle-fill");
      }
    }
  };

  $("#btnClearAllStudents").onclick = async () => {
    if (!studentList.length) {
      toast("Student directory is already empty", "bi-info-circle");
      return;
    }
    if (confirm("Are you sure you want to remove ALL students and their attendance history? This action cannot be undone.")) {
      try {
        await api("clearStudents");
        toast("All student records have been cleared", "bi-trash3-fill");
        loadSiswa();
      } catch (err) {
        toast(err.message || "Failed to clear students", "bi-exclamation-triangle-fill");
      }
    }
  };

  loadSiswa();
}

/* ===========================================================
   PAGE 5: WEB VIEWER (EMBEDDED IFRAME)
   =========================================================== */
function viewApp(idx) {
  const app = CONFIG.APPS[idx];
  setTopbar(app.name, app.desc || "Integrated application module");
  $("#main").onclick = null;

  if (!app.url) {
    $("#main").innerHTML = `
      <div class="card" style="text-align:center; padding:4rem 2rem; max-width:600px; margin:2rem auto;">
        <div class="icon-box orange" style="margin:0 auto 1.25rem; width:64px; height:64px; font-size:2rem;"><i class="bi bi-link-45deg"></i></div>
        <h2 style="font-weight:800; font-size:1.45rem; margin-bottom:0.5rem;">Web Address Not Configured</h2>
        <p style="color:var(--color-text-muted); font-size:0.92rem; line-height:1.6; margin-bottom:1.5rem;">
          The URL for <b>${esc(app.name)}</b> has not been configured yet. You can place your web files in <code>web${idx + 1}/index.html</code> and set the <code>url</code> property in <code>CONFIG.APPS</code> inside <code>index.html</code>.
        </p>
        <button class="btn btn-outline" onclick="go('home')">
          <i class="bi bi-arrow-left"></i> Back to Dashboard
        </button>
      </div>`;
    return;
  }

  const externalLink = app.shareUrl || app.url;

  $("#main").innerHTML = `
    <div class="iframe-container">
      <div class="iframe-toolbar">
        <div class="iframe-title">
          <i class="bi ${app.icon || "bi-globe"}" style="color:var(--color-primary)"></i>
          <span>${esc(app.name)}</span>
        </div>
        <div class="iframe-tools">
          <button class="btn btn-outline btn-sm" id="btnReloadIframe" title="Reload page">
            <i class="bi bi-arrow-clockwise"></i> Reload
          </button>
          <button class="btn btn-outline btn-sm" id="btnCopyLink" title="Copy learning module link">
            <i class="bi bi-link-45deg"></i> Copy Link
          </button>
          <a href="${esc(externalLink)}" target="_blank" class="btn btn-primary btn-sm" title="Open in new tab">
            <i class="bi bi-box-arrow-up-right"></i> Open in New Tab
          </a>
        </div>
      </div>
      <iframe src="${esc(app.url)}" class="iframe-frame" id="appIframe" title="${esc(app.name)}"></iframe>
    </div>
  `;

  $("#btnReloadIframe").onclick = () => {
    const fr = $("#appIframe");
    if (fr) fr.src = fr.src;
  };

  $("#btnCopyLink").onclick = async () => {
    let fullUrl = externalLink;
    try {
      fullUrl = (externalLink.startsWith("http://") || externalLink.startsWith("https://"))
        ? externalLink
        : new URL(externalLink, window.location.href).href;
    } catch (e) {
      fullUrl = externalLink;
    }

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(fullUrl);
      } else {
        const ta = document.createElement("textarea");
        ta.value = fullUrl;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      toast("Link copied to clipboard!", "bi-clipboard-check-fill");
    } catch (err) {
      prompt("Copy this link:", fullUrl);
    }
  };
}

/* ===========================================================
   PAGE 6: LISTENING SCORES & SUBMISSIONS
   =========================================================== */
window.addEventListener("message", (e) => {
  if (e.data && e.data.type === "LISTENING_SCORE" && e.data.payload) {
    const p = e.data.payload;
    if (!CONFIG.API_URL || window.location.protocol === "file:") {
      const scores = ls.get("listening_scores", []);
      scores.unshift({ id: Date.now(), ...p });
      ls.set("listening_scores", scores.slice(0, 200));
    }
    toast(`Listening score received: ${p.student_name} (${p.score}%)`, "bi-headphones");
  }
});

async function viewListeningScores() {
  setTopbar("Listening Scores", "Monitor student listening & dictation task submissions");
  $("#main").onclick = null;

  const classes = getAllClasses();
  $("#main").innerHTML = `
    <div class="card">
      <div class="card-header">
        <div>
          <h3 class="card-title"><i class="bi bi-headphones" style="color:var(--color-primary)"></i> Student Listening Submissions</h3>
          <p class="card-subtitle">Scores submitted automatically when students complete a listening lesson</p>
        </div>
        <div class="toolbar-actions" style="display:flex;gap:0.6rem;align-items:center;flex-wrap:wrap;">
          <select id="listeningClassFilter" class="form-select" style="width:auto;min-width:140px;">
            <option value="">All Classes</option>
            ${classes.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join("")}
          </select>
          <button class="btn btn-outline btn-sm" id="btnRefreshListening">
            <i class="bi bi-arrow-clockwise"></i> Refresh
          </button>
        </div>
      </div>
      <div id="listeningScoresBody" style="padding:1rem 0;">
        <p style="color:var(--color-text-muted);text-align:center;">Loading listening scores...</p>
      </div>
    </div>
  `;

  async function loadListeningScores() {
    const cls = $("#listeningClassFilter")?.value || "";
    const body = $("#listeningScoresBody");
    try {
      let rows = [];
      try {
        rows = await api("listeningScores", { class: cls });
      } catch (err) {
        // Fallback to local demo storage when running via file://
        const localRows = ls.get("listening_scores", []);
        rows = cls ? localRows.filter(r => r.student_class === cls) : localRows;
      }

      if (!rows || !rows.length) {
        body.innerHTML = `
          <div style="text-align:center;padding:2.5rem 1rem;color:var(--color-text-muted);">
            <i class="bi bi-headphones" style="font-size:2.2rem;opacity:0.4;"></i>
            <p style="margin-top:0.6rem;">No listening submissions yet. Students will appear here after completing a lesson.</p>
          </div>`;
        return;
      }

      body.innerHTML = `
        <div class="table-wrap" style="overflow-x:auto;">
          <table class="data-table" style="width:100%;border-collapse:collapse;">
            <thead>
              <tr style="text-align:left;border-bottom:1px solid var(--color-border,#e2e8f0);">
                <th style="padding:0.7rem;">Student</th>
                <th style="padding:0.7rem;">Class</th>
                <th style="padding:0.7rem;">Topic &amp; Lesson</th>
                <th style="padding:0.7rem;">Score</th>
                <th style="padding:0.7rem;">Submitted</th>
              </tr>
            </thead>
            <tbody>
              ${rows.map(r => {
                const badgeColor = r.score >= 80 ? "#10b981" : r.score >= 60 ? "#f59e0b" : "#ef4444";
                const dt = r.submitted_at ? new Date(r.submitted_at).toLocaleString() : "-";
                return `
                  <tr style="border-bottom:1px solid var(--color-border,#f1f5f9);">
                    <td style="padding:0.7rem;">
                      <strong>${esc(r.student_name)}</strong>
                      ${r.student_nis ? `<div style="font-size:0.76rem;color:var(--color-text-muted);">NIS: ${esc(r.student_nis)}</div>` : ""}
                    </td>
                    <td style="padding:0.7rem;">${esc(r.student_class)}</td>
                    <td style="padding:0.7rem;">
                      <strong>${esc(r.lesson_title)}</strong>
                      <div style="font-size:0.76rem;color:var(--color-text-muted);">${esc(r.topic_title || "")}</div>
                    </td>
                    <td style="padding:0.7rem;">
                      <span style="display:inline-block;padding:0.2rem 0.65rem;border-radius:999px;font-weight:700;font-size:0.82rem;color:#fff;background:${badgeColor};">
                        ${esc(r.score)}% (${esc(r.correct_count)}/${esc(r.total_count)})
                      </span>
                    </td>
                    <td style="padding:0.7rem;font-size:0.82rem;color:var(--color-text-muted);">${esc(dt)}</td>
                  </tr>`;
              }).join("")}
            </tbody>
          </table>
        </div>`;
    } catch (e) {
      body.innerHTML = `<p style="color:var(--color-danger);text-align:center;">Failed to load scores: ${esc(e.message)}</p>`;
    }
  }

  $("#listeningClassFilter").onchange = loadListeningScores;
  $("#btnRefreshListening").onclick = loadListeningScores;
  await loadListeningScores();
}
