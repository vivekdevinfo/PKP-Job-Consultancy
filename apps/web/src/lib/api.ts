/**
 * Browser-side client for the PKP API. Requests go to /api on this origin (proxied to Spring Boot)
 * and carry the session cookie. State-changing requests send the CSRF token from the XSRF-TOKEN cookie.
 */
export type Problem = {
  status: number;
  code: string;
  detail: string;
  errors?: Record<string, string>;
};

export class ApiError extends Error {
  constructor(public problem: Problem) {
    super(problem.detail);
  }
}

function readCookie(name: string): string | undefined {
  return document.cookie
    .split("; ")
    .find((c) => c.startsWith(name + "="))
    ?.split("=")[1];
}

async function csrfToken(): Promise<string> {
  let token = readCookie("XSRF-TOKEN");
  if (!token) {
    await fetch("/api/v1/auth/csrf", { credentials: "same-origin" });
    token = readCookie("XSRF-TOKEN");
  }
  return decodeURIComponent(token ?? "");
}

export async function api<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  const method = init.method ?? "GET";
  const headers: Record<string, string> = { Accept: "application/json" };
  if (init.body !== undefined) headers["Content-Type"] = "application/json";
  if (method !== "GET") headers["X-XSRF-TOKEN"] = await csrfToken();

  const res = await fetch(`/api/v1${path}`, {
    method,
    headers,
    credentials: "same-origin",
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
  });

  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError({
      status: res.status,
      code: data.code ?? "UNKNOWN",
      detail: data.detail ?? "Something went wrong. Please try again.",
      errors: data.errors,
    });
  }
  return data as T;
}

export type Me = {
  id: string;
  email: string;
  fullName: string;
  roles: string[];
  emailVerified: boolean;
};
