const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4100/api';

export async function apiFetch<T>(
  path: string,
  options: RequestInit & { token?: string | null } = {},
): Promise<T> {
  const { token, headers, ...rest } = options;
  const res = await fetch(`${API_BASE}${path}`, {
    ...rest,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(headers ?? {}),
    },
    cache: 'no-store',
  });

  if (!res.ok) {
    let msg = `Request failed (${res.status})`;
    try {
      const err = await res.json();
      msg = Array.isArray(err.message) ? err.message.join(', ') : (err.message ?? msg);
    } catch {
      // ignore non-json
    }
    throw new Error(msg);
  }

  return res.json() as Promise<T>;
}
