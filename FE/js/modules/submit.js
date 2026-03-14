import { getProblem, getProblems, submitSolution } from "../api.js";
import { formatStatusBadge, mountShell, renderAlert } from "../app.js";
import { requireAuth } from "./auth.js";

function getProblemIdFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get("problemId") || "";
}

async function init() {
  const user = await requireAuth("../index.html");
  if (!user) {
    return;
  }

  const { content } = mountShell({
    title: "Nop bai",
    active: "submit",
    basePath: "..",
    user
  });

  try {
    const { problems } = await getProblems();
    const selectedProblemId = getProblemIdFromUrl();

    content.innerHTML = `
      <div class="row g-4">
        <div class="col-lg-7">
          <div class="oj-card p-4">
            <div id="submit-alert"></div>
            <form id="submit-form" novalidate>
              <div class="mb-3">
                <label class="form-label">Bai tap</label>
                <select class="custom-select" name="problemId" required>
                  <option value="">Chon bai can nop</option>
                  ${problems
                    .map(
                      (problem) => `
                        <option value="${problem.id}" ${problem.id === selectedProblemId ? "selected" : ""}>
                          ${problem.id} - ${problem.title}
                        </option>
                      `
                    )
                    .join("")}
                </select>
              </div>
              <div class="mb-3">
                <label class="form-label">Ngon ngu</label>
                <select class="custom-select" name="language" required>
                  <option value="C++17">C++17</option>
                  <option value="C++20">C++20</option>
                </select>
              </div>
              <div class="mb-3">
                <label class="form-label">Upload file .cpp</label>
                <div class="oj-upload-box">
                  <input class="form-control" type="file" name="sourceFile" accept=".cpp" required>
                  <div class="form-text mt-2">Dung luong toi da 2MB.</div>
                </div>
              </div>
              <div class="d-flex gap-2">
                <button type="submit" class="btn btn-dark" id="submit-button">Submit</button>
                <a class="btn btn-outline-secondary" href="../student/submissions.html">Xem lich su</a>
              </div>
            </form>
          </div>
          <div class="oj-card p-4 mt-4" id="problem-detail-card">
            <p class="oj-muted mb-0">Chon mot bai tap de xem de bai, input/output va vi du mau.</p>
          </div>
        </div>
        
          
        </div>
      </div>
    `;

    const form = content.querySelector("#submit-form");
    const alertBox = content.querySelector("#submit-alert");
    const submitButton = content.querySelector("#submit-button");
    const detailCard = content.querySelector("#problem-detail-card");
    const problemSelect = form.querySelector('select[name="problemId"]');

    async function renderProblemDetail(problemId) {
      if (!problemId) {
        detailCard.innerHTML = `<p class="oj-muted mb-0">Chon mot bai tap de xem de bai, input/output va vi du mau.</p>`;
        return;
      }

      try {
        const problem = await getProblem(problemId);
        detailCard.innerHTML = `
          <div class="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-3">
            <div>
              <h2 class="h5 mb-1">${problem.id} - ${problem.title}</h2>
              <div class="small oj-muted">${problem.category} · ${problem.difficulty} · ${problem.points} points</div>
            </div>
            <span class="badge badge-dark">${problem.acceptance} Accepted</span>
          </div>
          <div class="mb-3">
            <h3 class="h6">De bai</h3>
            <p class="mb-0">${problem.statement || "Chua co noi dung de bai trong database. Chay npm run update-problems trong BE de cap nhat."}</p>
          </div>
          <div class="mb-3">
            <h3 class="h6">Input</h3>
            <p class="mb-0">${problem.inputFormat || "Chua co du lieu input."}</p>
          </div>
          <div class="mb-3">
            <h3 class="h6">Output</h3>
            <p class="mb-0">${problem.outputFormat || "Chua co du lieu output."}</p>
          </div>
          <div class="row g-3">
            <div class="col-md-6">
              <h3 class="h6">Sample Input</h3>
              <pre class="bg-light border rounded p-3 mb-0"><code>${problem.sampleInput || "Chua co sample input."}</code></pre>
            </div>
            <div class="col-md-6">
              <h3 class="h6">Sample Output</h3>
              <pre class="bg-light border rounded p-3 mb-0"><code>${problem.sampleOutput || "Chua co sample output."}</code></pre>
            </div>
          </div>
        `;
      } catch (error) {
        detailCard.innerHTML = renderAlert(error.message, "danger");
      }
    }

    problemSelect.addEventListener("change", (event) => {
      renderProblemDetail(event.target.value);
    });

    await renderProblemDetail(selectedProblemId);

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const formData = new FormData(form);
      const problemId = formData.get("problemId");
      const language = formData.get("language");
      const file = formData.get("sourceFile");

      if (!problemId || !language || !(file instanceof File) || !file.name) {
        alertBox.innerHTML = renderAlert("Vui long chon bai, ngon ngu va file .cpp.", "danger");
        return;
      }

      if (!file.name.toLowerCase().endsWith(".cpp")) {
        alertBox.innerHTML = renderAlert("Chi chap nhan file co duoi .cpp.", "danger");
        return;
      }

      submitButton.disabled = true;
      submitButton.textContent = "Dang nop bai...";
      alertBox.innerHTML = "";

      try {
        const response = await submitSolution(formData);
        const { submission } = response;
        alertBox.innerHTML = `
          ${renderAlert(response.message, "success")}
          <div class="oj-card p-3 mt-3">
            <div class="d-flex justify-content-between align-items-center flex-wrap gap-2">
              <div>
                <div class="fw-semibold">${submission.problemId} - ${submission.problemTitle}</div>
                <div class="small oj-muted">${submission.language} · ${submission.fileName}</div>
              </div>
              <div>${formatStatusBadge(submission.result)}</div>
            </div>
            <div class="row g-3 mt-1">
              <div class="col-6"><strong>Time:</strong> ${submission.time}</div>
              <div class="col-6"><strong>Memory:</strong> ${submission.memory}</div>
            </div>
            <div class="small oj-muted mt-2">${submission.detail || ""}</div>
          </div>
        `;
        form.reset();
      } catch (error) {
        alertBox.innerHTML = renderAlert(error.message, "danger");
      } finally {
        submitButton.disabled = false;
        submitButton.textContent = "Submit";
      }
    });
  } catch (error) {
    content.innerHTML = renderAlert(error.message, "danger");
  }
}

init();
