/* ==========================================================================
   CraftGrid Web Studio — Admin Console Controller (admin-dashboard.html)
   ========================================================================== */

(function (window) {
  "use strict";

  const S = window.CraftStore;
  const A = window.CraftAuth;

  let currentUser = null;
  let selectedProjectId = null;

  function renderDashboard() {
    const db = S.loadDB();
    currentUser = db.users.find(u => u.id === currentUser.id) || currentUser;

    document.getElementById("admin-sidebar-user").innerHTML = `
      <strong>${S.escapeHTML(currentUser.name)}</strong>
      <span>Agency Administrator</span>
      <span>${S.escapeHTML(currentUser.email)}</span>
    `;

    const clients = db.users.filter(u => u.role === "client");
    const revenuePaid = db.invoices.filter(i => i.status === "Paid").reduce((s, i) => s + Number(i.amount), 0);
    const gstCollected = db.invoices.filter(i => i.status === "Paid").reduce((s, i) => s + Number(i.gstTotal || 0), 0);
    const pendingTotal = db.invoices.filter(i => i.status !== "Paid").reduce((s, i) => s + Number(i.amount), 0);
    const newLeads = db.leads.filter(l => l.status === "New").length;

    document.getElementById("admin-kpis").innerHTML = `
      <div class="kpi-card">
        <div class="kpi-label">Revenue Collected</div>
        <div class="kpi-value text-success">${S.formatINR(revenuePaid)}</div>
        <div class="kpi-sub">Incl. ${S.formatINR(gstCollected)} GST collected</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Pending Receivables</div>
        <div class="kpi-value text-warning">${S.formatINR(pendingTotal)}</div>
        <div class="kpi-sub">${db.invoices.filter(i => i.status !== "Paid").length} invoice(s) unpaid</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Active Projects</div>
        <div class="kpi-value text-primary">${db.projects.length}</div>
        <div class="kpi-sub">${clients.length} registered client(s)</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Public Leads</div>
        <div class="kpi-value">${db.leads.length}</div>
        <div class="kpi-sub">${newLeads} unread new inquiry</div>
      </div>
    `;

    renderWorkManager(db);
    renderBilling(db);
    renderClients(db);
    renderLeads(db);
    renderAuditLog(db);
  }

  function renderWorkManager(dbInput) {
    const db = dbInput || S.loadDB();
    const searchEl = document.getElementById("admin-project-search");
    const q = (searchEl ? searchEl.value : "").trim().toLowerCase();

    const filtered = db.projects.filter(p => {
      const client = db.users.find(u => u.id === p.clientId);
      const hay = `${p.id} ${p.title} ${client ? client.name + " " + client.company : ""}`.toLowerCase();
      return hay.includes(q);
    });

    if (!selectedProjectId || !db.projects.some(p => p.id === selectedProjectId)) {
      selectedProjectId = (filtered[0] && filtered[0].id) || (db.projects[0] && db.projects[0].id) || null;
    }

    const listEl = document.getElementById("admin-projects-sidebar");
    if (!filtered.length) {
      listEl.innerHTML = `<p class="muted small">No matching projects found.</p>`;
    } else {
      listEl.innerHTML = filtered.map(p => {
        const client = db.users.find(u => u.id === p.clientId);
        return `
          <div class="admin-proj-item ${p.id === selectedProjectId ? "selected" : ""}" onclick="AdminApp.selectProject('${p.id}')">
            <strong>${S.escapeHTML(p.title)}</strong>
            <small>${S.escapeHTML(client ? `${client.name} · ${client.company}` : "Unknown")}</small>
            <div style="display:flex; justify-content:space-between; align-items:center; margin-top:8px;">
              <span class="status-pill status-primary">Stage ${p.stage}/5</span>
              <strong style="font-size:0.84rem; color:var(--success);">${p.progress}%</strong>
            </div>
          </div>
        `;
      }).join("");
    }

    const editorEl = document.getElementById("admin-project-editor");
    const proj = db.projects.find(p => p.id === selectedProjectId);
    if (!proj) {
      editorEl.innerHTML = `<div class="empty-state"><h3>Select a project to manage</h3></div>`;
      return;
    }

    const client = db.users.find(u => u.id === proj.clientId);
    const fin = S.getProjectFinancials(db, proj);
    const stageOptions = S.STAGES.map(st =>
      `<option value="${st.num}" ${proj.stage === st.num ? "selected" : ""}>Stage ${st.num}: ${st.name} (${st.minPct}–${st.maxPct}%)</option>`
    ).join("");

    const msgsHTML = (proj.messages || []).length
      ? proj.messages.map(m => `
          <div class="msg-item ${m.sender === "client" ? "msg-client" : "msg-admin"}">
            <div class="msg-head">
              <span>${S.escapeHTML(m.senderName)}</span>
              <span>${S.escapeHTML(m.time)}</span>
            </div>
            <div>${S.escapeHTML(m.text)}</div>
          </div>
        `).join("")
      : `<p class="muted small">No client messages yet.</p>`;

    editorEl.innerHTML = `
      <div class="card-header-row" style="border-bottom:1px solid var(--border); padding-bottom:12px;">
        <div>
          <h3>${S.escapeHTML(proj.title)}</h3>
          <div class="muted small">
            ${S.escapeHTML(proj.id)} · Client: <strong>${S.escapeHTML(client ? `${client.name} (${client.company})` : "-")}</strong>
          </div>
        </div>
        <span class="status-pill status-primary">Due ${S.escapeHTML(proj.deadline)}</span>
      </div>

      <div class="fin-strip">
        <div><span>Contract (Incl. GST)</span><strong>${S.formatINR(fin.contractInclGST)}</strong></div>
        <div><span>Paid</span><strong style="color:var(--success);">${S.formatINR(fin.paidInclGST)}</strong></div>
        <div><span>Pending Due</span><strong style="color:var(--warning);">${S.formatINR(fin.dueInclGST)}</strong></div>
        <div><span>Unbilled Base</span><strong>${S.formatINR(fin.remainingUnbilledBase)}</strong></div>
      </div>

      <div style="background:#f8fafc; padding:12px 14px; border-radius:10px; margin-bottom:14px; font-size:0.89rem;">
        <strong>Client Brief:</strong> ${S.escapeHTML(proj.brief)}
      </div>

      <form onsubmit="AdminApp.saveProjectUpdate(event, '${proj.id}')">
        <div class="form-row-2">
          <div class="form-group">
            <label for="adm-stage">Workflow Stage</label>
            <select id="adm-stage" onchange="AdminApp.onStageChange(this.value)">${stageOptions}</select>
          </div>
          <div class="form-group">
            <label for="adm-url">Staging / Live Preview URL</label>
            <input type="url" id="adm-url" value="${S.escapeHTML(proj.referenceUrl || "")}" placeholder="https://staging.craftgrid.in/..." />
          </div>
        </div>

        <div class="form-group">
          <label for="adm-progress">Completion Progress (Synced to Client Portal)</label>
          <div class="range-row">
            <input type="range" id="adm-progress" min="0" max="100" value="${proj.progress}" oninput="document.getElementById('adm-progress-val').textContent = this.value + '%'" />
            <span class="range-badge" id="adm-progress-val">${proj.progress}%</span>
          </div>
        </div>

        <div class="form-group">
          <label for="adm-note">Developer Status Note (Visible to Client)</label>
          <textarea id="adm-note" rows="3" required>${S.escapeHTML(proj.developerNote)}</textarea>
        </div>

        <button type="submit" class="btn btn-primary">Save &amp; Sync Update to Client</button>
      </form>

      <div class="thread-box">
        <h4 style="font-size:0.94rem; margin-bottom:10px;">Client Conversation &amp; Inputs</h4>
        <div class="thread-messages">${msgsHTML}</div>
        <form class="thread-form" onsubmit="AdminApp.sendReply(event, '${proj.id}')">
          <input type="text" id="admin-msg-${proj.id}" required placeholder="Write a status reply or clarification to the client..." />
          <button type="submit" class="btn btn-success btn-sm">Send Reply</button>
        </form>
      </div>
    `;
  }

  function onStageChange(stageNum) {
    const st = S.STAGES[Number(stageNum) - 1];
    const slider = document.getElementById("adm-progress");
    const badge = document.getElementById("adm-progress-val");
    if (st && slider && badge) {
      slider.value = st.defaultPct;
      badge.textContent = st.defaultPct + "%";
    }
  }

  function selectProject(id) {
    selectedProjectId = id;
    renderWorkManager();
  }

  function saveProjectUpdate(e, projectId) {
    e.preventDefault();
    const db = S.loadDB();
    const proj = db.projects.find(p => p.id === projectId);
    if (!proj) return;
    let stage = Number(document.getElementById("adm-stage").value);
    const progress = Number(document.getElementById("adm-progress").value);
    if (progress === 100 && stage < 5) stage = 5;

    proj.stage = stage;
    proj.progress = progress;
    proj.referenceUrl = document.getElementById("adm-url").value.trim();
    proj.developerNote = document.getElementById("adm-note").value.trim();
    proj.updatedAt = S.nowIST();

    S.addAudit(db, currentUser.name, `Updated ${proj.id} to Stage ${stage} (${progress}%)`);
    S.saveDB(db);
    renderDashboard();
    S.showToast(`Synced ${proj.id}: Stage ${stage} · ${progress}%.`);
  }

  function sendReply(e, projectId) {
    e.preventDefault();
    const input = document.getElementById(`admin-msg-${projectId}`);
    const text = (input ? input.value : "").trim();
    if (!text) return;
    const db = S.loadDB();
    const proj = db.projects.find(p => p.id === projectId);
    if (!proj) return;
    proj.messages = proj.messages || [];
    proj.messages.push({ sender: "admin", senderName: `${currentUser.name} (Admin)`, text, time: S.nowIST() });
    proj.updatedAt = S.nowIST();
    S.addAudit(db, currentUser.name, `Replied to client on ${proj.id}`);
    S.saveDB(db);
    renderDashboard();
    S.showToast("Reply posted to Client Dashboard.");
  }

  function renderBilling(db) {
    const tbody = document.getElementById("admin-invoices-tbody");
    if (!db.invoices.length) {
      tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding:24px;" class="muted">No invoices yet.</td></tr>`;
      return;
    }
    tbody.innerHTML = db.invoices.map(inv => {
      const client = db.users.find(u => u.id === inv.clientId);
      const proj = db.projects.find(p => p.id === inv.projectId);
      const isPaid = inv.status === "Paid";
      return `
        <tr>
          <td><strong>${S.escapeHTML(inv.id)}</strong></td>
          <td><strong>${S.escapeHTML(client ? client.name : "-")}</strong><div class="muted small">${S.escapeHTML(client ? client.company : "")}</div></td>
          <td><strong>${S.escapeHTML(proj ? proj.title : inv.projectId)}</strong><div class="muted small">${S.escapeHTML(inv.description)}</div></td>
          <td>${S.formatINR(inv.baseAmount)}</td>
          <td>${S.formatINR(inv.gstTotal)}</td>
          <td><strong>${S.formatINR(inv.amount)}</strong></td>
          <td>
            <span class="status-pill ${isPaid ? "status-success" : "status-warning"}">${S.escapeHTML(inv.status)}</span>
            <div class="muted small">Due ${S.escapeHTML(inv.dueDate)}</div>
          </td>
          <td>
            ${isPaid
              ? `<button type="button" class="btn btn-outline btn-sm" onclick="AdminApp.openReceipt('${inv.id}')">GST Receipt</button>`
              : `<button type="button" class="btn btn-success btn-sm" onclick="AdminApp.markPaid('${inv.id}')">Mark Paid</button>`
            }
          </td>
        </tr>
      `;
    }).join("");
  }

  function markPaid(invoiceId) {
    const db = S.loadDB();
    const inv = db.invoices.find(i => i.id === invoiceId);
    if (!inv) return;
    inv.status = "Paid";
    inv.paidAt = S.todayISO();
    inv.method = "NEFT / UPI (Admin Confirmed)";
    inv.txnRef = "ADM" + Date.now().toString().slice(-8);
    S.addAudit(db, currentUser.name, `Marked ${inv.id} (${S.formatINR(inv.amount)}) as Paid`);
    S.saveDB(db);
    renderDashboard();
    S.showToast(`Invoice ${inv.id} marked Paid.`);
  }

  function openCreateInvoiceModal() {
    const db = S.loadDB();
    if (!db.projects.length) return S.showToast("No projects available to bill.", "error");
    const select = document.getElementById("ci-project");
    select.innerHTML = db.projects.map(p => {
      const client = db.users.find(u => u.id === p.clientId);
      const fin = S.getProjectFinancials(db, p);
      return `<option value="${p.id}" data-remaining="${fin.remainingUnbilledBase}">${S.escapeHTML(p.id)} — ${S.escapeHTML(p.title)} (${S.escapeHTML(client ? client.name : "")}) · Unbilled Base: ${S.formatINR(fin.remainingUnbilledBase)}</option>`;
    }).join("");

    const due = new Date();
    due.setDate(due.getDate() + 10);
    document.getElementById("ci-due").value = due.toISOString().split("T")[0];
    updateInvoiceGSTPreview();
    document.getElementById("modal-create-invoice").classList.remove("hidden");
  }

  function updateInvoiceGSTPreview() {
    const base = Number(document.getElementById("ci-amount").value || 0);
    const g = S.calculateGST(base);
    const box = document.getElementById("ci-gst-preview");
    if (box) {
      box.innerHTML = `Taxable Base: <strong>${S.formatINR(g.base)}</strong> + CGST (9%): <strong>${S.formatINR(g.cgst)}</strong> + SGST (9%): <strong>${S.formatINR(g.sgst)}</strong> = Grand Total: <strong style="color:var(--primary);">${S.formatINR(g.grandTotal)}</strong>`;
    }
  }

  function handleCreateInvoice(e) {
    e.preventDefault();
    const db = S.loadDB();
    const projId = document.getElementById("ci-project").value;
    const proj = db.projects.find(p => p.id === projId);
    if (!proj) return;

    const baseAmt = Math.round(Number(document.getElementById("ci-amount").value || 0));
    if (baseAmt < 500) return S.showToast("Base amount must be at least ₹500.", "error");

    const invId = S.nextInvoiceId(db);
    const inv = S.makeInvoice(
      invId, proj.id, proj.clientId,
      document.getElementById("ci-desc").value.trim(),
      baseAmt,
      document.getElementById("ci-due").value,
      "Pending"
    );

    db.invoices.unshift(inv);
    S.addAudit(db, currentUser.name, `Raised GST Invoice ${invId} for ${S.formatINR(inv.amount)}`);
    S.saveDB(db);
    e.target.reset();
    closeModal("modal-create-invoice");
    renderDashboard();
    S.showToast(`Raised ${invId} for ${S.formatINR(inv.amount)} (incl. 18% GST).`);
  }

  function renderClients(db) {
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
          <td><strong>${S.escapeHTML(c.name)}</strong></td>
          <td>${S.escapeHTML(c.company)}<div class="muted small">${c.gstin ? "GSTIN: " + S.escapeHTML(c.gstin) : "Unregistered / Individual"}</div></td>
          <td>${S.escapeHTML(c.email)}</td>
          <td>${S.escapeHTML(c.phone)}</td>
          <td>${S.escapeHTML(c.joinedAt)}</td>
          <td><span class="status-pill status-primary">${projCount}</span></td>
          <td><strong>${S.formatINR(paidSum)}</strong></td>
        </tr>
      `;
    }).join("");
  }

  function renderLeads(db) {
    const tbody = document.getElementById("admin-leads-tbody");
    if (!db.leads.length) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:24px;" class="muted">No public inquiries yet.</td></tr>`;
      return;
    }
    tbody.innerHTML = db.leads.map(l => {
      const pill = l.status === "Converted" ? "status-success" : (l.status === "Contacted" ? "status-primary" : "status-warning");
      return `
        <tr>
          <td><strong>${S.escapeHTML(l.name)}</strong><div class="muted small">${S.escapeHTML(l.email)} · ${S.escapeHTML(l.phone)}</div></td>
          <td>${S.escapeHTML(l.packageName)}</td>
          <td style="max-width:260px;">${S.escapeHTML(l.message)}</td>
          <td>${S.escapeHTML(l.createdAt)}</td>
          <td><span class="status-pill ${pill}">${S.escapeHTML(l.status)}</span></td>
          <td>
            <select class="btn btn-outline btn-sm" onchange="AdminApp.updateLeadStatus('${l.id}', this.value)">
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
    const db = S.loadDB();
    const lead = db.leads.find(l => l.id === leadId);
    if (!lead) return;
    lead.status = status;
    S.addAudit(db, currentUser.name, `Marked lead ${leadId} as ${status}`);
    S.saveDB(db);
    renderDashboard();
    S.showToast(`Lead ${leadId} updated to ${status}.`);
  }

  function renderAuditLog(db) {
    const tbody = document.getElementById("admin-audit-tbody");
    if (!tbody) return;
    const logs = db.auditLog || [];
    tbody.innerHTML = logs.length
      ? logs.map(entry => `
          <tr>
            <td style="white-space:nowrap;">${S.escapeHTML(entry.time)}</td>
            <td><strong>${S.escapeHTML(entry.actor)}</strong></td>
            <td>${S.escapeHTML(entry.action)}</td>
          </tr>
        `).join("")
      : `<tr><td colspan="3" style="text-align:center;" class="muted">No audit entries recorded yet.</td></tr>`;
  }

  function openReceipt(invoiceId) {
    const db = S.loadDB();
    const inv = db.invoices.find(i => i.id === invoiceId);
    if (!inv) return;
    const proj = db.projects.find(p => p.id === inv.projectId);
    const client = db.users.find(u => u.id === inv.clientId);
    const c = S.COMPANY;

    document.getElementById("receipt-content").innerHTML = `
      <div class="receipt-header">
        <div>
          <h3 style="margin-bottom:2px;">${S.escapeHTML(c.legalName)}</h3>
          <div class="muted small">${S.escapeHTML(c.address)}</div>
          <div class="muted small">GSTIN: <strong>${c.gstin}</strong> · State: ${c.state}</div>
        </div>
        <div style="text-align:right;">
          <span class="status-pill status-success">TAX INVOICE / PAID</span>
          <div class="small" style="margin-top:6px;"><strong>${S.escapeHTML(inv.id)}</strong></div>
          <div class="muted small">Paid On: ${S.escapeHTML(inv.paidAt || S.todayISO())}</div>
        </div>
      </div>
      <div class="receipt-row"><span>Client</span><strong>${S.escapeHTML(client ? `${client.name} (${client.company})` : "-")}</strong></div>
      <div class="receipt-row"><span>Project</span><strong>${S.escapeHTML(proj ? proj.title : inv.projectId)}</strong></div>
      <div class="receipt-row"><span>Description</span><span>${S.escapeHTML(inv.description)}</span></div>
      <div class="receipt-row"><span>Base Amount (SAC ${inv.sacCode || c.sacCode})</span><span>${S.formatINR(inv.baseAmount)}</span></div>
      <div class="receipt-row"><span>CGST @ 9% + SGST @ 9%</span><span>${S.formatINR(inv.cgst)} + ${S.formatINR(inv.sgst)}</span></div>
      <div class="receipt-row grand"><span>Grand Total Paid</span><span style="color:var(--success);">${S.formatINR(inv.amount)}</span></div>
      <div class="muted small" style="margin-top:10px;"><strong>Amount in Words:</strong> ${S.escapeHTML(S.amountToIndianWords(inv.amount))}</div>
    `;
    document.getElementById("modal-receipt").classList.remove("hidden");
  }

  function switchTab(tab) {
    document.querySelectorAll("[data-admin-tab]").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.adminTab === tab);
    });
    ["work", "billing", "clients", "leads", "audit"].forEach(t => {
      const el = document.getElementById("admin-tab-" + t);
      if (el) el.classList.toggle("hidden", t !== tab);
    });
    const titles = {
      work: ["Admin Console — Project & Work Manager", "Adjust stages, progress percentages, staging URLs, and developer notes."],
      billing: ["GST Billing & Receivables", "Every invoice enforces exact 18% GST (CGST 9% + SGST 9%) and SAC 998314."],
      clients: ["Registered Clients Directory", "Verified client accounts, GSTINs, project counts, and lifetime billing."],
      leads: ["Public Website Leads Inbox", "Inquiries received directly from contact.html and pricing.html."],
      audit: ["Security & Activity Audit Log", "Chronological trail of logins, registrations, project updates, and payments."]
    };
    document.getElementById("admin-page-title").textContent = titles[tab][0];
    document.getElementById("admin-page-subtitle").textContent = titles[tab][1];
  }

  function resetDemoData() {
    if (!confirm("Reset all demo projects, invoices, registrations, leads, and logs to factory defaults?")) return;
    S.resetDB();
    selectedProjectId = null;
    renderDashboard();
    S.showToast("Factory demo data restored.");
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add("hidden");
  }

  document.addEventListener("DOMContentLoaded", function () {
    currentUser = A.requireRole("admin");
    if (!currentUser) return;

    document.getElementById("create-invoice-form").addEventListener("submit", handleCreateInvoice);
    document.getElementById("ci-amount").addEventListener("input", updateInvoiceGSTPreview);
    document.querySelectorAll(".modal-backdrop").forEach(b => {
      b.addEventListener("click", e => { if (e.target === b) b.classList.add("hidden"); });
    });
    window.addEventListener("storage", e => { if (e.key === S.DB_KEY) renderDashboard(); });
    renderDashboard();
  });

  window.AdminApp = {
    switchTab,
    selectProject,
    onStageChange,
    saveProjectUpdate,
    sendReply,
    markPaid,
    openCreateInvoiceModal,
    openReceipt,
    updateLeadStatus,
    resetDemoData,
    closeModal,
    renderWorkManager
  };
})(window);
