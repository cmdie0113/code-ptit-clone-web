import { getProfile } from "../api.js";
import {
  formatDateTime,
  formatStatusBadge,
  mountShell,
  renderAlert,
  renderEmptyState,
  renderStatCards
} from "../app.js";
import { requireAuth } from "./auth.js";

async function init() {
  const user = await requireAuth("../index.html");
  if (!user) {
    return;
  }

  const { content } = mountShell({
    title: "Ho so nguoi dung",
    active: "profile",
    basePath: "..",
    user
  });

  try {
    const profile = await getProfile();

    content.innerHTML = `
      <div class="oj-profile-banner p-4 mb-4">
        <div class="position-relative">
          <div class="small text-uppercase opacity-75 mb-2">Tai khoan</div>
          <h2 class="mb-1">${profile.fullName}</h2>
          <p class="mb-3">${profile.username} · ${profile.studentCode} · ${profile.className}</p>
          <p class="mb-0" style="max-width: 42rem;">${profile.bio}</p>
        </div>
      </div>
      ${renderStatCards([
        { label: "So bai da nop", value: profile.solvedCount},
        { label: "Tong diem", value: profile.totalPoints},
        { label: "Accuracy", value: `${profile.accuracy}%` },
        { label: "Submission", value: profile.totalSubmissions }
      ])}
      <div class="oj-card p-4 mt-4">
        <div class="row g-3">
          <div class="col-md-4">
            <div class="border rounded-4 p-3 h-100">
              <div class="oj-muted small mb-2">Username</div>
              <div class="fw-semibold">${profile.username}</div>
            </div>
          </div>
          <div class="col-md-4">
            <div class="border rounded-4 p-3 h-100">
              <div class="oj-muted small mb-2">Nganh</div>
              <div class="fw-semibold">${profile.major}</div>
            </div>
          </div>
          <div class="col-md-4">
            <div class="border rounded-4 p-3 h-100">
              <div class="oj-muted small mb-2">Chuoi</div>
              <div class="fw-semibold">${profile.streak} ngay</div>
            </div>
          </div>
        </div>
      </div>
      <div class="oj-card p-4 mt-4">
        <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
          <h2 class="h5 mb-0">Lan nop gan day</h2>
          <a class="btn btn-outline-secondary btn-sm" href="../student/submissions.html">Mo lich su day du</a>
        </div>
        <div class="table-responsive">
          ${
            profile.recentSubmissions.length
              ? `
                <table class="table oj-table align-middle">
                  <thead>
                    <tr>
                      
                      <th>Problem</th>
                      <th>Ket qua</th>
                      <th>Time</th>
                      <th>Memory</th>
                      <th>Thoi gian</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${profile.recentSubmissions
                      .map(
                        (submission) => `
                          <tr>
                            
                            <td>${submission.problemId} - ${submission.problemTitle}</td>
                            <td>${formatStatusBadge(submission.result)}</td>
                            <td>${submission.time}</td>
                            <td>${submission.memory}</td>
                            <td>${formatDateTime(submission.submittedAt)}</td>
                          </tr>
                        `
                      )
                      .join("")}
                  </tbody>
                </table>
              `
              : renderEmptyState("Chua co lan nop nao gan day.")
          }
        </div>
      </div>
    `;
  } catch (error) {
    content.innerHTML = renderAlert(error.message, "danger");
  }
}

init();
