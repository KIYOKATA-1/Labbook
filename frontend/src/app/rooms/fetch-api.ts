export function fetchApi(path: string, options?: RequestInit) {
  const baseUrl = process.env.API_BASE_URL ?? "http://127.0.0.1:8000";

  return fetch(`${baseUrl.replace(/\/+$/, "")}${path}`, {
    ...options,
    cache: "no-store",
    signal: AbortSignal.timeout(3000),
  });
}
