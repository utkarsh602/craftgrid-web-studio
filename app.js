/* =========================================================
   CraftGrid Web Studio — Full Application Logic & Store
   Works seamlessly offline (file://) and on any web server.
   ========================================================= */

const STORAGE_KEY = "craftgrid_studio_db_v1";
const SESSION_KEY = "craftgrid_studio_session_v1";

const STAGES = [
  "Discovery & Scope",
  "UI/UX Design",
  "Development",
  "QA & Testing",
  "Launch & Handover"
];

/* ---------- Initial Seed Data ---------- */
function getSeedDatabase() {
  return {
    users: [
      {
        id: "usr-admin-1",
        name: "Vikramaditya Rao",
        company: "CraftGrid Web Studio",
        email: "admin@craftgrid.in",
        phone: "+91 98480 12345",
        password: "admin123",
        role: "admin",
        joinedAt: "2025-01-10"
      },
      {
        id: "usr-client-1",
        name: "Arjun Verma",
        company: "VermaTech Solutions",
        email: "arjun@vermatech.in",
        phone: "+91 98661 44510",
        password: "client123",
        role: "client",
        joinedAt: "2026-09-14"
      },
      {
        id: "usr-client-2",
        name: "Meera Nair",
        company: "SpiceRoute Organics",
        email: "meera@spiceroute.in",
        phone: "+91 90004 77821",
        password: "client123",
        role: "client",
        joinedAt: "2026-10-22"
      }
    ],
    projects: [
      {
        id: "PRJ-1001",
        clientId: "usr-client-1",
        title: "VermaTech B2B Dealer & Quotation Portal",
        packageName: "Business Growth",
        budget: 65000,
        stage: 3, // 1..5
        progress: 72,
        deadline: "2026-12-28",
        referenceUrl: "https://vermatech-staging.craftgrid.in",
        brief: "B2B portal with dealer login, automated GST PDF quotation generator, and Razorpay UPI payment checkout.",
        developerNote: "Catalog API and GST quotation engine are complete. Currently integrating live UPI webhook callbacks.",
        createdAt: "2026-11-05",
        messages: [
          {
            sender: "client",
            senderName: "Arjun Verma",
            text: "Please ensure all invoice totals use Indian currency formatting (₹ Lakhs) and include HSN codes.",
            time: "08 Dec, 11:20 AM"
          },
          {
            sender: "admin",
            senderName: "CraftGrid Dev Team",
            text: "Done! Indian ₹ formatting and HSN column are live on the staging build. Let us know if you want WhatsApp share enabled too.",
            time: "09 Dec, 04:05 PM"
          }
        ]
      },
      {
        id: "PRJ-1002",
        clientId: "usr-client-2",
        title: "SpiceRoute D2C E-Commerce Storefront",
        packageName: "Enterprise Custom",
        budget: 150000,
        stage: 4,
        progress: 88,
        deadline: "2026-12-20",
        referenceUrl: "https://spiceroute-preview.craftgrid.in",
        brief: "High-speed D2C storefront for organic spices & teas with subscription boxes, pincode delivery checker, and Shiprocket integration.",
        developerNote: "Full checkout and Shiprocket label generation passed QA. Final mobile speed optimization in progress.",
        createdAt: "2026-10-25",
        messages: [
          {
            sender: "admin",
            senderName: "CraftGrid Dev Team",
            text: "QA testing complete on Android & iOS browsers. Ready for your final sign-off before production DNS switch.",
            time: "11 Dec, 06:15 PM"
          }
        ]
      }
    ],
    invoices: [
      {
        id: "INV-2026-081",
        projectId: "PRJ-1001",
        clientId: "usr-client-1",
        description: "Milestone 1 — Discovery & UI/UX Approval (50%)",
        amount: 32500,
        dueDate: "2026-11-15",
        status: "Paid",
        paidAt: "2026-11-12",
        method: "UPI",
        txnRef: "UPI2026111298421"
      },
      {
        id: "INV-2026-094",
        projectId: "PRJ-1001",
        clientId: "usr-client-1",
        description: "Milestone 2 — Core Development & Staging Delivery (50%)",
        amount: 32500,
        dueDate: "2026-12-24",
        status: "Pending",
        paidAt: "",
        method: "",
        txnRef: ""
      },
      {
        id: "INV-2026-079",
        projectId: "PRJ-1002",
        clientId: "usr-client-2",
        description: "Milestone 1 & 2 — Design + Storefront Build",
        amount: 100000,
        dueDate: "2026-11-20",
        status: "Paid",
        paidAt: "2026-11-18",
        method: "Card",
        txnRef: "CRD2026111844201"
      },
      {
        id: "INV-2026-098",
        projectId: "PRJ-1002",
        clientId: "usr-client-2",
        description: "Final Milestone — QA Sign-Off & Production Launch",
        amount: 50000,
        dueDate: "2026-12-22",
        status: "Pending",
        paidAt: "",
        method: "",
        txnRef: ""
      }
    ],
    leads: [
      {
        id: "LEAD-301",
        name: "Siddharth Kulkarni",
        email: "sid@kulkarnibuilders.in",
        phone: "+91 98230 11223",
        packageName: "Business Growth (₹65,000)",
        message: "Looking for a real-estate showcase website with interactive floor plans and CRM lead sync.",
        createdAt: "2026-12-10",
        status: "New"
      }
    ]
  };
}

/* ---------- State Helpers ---------- */
let db = loadDB();
let currentUser = loadSession();
let selectedAdminProjectId = null;

function loadDB() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.warn("Storage load failed, using seed data", e);
  }
  const seed = getSeedDatabase();
  saveDB(seed);
  return seed;
}

function saveDB(data = db) {
  db = data;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch (e) {
    console.warn("Storage save failed", e);
  }
}

function loadSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw);
    return db.users.find(u => u.id === saved.id) || null;
  } catch {
    return null;
  }
}

function setSession(user) {
  currentUser = user;
  if (user) {
    localStorage.setItem(SESSION_KEY, JSON.stringify({ id: user.id }));
  } else {
    localStorage.removeItem(SESSION_KEY);
  }
}

/* ---------- Formatters & Utilities ---------- */
function formatINR(amount) {
  return "₹" + Number(amount || 0).toLocaleString("en-IN");
}

function todayISO() {
  return new Date().toISOString().split("T")[0];
}

function nowReadable() {
  return new Date().toLocaleString("en-IN", {
    day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit"
  });
}

function escapeHTML(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function showToast(message, type = "success") {
  const container = document.getElementById("toast-container");
  const el = document.createElement("div");
  el.className = "toast" + (type === "error" ? " error" : "");
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => el.remove(), 3500);
}

/* ---------- View Navigation ---------- */
function showView(viewName) {
  ["public", "auth", "client", "admin"].forEach(v => {
    document.getElementById("view-" + v).classList.toggle("hidden", v !== viewName);
  });
  window.scrollTo({ top: 0, behavior: "instant" });

  if (viewName === "client") renderClientDashboard();
  if (viewName === "admin") renderAdminDashboard();
  updatePublicNavbar();
}

function updatePublicNavbar() {
  const actions = document.getElementById("nav-actions");
  if (!actions) return;
  if (currentUser) {
    const dashView = currentUser.role === "admin" ? "admin" : "client";
    const dashLabel = currentUser.role === "admin" ? "Admin Console" : "My Dashboard";
    actions.innerHTML = `
      <button class="btn btn-primary" onclick="showView('${dashView}')">${dashLabel}</button>
      <button class="btn btn-outline" onclick="logout()">Logout</button>
    `;
  } else {
    actions.innerHTML = `
      <button class="btn btn-ghost" onclick="openAuth('login')">Login</button>
      <button class="btn btn-primary" onclick="openAuth('register')">Register</button>
    `;
  }
}

function openAuth(tab = "login") {
  showView("auth");
  switchAuthTab(tab);
}

function switchAuthTab(tab) {
  const isLogin = tab === "login";
  document.getElementById("tab-btn-login").classList.toggle("active", isLogin);
  document.getElementById("tab-btn-register").classList.toggle("active", !isLogin);
  document.getElementById("login-form").classList.toggle("hidden", !isLogin);
  document.getElementById("register-form").classList.toggle("hidden", isLogin);
  document.getElementById("login-error").classList.add("hidden");
  document.getElementById("register-error").classList.add("hidden");
}

function toggleMobileMenu(forceState) {
  const drawer = document.getElementById("mobile-drawer");
  if (typeof forceState === "boolean") {
    drawer.classList.toggle("hidden", !forceState);
  } else {
    drawer.classList.toggle("hidden");
  }
}

function selectPlanForInquiry(planLabel) {
  const select = document.getElementById("lead-package");
  if (select) select.value = planLabel;
  document.getElementById("contact").scrollIntoView({ behavior: "smooth" });
  showToast(`Selected ${planLabel} — share your brief below!`);
}

/* ---------- Auth: Login, Registration & Demo ---------- */
function demoLogin(role) {
  const email = role === "admin" ? "admin@craftgrid.in" : "arjun@vermatech.in";
  const user = db.users.find(u => u.email === email);
  if (!user) return;
  setSession(user);
  showToast(`Signed in as ${user.name} (${role.toUpperCase()})`);
  showView(role === "admin" ? "admin" : "client");
}

function logout() {
  setSession(null);
  showToast("Logged out successfully.");
  showView("public");
}

document.getElementById("login-form").addEventListener("submit", function (e) {
  e.preventDefault();
  const email = document.getElementById("login-email").value.trim().toLowerCase();
  const password = document.getElementById("login-password").value;
  const errBox = document.getElementById("login-error");

  const user = db.users.find(u => u.email.toLowerCase() === email && u.password === password);
  if (!user) {
    errBox.textContent = "Invalid email or password. Try the quick demo buttons on the left or register a new client account.";
    errBox.classList.remove("hidden");
    return;
  }
  errBox.classList.add("hidden");
  setSession(user);
  this.reset();
  showToast(`Welcome back, ${user.name}!`);
  showView(user.role === "admin" ? "admin" : "client");
});

document.getElementById("register-form").addEventListener("submit", function (e) {
  e.preventDefault();
  const name = document.getElementById("reg-name").value.trim();
  const company = document.getElementById("reg-company").value.trim();
  const email = document.getElementById("reg-email").value.trim().toLowerCase();
  const phone = document.getElementById("reg-phone").value.trim();
  const password = document.getElementById("reg-password").value;
  const confirm = document.getElementById("reg-confirm").value;
  const terms = document.getElementById("reg-terms").checked;
  const errBox = document.getElementById("register-error");

  const showErr = (msg) => {
    errBox.textContent = msg;
    errBox.classList.remove("hidden");
  };

  if (!name || !company || !email || !phone) return showErr("Please fill in all required profile fields.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return showErr("Please enter a valid email address.");
  if (password.length < 6) return showErr("Password must be at least 6 characters long.");
  if (password !== confirm) return showErr("Password and Confirm Password do not match.");
  if (!terms) return showErr("Please accept the milestone & billing terms to register.");

  if (db.users.some(u => u.email.toLowerCase() === email)) {
    return showErr("An account with this email already exists. Please sign in instead.");
  }

  const newUser = {
    id: "usr-client-" + Date.now(),
    name,
    company,
    email,
    phone,
    password,
    role: "client",
    joinedAt: todayISO()
  };

  db.users.push(newUser);
  saveDB();
  setSession(newUser);
  errBox.classList.add("hidden");
  this.reset();
  showToast(`Account created! Welcome to CraftGrid Studio, ${name}.`);
  showView("client");
});

/* ---------- Public Contact Form & Portfolio Filter ---------- */
document.getElementById("public-contact-form").addEventListener("submit", function (e) {
  e.preventDefault();
  const lead = {
    id: "LEAD-" + Math.floor(400 + Math.random() * 599),
    name: document.getElementById("lead-name").value.trim(),
    phone: document.getElementById("lead-phone").value.trim(),
    email: document.getElementById("lead-email").value.trim(),
    packageName: document.getElementById("lead-package").value,
    message: document.getElementById("lead-message").value.trim(),
    createdAt: todayISO(),
    status: "New"
  };
  db.leads.unshift(lead);
  saveDB();
  this.reset();
  showToast("Inquiry received! Visible immediately in the Admin Leads Inbox.");
});

document.getElementById("portfolio-filters").addEventListener("click", function (e) {
  const btn = e.target.closest(".filter-btn");
  if (!btn) return;
  const filter = btn.dataset.filter;
  this.querySelectorAll(".filter-btn").forEach(b => b.classList.toggle("active", b === btn));
  document.querySelectorAll("#portfolio-grid .portfolio-card").forEach(card => {
    const match = filter === "all" || card.dataset.category === filter;
    card.classList.toggle("hidden", !match);
  });
});

document.getElementById("mobile-menu-btn").addEventListener("click", () => toggleMobileMenu());

/* =========================================================
   CLIENT DASHBOARD LOGIC
   ========================================================= */
function switchClientTab(tab) {
  document.querySelectorAll("[data-client-tab]").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.clientTab === tab);
  });
  ["projects", "payments", "profile"].forEach(t => {
    document.getElementById("client-tab-" + t).classList.toggle("hidden", t !== tab);
  });

  const titles = {
    projects: ["My Projects & Live Status", "Track milestones, share inputs, and review developer updates in real time."],
    payments: ["Payments & Invoices", "Review billing milestones, pay via UPI/Card, and print payment receipts."],
    profile: ["Account Profile", "Manage your business and contact details."]
  };
  document.getElementById("client-page-title").textContent = titles[tab][0];
  document.getElementById("client-page-subtitle").textContent = titles[tab][1];
}

function renderClientDashboard() {
  if (!currentUser || currentUser.role !== "client") return;

  document.getElementById("client-sidebar-user").innerHTML = `
    <strong>${escapeHTML(currentUser.name)}</strong>
    <span>${escapeHTML(currentUser.company)}</span>
    <span>${escapeHTML(currentUser.email)}</span>
  `;

  const myProjects = db.projects.filter(p => p.clientId === currentUser.id);
  const myInvoices = db.invoices.filter(i => i.clientId === currentUser.id);

  const avgProgress = myProjects.length
    ? Math.round(myProjects.reduce((sum, p) => sum + Number(p.progress), 0) / myProjects.length)
    : 0;
  const totalPaid = myInvoices.filter(i => i.status === "Paid").reduce((s, i) => s + Number(i.amount), 0);
  const totalPending = myInvoices.filter(i => i.status !== "Paid").reduce((s, i) => s + Number(i.amount), 0);

  document.getElementById("client-kpis").innerHTML = `
    <div class="kpi-card">
      <div class="kpi-label">Active Projects</div>
      <div class="kpi-value text-primary">${myProjects.length}</div>
      <div class="kpi-sub">Tracked live with milestones</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Average Progress</div>
      <div class="kpi-value">${avgProgress}%</div>
      <div class="kpi-sub">Across all active builds</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Total Paid</div>
      <div class="kpi-value text-success">${formatINR(totalPaid)}</div>
      <div class="kpi-sub">${myInvoices.filter(i => i.status === "Paid").length} invoice(s) cleared</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Pending Balance</div>
      <div class="kpi-value text-warning">${formatINR(totalPending)}</div>
      <div class="kpi-sub">${myInvoices.filter(i => i.status !== "Paid").length} invoice(s) due</div>
    </div>
  `;

  // Render Projects
  const projContainer = document.getElementById("client-projects-list");
  if (!myProjects.length) {
    projContainer.innerHTML = `
      <div class="empty-state">
        <h3>No Projects Submitted Yet</h3>
        <p class="muted">Click below to submit your website requirements and kick off your build.</p>
        <button class="btn btn-primary" onclick="openNewProjectModal()">+ Submit Your First Project</button>
      </div>
    `;
  } else {
    projContainer.innerHTML = myProjects.map(p => {
      const stagesHTML = STAGES.map((label, idx) => {
        const num = idx + 1;
        const cls = num < p.stage ? "completed" : (num === p.stage ? "active" : "");
        return `
          <div class="step-item ${cls}">
            <div class="step-num">${num < p.stage ? "✓" : num}</div>
            <div>${label}</div>
          </div>
        `;
      }).join("");

      const msgsHTML = (p.messages || []).length
        ? p.messages.map(m => `
            <div class="msg-item ${m.sender === "client" ? "msg-client" : "msg-admin"}">
              <div class="msg-head">
                <span>${escapeHTML(m.senderName)}</span>
                <span>${escapeHTML(m.time)}</span>
              </div>
              <div>${escapeHTML(m.text)}</div>
            </div>
          `).join("")
        : `<p class="muted">No feedback messages yet. Send an input or question to your dev team below.</p>`;

      return `
        <article class="project-card">
          <div class="project-card-top">
            <div>
              <h3>${escapeHTML(p.title)}</h3>
              <div class="project-meta-chips">
                <span class="chip">ID: ${escapeHTML(p.id)}</span>
                <span class="chip">${escapeHTML(p.packageName)} · ${formatINR(p.budget)}</span>
                <span class="chip">Target Launch: ${escapeHTML(p.deadline)}</span>
                ${p.referenceUrl ? `<a class="chip" href="${escapeHTML(p.referenceUrl)}" target="_blank" rel="noopener">Preview / Ref Link ↗</a>` : ""}
              </div>
            </div>
            <span class="status-pill ${p.progress >= 100 ? "status-success" : "status-primary"}">
              ${p.progress >= 100 ? "Completed" : `Stage ${p.stage}: ${STAGES[p.stage - 1]}`} · ${p.progress}%
            </span>
          </div>

          <div class="progress-track light">
            <div class="progress-fill" style="width:${p.progress}%"></div>
          </div>

          <div class="milestone-stepper">${stagesHTML}</div>

          <div class="dev-note-box">
            <strong>Latest Developer Status Update</strong>
            <div>${escapeHTML(p.developerNote)}</div>
          </div>

          <div class="muted"><strong>Your Submitted Brief:</strong> ${escapeHTML(p.brief)}</div>

          <div class="thread-box">
            <h4 style="font-size:0.95rem; margin-bottom:10px;">Client Inputs &amp; Revision Thread</h4>
            <div class="thread-messages">${msgsHTML}</div>
            <form class="thread-form" onsubmit="sendProjectMessage(event, '${p.id}', 'client')">
              <input type="text" id="client-msg-${p.id}" required placeholder="Type a new input, change request, or asset link..." />
              <button type="submit" class="btn btn-primary btn-sm">Send Input</button>
            </form>
          </div>
        </article>
      `;
    }).join("");
  }

  // Render Client Invoices
  const invTbody = document.getElementById("client-invoices-tbody");
  if (!myInvoices.length) {
    invTbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:28px;" class="muted">No invoices generated yet.</td></tr>`;
  } else {
    invTbody.innerHTML = myInvoices.map(inv => {
      const proj = db.projects.find(p => p.id === inv.projectId);
      const isPaid = inv.status === "Paid";
      return `
        <tr>
          <td><strong>${escapeHTML(inv.id)}</strong></td>
          <td>
            <strong>${escapeHTML(proj ? proj.title : inv.projectId)}</strong>
            <div class="muted" style="font-size:0.82rem;">${escapeHTML(inv.description)}</div>
          </td>
          <td><strong>${formatINR(inv.amount)}</strong></td>
          <td>${escapeHTML(inv.dueDate)}</td>
          <td><span class="status-pill ${isPaid ? "status-success" : "status-warning"}">${escapeHTML(inv.status)}</span></td>
          <td>
            ${isPaid
              ? `<button class="btn btn-outline btn-sm" onclick="openReceiptModal('${inv.id}')">View Receipt</button>`
              : `<button class="btn btn-success btn-sm" onclick="openPaymentModal('${inv.id}')">Pay ${formatINR(inv.amount)}</button>`
            }
          </td>
        </tr>
      `;
    }).join("");
  }

  // Populate Profile Form
  document.getElementById("prof-name").value = currentUser.name;
  document.getElementById("prof-company").value = currentUser.company;
  document.getElementById("prof-email").value = currentUser.email;
  document.getElementById("prof-phone").value = currentUser.phone;
}

document.getElementById("client-profile-form").addEventListener("submit", function (e) {
  e.preventDefault();
  const user = db.users.find(u => u.id === currentUser.id);
  if (!user) return;
  user.name = document.getElementById("prof-name").value.trim();
  user.company = document.getElementById("prof-company").value.trim();
  user.phone = document.getElementById("prof-phone").value.trim();
  saveDB();
  setSession(user);
  renderClientDashboard();
  showToast("Profile updated successfully.");
});

/* ---------- Submit New Project (Client) ---------- */
function openNewProjectModal() {
  const defaultDate = new Date();
  defaultDate.setDate(defaultDate.getDate() + 25);
  document.getElementById("np-deadline").value = defaultDate.toISOString().split("T")[0];
  document.getElementById("modal-new-project").classList.remove("hidden");
}

document.getElementById("new-project-form").addEventListener("submit", function (e) {
  e.preventDefault();
  const [packageName, budgetStr] = document.getElementById("np-package").value.split("|");
  const budget = Number(budgetStr);
  const newProjId = "PRJ-" + Math.floor(1050 + Math.random() * 8900);

  const project = {
    id: newProjId,
    clientId: currentUser.id,
    title: document.getElementById("np-title").value.trim(),
    packageName,
    budget,
    stage: 1,
    progress: 10,
    deadline: document.getElementById("np-deadline").value,
    referenceUrl: document.getElementById("np-refs").value.trim(),
    brief: document.getElementById("np-brief").value.trim(),
    developerNote: "Requirements received! Our architect is reviewing your brief and preparing wireframes.",
    createdAt: todayISO(),
    messages: [
      {
        sender: "admin",
        senderName: "CraftGrid Onboarding",
        text: "Welcome aboard! Your project brief is now live in our engineering queue. An initial 50% booking invoice has been generated under Payments.",
        time: nowReadable()
      }
    ]
  };

  const initialInvoice = {
    id: "INV-" + new Date().getFullYear() + "-" + Math.floor(100 + Math.random() * 899),
    projectId: newProjId,
    clientId: currentUser.id,
    description: `Milestone 1 — Project Kickoff & Discovery (50%)`,
    amount: Math.round(budget * 0.5),
    dueDate: todayISO(),
    status: "Pending",
    paidAt: "",
    method: "",
    txnRef: ""
  };

  db.projects.unshift(project);
  db.invoices.unshift(initialInvoice);
  saveDB();
  this.reset();
  closeModal("modal-new-project");
  switchClientTab("projects");
  renderClientDashboard();
  showToast(`Project ${newProjId} submitted & synced to Admin Console!`);
});

/* ---------- Messaging (Client & Admin) ---------- */
function sendProjectMessage(e, projectId, role) {
  e.preventDefault();
  const inputId = role === "client" ? `client-msg-${projectId}` : `admin-msg-${projectId}`;
  const input = document.getElementById(inputId);
  const text = input.value.trim();
  if (!text) return;

  const project = db.projects.find(p => p.id === projectId);
  if (!project) return;

  project.messages = project.messages || [];
  project.messages.push({
    sender: role,
    senderName: role === "admin" ? "CraftGrid Admin / Dev" : currentUser.name,
    text,
    time: nowReadable()
  });

  saveDB();
  input.value = "";
  if (role === "client") {
    renderClientDashboard();
    showToast("Your input has been sent to the development team.");
  } else {
    renderAdminWorkManager();
    showToast("Reply posted to client dashboard.");
  }
}

/* ---------- Demo UPI / Card Payment Modal ---------- */
function openPaymentModal(invoiceId) {
  const inv = db.invoices.find(i => i.id === invoiceId);
  if (!inv) return;
  const proj = db.projects.find(p => p.id === inv.projectId);
  document.getElementById("pay-invoice-id").value = inv.id;
  document.getElementById("payment-invoice-summary").innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:10px;">
      <div>
        <div class="muted" style="font-size:0.78rem;">INVOICE ${escapeHTML(inv.id)}</div>
        <strong>${escapeHTML(proj ? proj.title : inv.projectId)}</strong>
        <div class="muted" style="font-size:0.83rem;">${escapeHTML(inv.description)}</div>
      </div>
      <div style="font-size:1.35rem; font-weight:800; color:var(--primary);">${formatINR(inv.amount)}</div>
    </div>
  `;
  document.getElementById("modal-payment").classList.remove("hidden");
}

function togglePayFields() {
  const method = document.querySelector('input[name="payMethod"]:checked').value;
  document.getElementById("pay-upi-fields").classList.toggle("hidden", method !== "UPI");
  document.getElementById("pay-card-fields").classList.toggle("hidden", method !== "Card");
}

document.getElementById("payment-form").addEventListener("submit", function (e) {
  e.preventDefault();
  const invId = document.getElementById("pay-invoice-id").value;
  const method = document.querySelector('input[name="payMethod"]:checked').value;
  if (method === "UPI" && !document.getElementById("pay-upi-id").value.includes("@")) {
    return showToast("Please enter a valid UPI ID (e.g., name@upi).", "error");
  }

  const inv = db.invoices.find(i => i.id === invId);
  if (!inv) return;

  inv.status = "Paid";
  inv.paidAt = todayISO();
  inv.method = method;
  inv.txnRef = (method === "UPI" ? "UPI" : "CRD") + Date.now().toString().slice(-10);
  saveDB();

  closeModal("modal-payment");
  renderClientDashboard();
  showToast(`Payment of ${formatINR(inv.amount)} confirmed! Ref: ${inv.txnRef}`);
});

function openReceiptModal(invoiceId) {
  const inv = db.invoices.find(i => i.id === invoiceId);
  if (!inv) return;
  const proj = db.projects.find(p => p.id === inv.projectId);
  const client = db.users.find(u => u.id === inv.clientId);

  document.getElementById("receipt-content").innerHTML = `
    <div style="text-align:center; margin-bottom:16px;">
      <h3 style="margin-bottom:2px;">CraftGrid Web Studio</h3>
      <div class="muted" style="font-size:0.82rem;">Official Payment Receipt · Hyderabad, India</div>
    </div>
    <div class="receipt-row"><span>Receipt / Invoice #</span><strong>${escapeHTML(inv.id)}</strong></div>
    <div class="receipt-row"><span>Client</span><strong>${escapeHTML(client ? `${client.name} (${client.company})` : "-")}</strong></div>
    <div class="receipt-row"><span>Project</span><strong>${escapeHTML(proj ? proj.title : inv.projectId)}</strong></div>
    <div class="receipt-row"><span>Milestone</span><span>${escapeHTML(inv.description)}</span></div>
    <div class="receipt-row"><span>Payment Date</span><span>${escapeHTML(inv.paidAt || todayISO())}</span></div>
    <div class="receipt-row"><span>Payment Method</span><span>${escapeHTML(inv.method || "Online")}</span></div>
    <div class="receipt-row"><span>Transaction Ref</span><span>${escapeHTML(inv.txnRef || "CONFIRMED")}</span></div>
    <div class="receipt-row"><span>Total Paid</span><span style="color:var(--success);">${formatINR(inv.amount)}</span></div>
  `;
  document.getElementById("modal-receipt").classList.remove("hidden");
}

/* =========================================================
   ADMIN DASHBOARD LOGIC
   ========================================================= */
function switchAdminTab(tab) {
  document.querySelectorAll("[data-admin-tab]").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.adminTab === tab);
  });
  ["work", "billing", "clients", "leads"].forEach(t => {
    document.getElementById("admin-tab-" + t).classList.toggle("hidden", t !== tab);
  });

  const titles = {
    work: ["Admin Console — Project & Work Manager", "Update project stages, progress percentages, developer notes, and reply to clients."],
    billing: ["Billing & Payments Manager", "Monitor collected revenue, mark offline transfers paid, and raise new invoices."],
    clients: ["Registered Clients Directory", "All clients who registered via the portal with their project and billing summary."],
    leads: ["Public Website Leads Inbox", "Manage prospective client inquiries received from the public landing page."]
  };
  document.getElementById("admin-page-title").textContent = titles[tab][0];
  document.getElementById("admin-page-subtitle").textContent = titles[tab][1];
}

function renderAdminDashboard() {
  if (!currentUser || currentUser.role !== "admin") return;

  document.getElementById("admin-sidebar-user").innerHTML = `
    <strong>${escapeHTML(currentUser.name)}</strong>
    <span>Agency Administrator</span>
    <span>${escapeHTML(currentUser.email)}</span>
  `;

  const clients = db.users.filter(u => u.role === "client");
  const totalRevenue = db.invoices.filter(i => i.status === "Paid").reduce((s, i) => s + Number(i.amount), 0);
  const pendingReceivables = db.invoices.filter(i => i.status !== "Paid").reduce((s, i) => s + Number(i.amount), 0);
  const newLeadsCount = db.leads.filter(l => l.status === "New").length;

  document.getElementById("admin-kpis").innerHTML = `
    <div class="kpi-card">
      <div class="kpi-label">Revenue Collected</div>
      <div class="kpi-value text-success">${formatINR(totalRevenue)}</div>
      <div class="kpi-sub">${db.invoices.filter(i => i.status === "Paid").length} paid invoice(s)</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Pending Receivables</div>
      <div class="kpi-value text-warning">${formatINR(pendingReceivables)}</div>
      <div class="kpi-sub">${db.invoices.filter(i => i.status !== "Paid").length} awaiting payment</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Active Projects</div>
      <div class="kpi-value text-primary">${db.projects.length}</div>
      <div class="kpi-sub">${clients.length} registered client(s)</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Public Leads</div>
      <div class="kpi-value">${db.leads.length}</div>
      <div class="kpi-sub">${newLeadsCount} new unread inquiry</div>
    </div>
  `;

  renderAdminWorkManager();
  renderAdminBilling();
  renderAdminClients();
  renderAdminLeads();
}

function renderAdminWorkManager() {
  const query = (document.getElementById("admin-project-search")?.value || "").toLowerCase();
  const filtered = db.projects.filter(p => {
    const client = db.users.find(u => u.id === p.clientId);
    const hay = `${p.id} ${p.title} ${client ? client.name + " " + client.company : ""}`.toLowerCase();
    return hay.includes(query);
  });

  if (!selectedAdminProjectId || !db.projects.some(p => p.id === selectedAdminProjectId)) {
    selectedAdminProjectId = filtered[0]?.id || db.projects[0]?.id || null;
  }

  const listEl = document.getElementById("admin-projects-sidebar");
  if (!filtered.length) {
    listEl.innerHTML = `<p class="muted">No matching projects found.</p>`;
  } else {
    listEl.innerHTML = filtered.map(p => {
      const client = db.users.find(u => u.id === p.clientId);
      return `
        <div class="admin-proj-item ${p.id === selectedAdminProjectId ? "selected" : ""}" onclick="selectAdminProject('${p.id}')">
          <strong>${escapeHTML(p.title)}</strong>
          <small>${escapeHTML(client ? `${client.name} · ${client.company}` : "Unknown Client")}</small>
          <div style="display:flex; justify-content:space-between; align-items:center; margin-top:8px;">
            <span class="status-pill status-primary">Stage ${p.stage}/5</span>
            <strong style="font-size:0.84rem; color:var(--success);">${p.progress}%</strong>
          </div>
        </div>
      `;
    }).join("");
  }

  const editorEl = document.getElementById("admin-project-editor");
  const proj = db.projects.find(p => p.id === selectedAdminProjectId);
  if (!proj) {
    editorEl.innerHTML = `<div class="empty-state"><h3>Select a project to manage</h3></div>`;
    return;
  }

  const client = db.users.find(u => u.id === proj.clientId);
  const stageOptions = STAGES.map((label, idx) => `
    <option value="${idx + 1}" ${proj.stage === idx + 1 ? "selected" : ""}>Stage ${idx + 1}: ${label}</option>
  `).join("");

  const msgsHTML = (proj.messages || []).length
    ? proj.messages.map(m => `
        <div class="msg-item ${m.sender === "client" ? "msg-client" : "msg-admin"}">
          <div class="msg-head">
            <span>${escapeHTML(m.senderName)}</span>
            <span>${escapeHTML(m.time)}</span>
          </div>
          <div>${escapeHTML(m.text)}</div>
        </div>
      `).join("")
    : `<p class="muted">No client messages yet.</p>`;

  editorEl.innerHTML = `
    <div class="card-header-row" style="border-bottom:1px solid var(--border); padding-bottom:14px;">
      <div>
        <h3>${escapeHTML(proj.title)}</h3>
        <div class="muted">
          ${escapeHTML(proj.id)} · Client: <strong>${escapeHTML(client ? `${client.name} (${client.company})` : "-")}</strong> · Budget: ${formatINR(proj.budget)}
        </div>
      </div>
      <span class="status-pill status-primary">Due ${escapeHTML(proj.deadline)}</span>
    </div>

    <div style="background:#f8fafc; padding:12px 14px; border-radius:10px; margin-bottom:16px; font-size:0.9rem;">
      <strong>Client Requirements Brief:</strong><br/>
      ${escapeHTML(proj.brief)}
    </div>

    <form onsubmit="saveAdminProjectUpdate(event, '${proj.id}')">
      <div class="form-row-2">
        <div class="form-group">
          <label for="adm-stage">Current Workflow Stage</label>
          <select id="adm-stage">${stageOptions}</select>
        </div>
        <div class="form-group">
          <label for="adm-url">Staging / Preview URL</label>
          <input type="text" id="adm-url" value="${escapeHTML(proj.referenceUrl || "")}" placeholder="https://staging.craftgrid.in/..." />
        </div>
      </div>

      <div class="form-group">
        <label for="adm-progress">Completion Progress (0% – 100%)</label>
        <div class="range-row">
          <input type="range" id="adm-progress" min="0" max="100" value="${proj.progress}" oninput="document.getElementById('adm-progress-val').textContent = this.value + '%'" />
          <span class="range-badge" id="adm-progress-val">${proj.progress}%</span>
        </div>
      </div>

      <div class="form-group">
        <label for="adm-note">Developer Status Note (Visible Live to Client)</label>
        <textarea id="adm-note" rows="3" required>${escapeHTML(proj.developerNote)}</textarea>
      </div>

      <button type="submit" class="btn btn-primary">Save &amp; Push Update to Client Portal</button>
    </form>

    <div class="thread-box">
      <h4 style="font-size:0.95rem; margin-bottom:10px;">Client Conversation &amp; Inputs</h4>
      <div class="thread-messages">${msgsHTML}</div>
      <form class="thread-form" onsubmit="sendProjectMessage(event, '${proj.id}', 'admin')">
        <input type="text" id="admin-msg-${proj.id}" required placeholder="Write an update or reply to the client..." />
        <button type="submit" class="btn btn-success btn-sm">Send Reply</button>
      </form>
    </div>
  `;
}

function selectAdminProject(id) {
  selectedAdminProjectId = id;
  renderAdminWorkManager();
}

function saveAdminProjectUpdate(e, projectId) {
  e.preventDefault();
  const proj = db.projects.find(p => p.id === projectId);
  if (!proj) return;
  proj.stage = Number(document.getElementById("adm-stage").value);
  proj.progress = Number(document.getElementById("adm-progress").value);
  proj.referenceUrl = document.getElementById("adm-url").value.trim();
  proj.developerNote = document.getElementById("adm-note").value.trim();
  saveDB();
  renderAdminDashboard();
  showToast(`Updated ${proj.id} (${proj.progress}% · ${STAGES[proj.stage - 1]}).`);
}

function renderAdminBilling() {
  const tbody = document.getElementById("admin-invoices-tbody");
  if (!db.invoices.length) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:24px;" class="muted">No invoices yet.</td></tr>`;
    return;
  }
  tbody.innerHTML = db.invoices.map(inv => {
    const client = db.users.find(u => u.id === inv.clientId);
    const proj = db.projects.find(p => p.id === inv.projectId);
    const isPaid = inv.status === "Paid";
    return `
      <tr>
        <td><strong>${escapeHTML(inv.id)}</strong></td>
        <td>
          <strong>${escapeHTML(client ? client.name : "-")}</strong>
          <div class="muted" style="font-size:0.8rem;">${escapeHTML(client ? client.company : "")}</div>
        </td>
        <td>
          <strong>${escapeHTML(proj ? proj.title : inv.projectId)}</strong>
          <div class="muted" style="font-size:0.8rem;">${escapeHTML(inv.description)}</div>
        </td>
        <td><strong>${formatINR(inv.amount)}</strong></td>
        <td>${escapeHTML(inv.dueDate)}</td>
        <td><span class="status-pill ${isPaid ? "status-success" : "status-warning"}">${escapeHTML(inv.status)}</span></td>
        <td>
          ${isPaid
            ? `<button class="btn btn-outline btn-sm" onclick="openReceiptModal('${inv.id}')">Receipt</button>`
            : `<button class="btn btn-success btn-sm" onclick="markInvoicePaidByAdmin('${inv.id}')">Mark Paid</button>`
          }
        </td>
      </tr>
    `;
  }).join("");
}

function markInvoicePaidByAdmin(invoiceId) {
  const inv = db.invoices.find(i => i.id === invoiceId);
  if (!inv) return;
  inv.status = "Paid";
  inv.paidAt = todayISO();
  inv.method = "Bank / UPI (Admin Confirmed)";
  inv.txnRef = "ADM" + Date.now().toString().slice(-8);
  saveDB();
  renderAdminDashboard();
  showToast(`Invoice ${inv.id} marked as Paid.`);
}

function openCreateInvoiceModal() {
  const select = document.getElementById("ci-project");
  select.innerHTML = db.projects.map(p => {
    const client = db.users.find(u => u.id === p.clientId);
    return `<option value="${p.id}">${escapeHTML(p.id)} — ${escapeHTML(p.title)} (${escapeHTML(client ? client.name : "")})</option>`;
  }).join("");

  const due = new Date();
  due.setDate(due.getDate() + 10);
  document.getElementById("ci-due").value = due.toISOString().split("T")[0];
  document.getElementById("modal-create-invoice").classList.remove("hidden");
}

document.getElementById("create-invoice-form").addEventListener("submit", function (e) {
  e.preventDefault();
  const projectId = document.getElementById("ci-project").value;
  const proj = db.projects.find(p => p.id === projectId);
  if (!proj) return;

  const newInv = {
    id: "INV-" + new Date().getFullYear() + "-" + Math.floor(100 + Math.random() * 899),
    projectId: proj.id,
    clientId: proj.clientId,
    description: document.getElementById("ci-desc").value.trim(),
    amount: Number(document.getElementById("ci-amount").value),
    dueDate: document.getElementById("ci-due").value,
    status: "Pending",
    paidAt: "",
    method: "",
    txnRef: ""
  };
  db.invoices.unshift(newInv);
  saveDB();
  this.reset();
  closeModal("modal-create-invoice");
  renderAdminDashboard();
  showToast(`Invoice ${newInv.id} raised for ${formatINR(newInv.amount)}.`);
});

function renderAdminClients() {
  const clients = db.users.filter(u => u.role === "client");
  const tbody = document.getElementById("admin-clients-tbody");
  if (!clients.length) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:24px;" class="muted">No clients registered yet.</td></tr>`;
    return;
  }
  tbody.innerHTML = clients.map(c => {
    const projCount = db.projects.filter(p => p.clientId === c.id).length;
    const paidSum = db.invoices.filter(i => i.clientId === c.id && i.status === "Paid").reduce((s, i) => s + Number(i.amount), 0);
    return `
      <tr>
        <td><strong>${escapeHTML(c.name)}</strong></td>
        <td>${escapeHTML(c.company)}</td>
        <td>${escapeHTML(c.email)}</td>
        <td>${escapeHTML(c.phone)}</td>
        <td>${escapeHTML(c.joinedAt)}</td>
        <td><span class="status-pill status-primary">${projCount}</span></td>
        <td><strong>${formatINR(paidSum)}</strong></td>
      </tr>
    `;
  }).join("");
}

function renderAdminLeads() {
  const tbody = document.getElementById("admin-leads-tbody");
  if (!db.leads.length) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:24px;" class="muted">No website inquiries yet.</td></tr>`;
    return;
  }
  tbody.innerHTML = db.leads.map(l => {
    const pillClass = l.status === "Converted" ? "status-success" : (l.status === "Contacted" ? "status-primary" : "status-warning");
    return `
      <tr>
        <td>
          <strong>${escapeHTML(l.name)}</strong>
          <div class="muted" style="font-size:0.8rem;">${escapeHTML(l.email)} · ${escapeHTML(l.phone)}</div>
        </td>
        <td>${escapeHTML(l.packageName)}</td>
        <td style="max-width:280px;">${escapeHTML(l.message)}</td>
        <td>${escapeHTML(l.createdAt)}</td>
        <td><span class="status-pill ${pillClass}">${escapeHTML(l.status)}</span></td>
        <td>
          <select class="btn btn-outline btn-sm" onchange="updateLeadStatus('${l.id}', this.value)">
            <option value="New" ${l.status === "New" ? "selected" : ""}>New</option>
            <option value="Contacted" ${l.status === "Contacted" ? "selected" : ""}>Contacted</option>
            <option value="Converted" ${l.status === "Converted" ? "selected" : ""}>Converted</option>
          </select>
        </td>
      </tr>
    `;
  }).join("");
}

function updateLeadStatus(leadId, status) {
  const lead = db.leads.find(l => l.id === leadId);
  if (!lead) return;
  lead.status = status;
  saveDB();
  renderAdminDashboard();
  showToast(`Lead ${leadId} marked as ${status}.`);
}

function resetDemoData() {
  if (!confirm("Reset all demo projects, registrations, invoices, and leads to defaults?")) return;
  localStorage.removeItem(STORAGE_KEY);
  db = loadDB();
  selectedAdminProjectId = db.projects[0]?.id || null;
  renderAdminDashboard();
  showToast("Demo data restored.");
}

/* ---------- Modal Helpers ---------- */
function closeModal(id) {
  document.getElementById(id).classList.add("hidden");
}

document.querySelectorAll(".modal-backdrop").forEach(backdrop => {
  backdrop.addEventListener("click", function (e) {
    if (e.target === backdrop) backdrop.classList.add("hidden");
  });
});

/* ---------- Boot ---------- */
(function init() {
  if (currentUser) {
    showView(currentUser.role === "admin" ? "admin" : "client");
  } else {
    showView("public");
  }
})();
