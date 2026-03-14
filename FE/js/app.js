import { logout } from "./api.js";
import { clearSession } from "./modules/auth.js";

const statusClassMap = {
  Accepted: "accepted",
  "Wrong Answer": "wrong-answer",
  "Time Limit Exceeded": "time-limit-exceeded",
  "Runtime Error": "runtime-error",
  "Compilation Error": "runtime-error",
  Unsolved: "unsolved"
};

export function formatStatusBadge(status) {
  const cssClass = statusClassMap[status] || "unsolved";
  return `<span class="oj-status ${cssClass}">${status}</span>`;
}

export function formatDifficultyBadge(difficulty) {
  const cssClass = String(difficulty).toLowerCase();
  return `<span class="oj-difficulty ${cssClass}">${difficulty}</span>`;
}

export function formatDateTime(value) {
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "short",
    timeStyle: "short"
  }).format(new Date(value));
}

export function mountShell({ rootId = "app", title, subtitle, active, basePath = ".", user = null }) {
  const root = document.getElementById(rootId);
  const navItems = [
    { key: "problems", href: `${basePath}/student/problems.html`, label: "Bai tap", icon: "fas fa-th-large" },
    { key: "submit", href: `${basePath}/student/submit.html`, label: "Nop bai", icon: "fas fa-cloud-upload-alt" },
    { key: "submissions", href: `${basePath}/student/submissions.html`, label: "Lich su", icon: "fas fa-history" },
    { key: "ranking", href: `${basePath}/student/ranking.html`, label: "Bang xep hang", icon: "fas fa-trophy" },
    { key: "profile", href: `${basePath}/user/profile.html`, label: "Ho so", icon: "fas fa-id-badge" },
    { key: "guide", href: `${basePath}/guide.html`, label: "Huong dan", icon: "fas fa-book" }
  ];

  root.innerHTML = `
    <nav class="navbar navbar-expand-lg oj-navbar sticky-top">
      <div class="container-fluid py-2">
        <a class="navbar-brand d-flex align-items-center gap-3 fw-semibold" href="${basePath}/student/problems.html">
          
          <span>
            <span class="d-block">Code PTIT</span>
          
          </span>
        </a>
        <div class="d-flex align-items-center gap-3">
          ${
            user
              = `
                <div class="text-right d-none d-md-block">
                  <div class="fw-semibold">${user.fullName}</div>
                  <small class="text-secondary">${user.studentCode}</small>
                </div>
                <button type="button" class="btn btn-outline-dark btn-sm" id="logout-button">
                  Dang xuat
                </button>
              `    
          }
        </div>
      </div>
    </nav>
    <main class="container-fluid py-4">
      <div class="row g-4">
        <div class="col-lg-3">
          <aside class="oj-sidebar">
      
            <div class="oj-sidebar-links">
              ${navItems
                .map(
                  (item) => `
                    <a class="oj-sidebar-link ${item.key === active ? "active" : ""}" href="${item.href}">
                      <i class="${item.icon}"></i>
                      <span>${item.label}</span>
                    </a>
                  `
                )
                .join("")}
            </div>
          </aside>
        </div>
        <div class="col-lg-9">
          <section class="mb-4">
            <h1 class="h3 mb-2">${title}</h1>
            <p class="oj-muted mb-0">${subtitle || ""}</p>
          </section>
          <section data-page-content></section>
        </div>
      </div>
    </main>
  `;

  const logoutButton = root.querySelector("#logout-button");
  if (logoutButton) {
    logoutButton.addEventListener("click", async () => {
      try {
        await logout();
      } catch (error) {
        console.warn(error.message);
      } finally {
        clearSession();
        window.location.href = `${basePath}/index.html`;
      }
    });
  }

  return {
    root,
    content: root.querySelector("[data-page-content]")
  };
}

export function renderAlert(message, tone = "success") {
  return `<div class="alert alert-${tone}" role="alert">${message}</div>`;
}

export function renderEmptyState(message) {
  return `
    <div class="oj-empty">
      <p class="fs-5 fw-semibold mb-2">${message}</p>
      
    </div>
  `;
}

export function renderStatCards(cards = []) {
  return `
    <div class="row g-3">
      ${cards
        .map(
          (card) => `
            <div class="col-md-6 col-xl-3">
              <div class="oj-stat-card h-100">
                <div class="oj-stat-label mb-2">${card.label}</div>
                <div class="oj-stat-value">${card.value}</div>
                <div class="oj-muted small mt-2">${card.note || ""}</div>
              </div>
            </div>
          `
        )
        .join("")}
    </div>
  `;
}
