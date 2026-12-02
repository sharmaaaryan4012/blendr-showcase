/**
 * Where the audio service lives. In production the browser talks to it directly
 * (uploads are large, so they shouldn't pass through the web host); locally it's
 * empty and Next.js proxies /api and /static to the backend.
 */
export const API_BASE = (process.env.NEXT_PUBLIC_API_BASE || "").replace(/\/$/, "");

export const api = (path: string) => `${API_BASE}${path}`;
