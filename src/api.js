const TMDB_BASE = "https://api.themoviedb.org/3";
const TMDB_KEY = import.meta.env.VITE_TMDB_KEY;

export async function fetchFromTMDB(endpoint, params = {}) {
  const query = new URLSearchParams({ api_key: TMDB_KEY, ...params });
  const res = await fetch(`${TMDB_BASE}${endpoint}?${query}`);
  if (!res.ok) throw new Error(`TMDb error: ${res.status}`);
  return res.json();
}
