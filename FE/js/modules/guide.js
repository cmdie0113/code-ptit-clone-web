import { getGuide } from "../api.js";
import { mountShell, renderAlert } from "../app.js";
import { maybeRestoreSession } from "./auth.js";

async function init() {
  const user = await maybeRestoreSession();
  const { content } = mountShell({
    title: "Huong dan nop bai",
    active: "guide",
    basePath: ".",
    user
  });

  try {
    const guide = await getGuide();
    content.innerHTML = `
      <div class="d-grid gap-4">
        ${guide.sections
          .map(
            (section, index) => `
              <div class="oj-card p-4">
                <div class="oj-guide-step">
                  <div class="small text-uppercase text-secondary fw-semibold mb-2">Buoc ${index + 1}</div>
                  <h2 class="h5 mb-3">${section.title}</h2>
                </div>
                <ul class="mt-3 mb-0 ps-3">
                  ${section.items.map((item) => `<li class="mb-2">${item}</li>`).join("")}
                </ul>
              </div>
            `
          )
          .join("")}
      </div>
    `;
  } catch (error) {
    content.innerHTML = renderAlert(error.message, "danger");
  }
}

init();
