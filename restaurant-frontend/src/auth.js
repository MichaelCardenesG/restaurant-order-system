import { BACKEND_URL } from "./config";

// Session is kept in localStorage so kitchen/waiter tablets stay logged in
// until the token expires (24h) or the user logs out.
const TOKEN_KEY = "authToken";
const ROL_KEY = "authRol";

function storage() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function guardarSesion(token, rol) {
  const s = storage();
  if (!s) return;
  s.setItem(TOKEN_KEY, token);
  s.setItem(ROL_KEY, rol);
}

export function cerrarSesion() {
  const s = storage();
  if (!s) return;
  s.removeItem(TOKEN_KEY);
  s.removeItem(ROL_KEY);
  // Old key used before roles existed
  try { sessionStorage.removeItem("adminToken"); } catch { /* ignore */ }
}

export function getToken() {
  return storage()?.getItem(TOKEN_KEY) || null;
}

export function getRol() {
  return storage()?.getItem(ROL_KEY) || null;
}

// True if there is a token and it has not expired
export function sesionValida() {
  const token = getToken();
  if (!token) return false;
  try {
    const payload = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    return !payload.exp || payload.exp * 1000 > Date.now();
  } catch {
    return false;
  }
}

export function authHeaders(extra = {}) {
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${getToken()}`,
    ...extra,
  };
}

// Login page for each protected screen
export function rutaLogin(pathname) {
  if (pathname.startsWith("/admin")) return "/admin/login";
  if (pathname.startsWith("/cocina")) return "/cocina/login";
  return "/camarero/login";
}

// fetch() with the token; on 401/403 logs out and goes back to the login page
export function authFetch(path, options = {}) {
  return fetch(`${BACKEND_URL}${path}`, {
    ...options,
    headers: authHeaders(options.headers),
  }).then((res) => {
    if (res.status === 401 || res.status === 403) {
      cerrarSesion();
      window.location.assign(rutaLogin(window.location.pathname));
      throw new Error("Sesión expirada");
    }
    return res;
  });
}
