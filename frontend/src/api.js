const API = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');
export const imageBase = API.replace(/\/api$/, '');
export function imageUrl(path) { return path ? `${imageBase}${path}` : ''; }
export async function request(route, options={}) {
  const token = localStorage.getItem('findit_token');
  const headers = { ...(options.body instanceof FormData ? {} : {'Content-Type':'application/json'}), ...(token ? {Authorization:`Bearer ${token}`} : {}), ...options.headers };
  const response = await fetch(`${API}${route}`, { ...options, headers });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || `Request failed (${response.status})`);
  return data;
}
