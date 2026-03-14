import { login } from "../api.js";
import { renderAlert } from "../app.js";
import { clearSession, getStoredToken, saveSession, maybeRestoreSession } from "./auth.js";

const form = document.getElementById("login-form");
const alertBox = document.getElementById("login-alert");
const sessionAlertBox = document.getElementById("session-alert");
const submitButton = document.getElementById("login-submit");
const usernameInput = document.getElementById("username");
const passwordInput = document.getElementById("password");
const params = new URLSearchParams(window.location.search);

if (params.get("reset") === "1") {
  clearSession();
  
}

if (getStoredToken() && params.get("reset") !== "1") {
  maybeRestoreSession().then((user) => {
    if (user) {
      sessionAlertBox.innerHTML = `
        ${renderAlert("Da tim thay session cu hop le.", "info")}
      `;
    }
  });
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const username = usernameInput.value.trim();
  const password = passwordInput.value.trim();

  if (!username || !password) {
    alertBox.innerHTML = renderAlert("Vui long nhap day du username va password.", "danger");
    return;
  }

  submitButton.disabled = true;
  submitButton.textContent = "Dang dang nhap...";
  alertBox.innerHTML = "";

  try {
    const data = await login({ username, password });
    saveSession(data);
    alertBox.innerHTML = renderAlert("Dang nhap thanh cong. Dang chuyen huong...", "success");
    setTimeout(() => {
      window.location.href = "./student/problems.html";
    }, 700);
  } catch (error) {
    alertBox.innerHTML = renderAlert(error.message, "danger");
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Dang nhap";
  }
});
