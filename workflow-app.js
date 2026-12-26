/*
  =========================================================
  JAY C O B — MILTON WORKFLOW APP SHELL
  =========================================================

  Shared JavaScript for the Milton workflow admin pages.
  Reuses the ORIGINAL theme (workflow.css) and the original
  API base URL + admin token keys, so the new workflow pages
  look and authenticate exactly like the existing admin console.

  Each workflow page calls WorkflowApp.boot({ render }) where
  `render` is a function that receives the content element and
  populates it with that page's view.
*/

const API =
    window.JAYCOB_API_BASE ||
    "https://emmanueljacobgithubio-production.up.railway.app/api";

const ADMIN_TOKEN_KEY = "jaycobAdminToken";
const ADMIN_KEY = "jaycobAdmin";

let adminToken = localStorage.getItem(ADMIN_TOKEN_KEY);
let adminData = null;

try {
    adminData = JSON.parse(localStorage.getItem(ADMIN_KEY) || "null");
} catch (error) {
    adminData = null;
}

/* ===========================================================
   UTILITY HELPERS (match the original admin console)
   =========================================================== */

function escapeHTML(value) {
    if (value === null || value === undefined) return "";
    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

function formatMoney(value) {
    return "MWK " + Number(value || 0).toLocaleString();
}

function formatDate(value) {
    if (!value) return "-";
    try {
        return new Date(value).toLocaleString();
    } catch (error) {
        return escapeHTML(value);
    }
}

function normalizeArray(result, keys = []) {
    if (Array.isArray(result)) return result;
    for (const key of keys) {
        if (Array.isArray(result?.[key])) return result[key];
    }
    if (Array.isArray(result?.data)) return result.data;
    if (Array.isArray(result?.items)) return result.items;
    return [];
}

/* ===========================================================
   API CLIENT
   =========================================================== */

async function apiRequest(endpoint, options = {}) {
    const headers = {
        "Content-Type": "application/json",
        ...(options.headers || {})
    };

    if (adminToken) {
        headers.Authorization = `Bearer ${adminToken}`;
    }

    const response = await fetch(API + endpoint, {
        ...options,
        headers
    });

    let data = null;
    try {
        data = await response.json();
    } catch (error) {
        data = null;
    }

    if (response.status === 401 || response.status === 403) {
        localStorage.removeItem(ADMIN_TOKEN_KEY);
        localStorage.removeItem(ADMIN_KEY);
        adminToken = null;
        adminData = null;
        window.location.href = "admin-login.html";
        throw new Error("Session expired");
    }

    if (!response.ok) {
        const message =
            (data && (data.message || data.error)) ||
            `Request failed (${response.status})`;
        const error = new Error(message);
        error.status = response.status;
        error.data = data;
        throw error;
    }

    return data;
}

/* ===========================================================
   NAVIGATION (workflow modules + link back to admin console)
   =========================================================== */

const NAV_GROUPS = [
    {
        title: "Workflow",
        items: [
            { id: "approvals", icon: "📝", label: "Approvals", page: "workflow-approvals.html" },
            { id: "disbursement", icon: "💵", label: "Disbursement", page: "workflow-disbursement.html" },
            { id: "active-loans", icon: "💳", label: "Active Loans", page: "workflow-active-loans.html" },
            { id: "payments", icon: "📅", label: "Payments & Schedules", page: "workflow-payments.html" },
            { id: "defaulted", icon: "⚠️", label: "Defaulted Clients", page: "workflow-defaulted.html" }
        ]
    },
    {
        title: "Insights",
        items: [
            { id: "reports", icon: "📈", label: "Reports & Analytics", page: "workflow-reports.html" },
            { id: "misc", icon: "🛠️", label: "Help, Content & Backups", page: "workflow-misc.html" }
        ]
    },
    {
        title: "Console",
        items: [
            { id: "admin", icon: "📊", label: "Main Dashboard", page: "admin-login.html" }
        ]
    }
];

/* ===========================================================
   SHELL RENDERING
   =========================================================== */

function renderSidebar(activeId) {
    const groups = NAV_GROUPS.map(group => {
        const items = group.items
            .map(item => {
                const active = item.id === activeId ? " active" : "";
                return `
                    <a href="${item.page}" class="nav-btn${active}">
                        <span class="nav-icon">${item.icon}</span>
                        ${escapeHTML(item.label)}
                    </a>`;
            })
            .join("");
        return `
            <div class="nav-title">${escapeHTML(group.title)}</div>
            ${items}`;
    }).join("");

    return `
        <aside class="sidebar" id="sidebar">
            <div class="brand">
                <img src="assets/jaycob-logo.webp" alt="JAY C O B Financial Services" class="brand-logo-img">
                <div class="brand-text">
                    <strong>JAY C O B</strong>
                    <span>FINANCIAL SERVICES</span>
                </div>
            </div>
            <div class="sidebar-scroll">${groups}</div>
            <div class="sidebar-footer">
                <button class="logout-btn" onclick="WorkflowApp.logout()">
                    🚪 Logout
                </button>
            </div>
        </aside>`;
}

function renderTopbar(pageTitle) {
    const name =
        adminData?.full_name ||
        adminData?.name ||
        adminData?.email ||
        "Administrator";

    const initial = String(name).charAt(0).toUpperCase();

    return `
        <header class="topbar">
            <div class="topbar-left">
                <button class="mobile-menu" onclick="WorkflowApp.toggleSidebar()">☰</button>
                <img src="assets/jaycob-logo.webp" alt="JAY C O B Financial Services" class="topbar-logo">
                <div class="page-title" id="pageTitle">${escapeHTML(pageTitle)}</div>
            </div>
            <div class="topbar-right">
                <div class="system-status">
                    <span class="status-dot"></span>
                    System Online
                </div>
                <div class="admin-mini">
                    <div class="admin-avatar" id="adminAvatar">${escapeHTML(initial)}</div>
                    <span id="adminNameTop">${escapeHTML(name)}</span>
                </div>
            </div>
        </header>`;
}

/* ===========================================================
   WORKFLOW APP
   =========================================================== */

const WorkflowApp = {
    adminToken,
    adminData,

    /* Auth guard — redirect to login if not authenticated. */
    requireAuth() {
        if (!adminToken) {
            window.location.href = "admin-login.html";
            return false;
        }
        return true;
    },

    /* Build the full shell (sidebar + topbar + content) and
       run the page's render function into the content area. */
    boot({ activeId, pageTitle, render }) {
        if (!this.requireAuth()) return;

        const root = document.getElementById("workflow-app");
        root.id = "adminApp";
        root.className = "";
        root.innerHTML = `
            ${renderSidebar(activeId)}
            <main class="main">
                ${renderTopbar(pageTitle)}
                <div class="content" id="workflow-content"></div>
            </main>`;

        this.toggleSidebar = this.toggleSidebar.bind(this);

        const content = document.getElementById("workflow-content");
        if (typeof render === "function") {
            Promise.resolve(render(content))
                .then(html => {
                    content.innerHTML =
                        `<section class="section active">${html || ""}</section>`;
                })
                .catch(error => {
                    console.error("Workflow render error:", error);
                    content.innerHTML =
                        `<section class="section active">` +
                        `<div class="card"><div class="card-header"><h3>Error</h3></div>` +
                        `<div class="card-body"><p>${escapeHTML(error.message || String(error))}</p></div></div>` +
                        `</section>`;
                });
        }
    },

    toggleSidebar() {
        document.getElementById("sidebar").classList.toggle("open");
    },

    logout() {
        localStorage.removeItem(ADMIN_TOKEN_KEY);
        localStorage.removeItem(ADMIN_KEY);
        window.location.href = "admin-login.html";
    },

    /* Convenience helpers exposed to page scripts. */
    api: apiRequest,
    escapeHTML,
    formatMoney,
    formatDate,
    normalizeArray,

    /* Standard card builder. */
    card(title, bodyHTML, actionsHTML = "") {
        return `
            <div class="card">
                ${title ? `<div class="card-header"><h3>${escapeHTML(title)}</h3>${actionsHTML}</div>` : ""}
                <div class="card-body">${bodyHTML}</div>
            </div>`;
    },

    /* Standard table builder. */
    table(headers, rows) {
        const head = headers
            .map(h => `<th>${escapeHTML(h)}</th>`)
            .join("");
        const body = rows
            .map(row => `<tr>${row.map(cell => `<td>${cell}</td>`).join("")}</tr>`)
            .join("");
        return `
            <div class="table-wrap">
                <table>
                    <thead><tr>${head}</tr></thead>
                    <tbody>${body || `<tr><td colspan="${headers.length}" class="empty">No records found.</td></tr>`}</tbody>
                </table>
            </div>`;
    },

    /* Status badge builder (original theme status pills). */
    badge(status) {
        const value = String(status || "");
        const cls =
            /active|disbursed|paid|approved|online|closed/i.test(value) ? "status-active" :
            /pending|review|recommended|restructured|rolled/i.test(value) ? "status-pending" :
            /default|overdue|rejected|blocked|failed/i.test(value) ? "status-blocked" :
            "status-pending";
        return `<span class="${cls}">${escapeHTML(value)}</span>`;
    },

    /* Stat card builder. */
    stat(label, value, icon, sub) {
        return `
            <div class="stat-card">
                <div class="stat-top">
                    <span class="stat-label">${escapeHTML(label)}</span>
                    <span class="stat-icon">${icon || "📊"}</span>
                </div>
                <div class="stat-value">${value}</div>
                <div class="stat-change">${escapeHTML(sub || "")}</div>
            </div>`;
    }
};

window.WorkflowApp = WorkflowApp;
