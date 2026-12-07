// URL del backend. En Railway se define con la variable VITE_API_URL
// (por ejemplo https://restaurant-backend.up.railway.app). En local usa 8080.
export const BACKEND_URL = (import.meta.env.VITE_API_URL || "http://localhost:8080").replace(/\/+$/, "");
