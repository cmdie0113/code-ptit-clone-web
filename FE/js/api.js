import { API_BASE_URLS, STORAGE_KEYS } from "./config.js";

function getToken() {
  return localStorage.getItem(STORAGE_KEYS.token);
}

async function request(path, options = {}) {
  if (typeof window.axios !== "function") {
    throw new Error("Khong tim thay Axios tren frontend. Hay kiem tra CDN script.");
  }

  const headers = { ...(options.headers || {}) };
  const token = getToken();
  let lastError = null;
  let lastApiMessage = null;

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  for (const baseUrl of API_BASE_URLS) {
    try {
      const response = await window.axios({
        url: `${baseUrl}${path}`,
        method: options.method || "GET",
        headers,
        data: options.data,
        validateStatus: () => true
      });

      const data = response.data || {};
      const isSuccess = response.status >= 200 && response.status < 300;

      if (isSuccess) {
        return data;
      }

      lastApiMessage = data.message || `API error ${response.status}`;
    } catch (error) {
      lastError = error;
    }
  }

  if (lastApiMessage) {
    throw new Error(lastApiMessage);
  }

  if (lastError) {
    throw new Error(
      "Khong the ket noi toi backend. Hay kiem tra BE dang chay tai http://localhost:3200 va mo frontend bang http://localhost:8082 hoac http://127.0.0.1:8082."
    );
  }

  throw new Error("Co loi xay ra khi goi API.");
}

export function login(payload) {
  return request("/auth/login", {
    method: "POST",
    data: payload
  });
}

export function getSession() {
  return request("/auth/session");
}

export function logout() {
  return request("/auth/logout", { method: "POST" });
}

export function getProblems(search = "") {
  const query = search ? `?search=${encodeURIComponent(search)}` : "";
  return request(`/problems${query}`);
}

export function getProblem(problemId) {
  return request(`/problems/${encodeURIComponent(problemId)}`);
}

export function getSubmissions() {
  return request("/submissions");
}

export function submitSolution(formData) {
  return request("/submissions", {
    method: "POST",
    data: formData
  });
}

export function getRanking() {
  return request("/ranking");
}

export function getProfile() {
  return request("/profile");
}

export function getGuide() {
  return request("/guide");
}
