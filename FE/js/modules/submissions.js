import { getSubmissions } from "../api.js";
import {
  formatDateTime,
  formatStatusBadge,
  mountShell,
  renderAlert,
  renderEmptyState,
  renderStatCards
} from "../app.js";
import { subscribeSubmissionCreated } from "../realtime.js";
import { requireAuth } from "./auth.js";

function sortSubmissions(submissions) {
  const lodash = window._ || null;

  if (lodash && typeof lodash.orderBy === "function") {
    return lodash.orderBy(submissions, ["submittedAt", "id"], ["desc", "desc"]);
  }

  return [...submissions].sort((left, right) => new Date(right.submittedAt).getTime() - new Date(left.submittedAt).getTime());
}

async function init() {
  const user = await requireAuth("../index.html");
  if (!user) {
    return;
  }

  const { content } = mountShell({
    title: "Lich su nop bai",
    active: "submissions",
    basePath: "..",
    user
  });

  try {
    const { submissions } = await getSubmissions();
    const state = {
      submissions: sortSubmissions(submissions),
      realtimeMessage: "",
      realtimeTone: "info"
    };

    const render = () => {
      const accepted = state.submissions.filter((item) => item.result === "Accepted").length;
      const wrong = state.submissions.filter((item) => item.result === "Wrong Answer").length;
      const unstable = state.submissions.filter((item) =>
        ["Time Limit Exceeded", "Runtime Error", "Compilation Error"].includes(item.result)
      ).length;

      content.innerHTML = `
        ${state.realtimeMessage ? renderAlert(state.realtimeMessage, state.realtimeTone) : ""}
        ${renderStatCards([
          { label: "Tong lan nop", value: state.submissions.length,},
          { label: "Accepted", value: accepted },
          { label: "Wrong Answer", value: wrong },
          { label: "Loi runtime/TLE", value: unstable}
        ])}
        <div class="oj-card p-4 mt-4">
          <div class="table-responsive">
            ${
              state.submissions.length
                ? `
                  <table class="table oj-table align-middle">
                    <thead>
                      <tr>
                        
                        <th>Problem</th>
                        <th>Result</th>
                        <th>Language</th>
                        <th>Time</th>
                        <th>Memory</th>
                        <th>Submitted</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${state.submissions
                        .map(
                          (submission) => `
                            <tr>
                              
                              <td>
                                <div class="fw-semibold">${submission.problemId}</div>
                                <div class="small oj-muted">${submission.problemTitle}</div>
                              </td>
                              <td>${formatStatusBadge(submission.result)}</td>
                              <td>${submission.language}</td>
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
                : renderEmptyState("Ban chua co submission nao.")
            }
          </div>
        </div>
      `;
    };

    render();

    try {
      const unsubscribe = await subscribeSubmissionCreated((payload = {}) => {
        const incoming = payload.submission;
        if (!incoming?.id) {
          return;
        }

        state.submissions = sortSubmissions([
          incoming,
          ...state.submissions.filter((item) => item.id !== incoming.id)
        ]);
        state.realtimeMessage = `Realtime: da nhan ket qua moi cho ${incoming.problemId} (${incoming.result}).`;
        state.realtimeTone = incoming.result === "Accepted" ? "success" : "info";
        render();
      });

      window.addEventListener(
        "beforeunload",
        () => {
          unsubscribe();
        },
        { once: true }
      );
    } catch (socketError) {
      console.warn("Socket.io chua ket noi duoc:", socketError.message);
    }
  } catch (error) {
    content.innerHTML = renderAlert(error.message, "danger");
  }
}

init();
