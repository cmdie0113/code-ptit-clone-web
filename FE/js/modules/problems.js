import { getProblems } from "../api.js";
import {
  formatDifficultyBadge,
  formatStatusBadge,
  mountShell,
  renderAlert,
  renderEmptyState,
  renderStatCards
} from "../app.js";
import { requireAuth } from "./auth.js";

function getLodash() {
  return window._ || null;
}

function getJQuery() {
  return window.jQuery || window.$ || null;
}

async function init() {
  const user = await requireAuth("../index.html");
  if (!user) {
    return;
  }

  const { content } = mountShell({
    title: "Danh sach bai tap",
    active: "problems",
    basePath: "..",
    user
  });

  try {
    const { stats, problems } = await getProblems();
    const state = {
      problems,
      keyword: "",
      difficulty: "all"
    };

    const render = () => {
      const filteredProblems = state.problems.filter((problem) => {
        const matchKeyword =
          !state.keyword ||
          [problem.id, problem.title, problem.category].join(" ").toLowerCase().includes(state.keyword);
        const matchDifficulty =
          state.difficulty === "all" || problem.difficulty.toLowerCase() === state.difficulty;

        return matchKeyword && matchDifficulty;
      });

      content.innerHTML = `
        ${renderStatCards([
          { label: "Tong bai tap", value: stats.totalProblems},
          { label: "Accepted", value: stats.solved },
          { label: "Wrong Answer", value: stats.wrong },
          { label: "Tong diem", value: stats.totalPoints}
        ])}
        <div class="oj-card p-4 mt-4">
          <div class="row g-3 align-items-end">
            <div class="col-md-8">
              <label class="form-label">Tim bai tap</label>
              <input type="search" class="form-control" id="problem-search" placeholder="Nhap ma bai, ten bai hoac chu de" value="${state.keyword}">
            </div>
            <div class="col-md-4">
              <label class="form-label">Do kho</label>
              <select class="custom-select" id="difficulty-filter">
                <option value="all">Tat ca</option>
                <option value="easy" ${state.difficulty === "easy" ? "selected" : ""}>Easy</option>
                <option value="medium" ${state.difficulty === "medium" ? "selected" : ""}>Medium</option>
                <option value="hard" ${state.difficulty === "hard" ? "selected" : ""}>Hard</option>
              </select>
            </div>
          </div>
          <div class="table-responsive mt-4">
            ${
              filteredProblems.length
                ? `
                  <table class="table oj-table align-middle">
                    <thead>
                      <tr>
                        <th>ID bai</th>
                        <th>Ten bai</th>
                        <th>Do kho</th>
                        <th>Chu de</th>
                        <th>Trang thai</th>
                        <th>Diem</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      ${filteredProblems
                        .map(
                          (problem) => `
                            <tr>
                              <td class="fw-semibold">${problem.id}</td>
                              <td>
                                <div class="fw-semibold">${problem.title}</div>
                                <div class="small oj-muted">Acceptance ${problem.acceptance}</div>
                              </td>
                              <td>${formatDifficultyBadge(problem.difficulty)}</td>
                              <td>${problem.category}</td>
                              <td>${formatStatusBadge(problem.status)}</td>
                              <td>${problem.points}</td>
                              <td class="text-end">
                                <a class="btn btn-sm btn-dark" href="../student/submit.html?problemId=${problem.id}">
                                  Submit
                                </a>
                              </td>
                            </tr>
                          `
                        )
                        .join("")}
                    </tbody>
                  </table>
                `
                : renderEmptyState("Khong tim thay bai tap phu hop.")
            }
          </div>
        </div>
      `;

      const searchInput = content.querySelector("#problem-search");
      const lodash = getLodash();
      const updateKeyword = (value) => {
        state.keyword = value.trim().toLowerCase();
        render();
      };

      const onInput =
        lodash && typeof lodash.debounce === "function"
          ? lodash.debounce((value) => updateKeyword(value), 180)
          : (value) => updateKeyword(value);

      searchInput?.addEventListener("input", (event) => {
        onInput(event.target.value || "");
      });

      content.querySelector("#difficulty-filter")?.addEventListener("change", (event) => {
        state.difficulty = event.target.value;
        render();
      });

      if (searchInput) {
        const jquery = getJQuery();
        const sourceItems =
          lodash && typeof lodash.uniq === "function"
            ? lodash.uniq(
                state.problems.flatMap((problem) => [problem.id, problem.title, problem.category]).filter(Boolean)
              )
            : [...new Set(state.problems.flatMap((problem) => [problem.id, problem.title, problem.category]))];

        if (jquery && jquery.fn && typeof jquery.fn.autocomplete === "function") {
          jquery(searchInput).autocomplete({
            minLength: 1,
            source: sourceItems,
            select: (_event, ui) => {
              updateKeyword(ui.item?.value || "");
            }
          });
        }
      }
    };

    render();
  } catch (error) {
    content.innerHTML = renderAlert(error.message, "danger");
  }
}

init();
