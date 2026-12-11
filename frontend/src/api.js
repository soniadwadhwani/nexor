// One small helper for every call to the Java backend.
// VITE_API_URL is only needed after deployment; locally the Vite proxy handles /api.
export const BASE = import.meta.env.VITE_API_URL || '/api';

export async function post(path, body) {
  let res;
  try {
    res = await fetch(BASE + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error('Cannot reach the server. Check that the Java backend is running on port 8080.');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    // `message` is the summary, `errors` maps field names to their messages.
    throw Object.assign(new Error(data.message || 'Something went wrong. Please try again.'), { fields: data.errors });
  }
  return data;
}
