import { STORAGE_KEYS } from "../config.js";
import { getSession } from "../api.js";

export function saveSession({ token, user }) {
  if (token) {
    localStorage.setItem(STORAGE_KEYS.token, token);
  }

  localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
  sessionStorage.setItem(
    STORAGE_KEYS.session,
    JSON.stringify({
      loginAt: new Date().toISOString()
    })
  );
}

export function clearSession() {
  localStorage.removeItem(STORAGE_KEYS.token);
  localStorage.removeItem(STORAGE_KEYS.user);
  sessionStorage.removeItem(STORAGE_KEYS.session);
}

export function getStoredToken() {
  return localStorage.getItem(STORAGE_KEYS.token);
}

export function getStoredUser() {
  const raw = localStorage.getItem(STORAGE_KEYS.user);
  return raw ? JSON.parse(raw) : null;
}

export async function maybeRestoreSession() {
  if (!getStoredToken()) {
    return null;
  }

  try {
    const { user } = await getSession();
    saveSession({ user });
    return user;
  } catch (error) {
    clearSession();
    return null;
  }
}

export async function requireAuth(loginPath = "../index.html") {
  const token = getStoredToken();

  if (!token) {
    window.location.href = loginPath;
    return null;
  }

  try {
    const { user } = await getSession();
    saveSession({ user });
    return user;
  } catch (error) {
    clearSession();
    window.location.href = loginPath;
    return null;
  }
}
