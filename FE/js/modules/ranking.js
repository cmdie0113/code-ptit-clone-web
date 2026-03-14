import { getRanking } from "../api.js";
import { mountShell, renderAlert } from "../app.js";
import { requireAuth } from "./auth.js";

async function init() {
  const user = await requireAuth("../index.html");
  if (!user) {
    return;
  }

  const { content } = mountShell({
    title: "Bang xep hang",
    active: "ranking",
    basePath: "..",
    user
  });

  try {
    const { ranking } = await getRanking();

    content.innerHTML = `
      <div class="row g-3 mb-4">
        ${ranking
          .slice(0, 3)
          .map(
            (item) => `
              <div class="col-md-4">
                <div class="oj-card p-4 h-100">
                  <div class="oj-rank-pill mb-3">#${item.rank}</div>
                  <h2 class="h5 mb-1">${item.fullName}</h2>
                  <div class="oj-muted mb-3">${item.username} · ${item.className}</div>
                  <div class="d-flex justify-content-between">
                    <span>Solved</span>
                    <strong>${item.solvedCount}</strong>
                  </div>
                  <div class="d-flex justify-content-between mt-2">
                    <span>Total points</span>
                    <strong>${item.totalPoints}</strong>
                  </div>
                </div>
              </div>
            `
          )
          .join("")}
      </div>
      <div class="oj-card p-4">
        <div class="table-responsive">
          <table class="table oj-table align-middle">
            <thead>
              <tr>
                <th>Rank</th>
                <th>Username</th>
                <th>Ho ten</th>
                <th>Lop</th>
                <th>So bai giai</th>
                <th>Tong diem</th>
              </tr>
            </thead>
            <tbody>
              ${ranking
                .map(
                  (item) => `
                    <tr class="${item.username === user.username ? "table-warning" : ""}">
                      <td><span class="oj-rank-pill">#${item.rank}</span></td>
                      <td class="fw-semibold">${item.username}</td>
                      <td>${item.fullName}</td>
                      <td>${item.className}</td>
                      <td>${item.solvedCount}</td>
                      <td>${item.totalPoints}</td>
                    </tr>
                  `
                )
                .join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;
  } catch (error) {
    content.innerHTML = renderAlert(error.message, "danger");
  }
}

init();
