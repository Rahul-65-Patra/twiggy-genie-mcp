
import { AI_LIMITS } from "./config";

export class BackendError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
    this.name = "BackendError";
  }
}

export async function backendRequest<T = unknown>(
  path: string,
  token: string,
  options: RequestInit = {}
): Promise<T> {

  const baseUrl = process.env.TWIGGY_API_URL;

  if (!baseUrl) {
    throw new Error(
      "TWIGGY_API_URL is not configured"
    );
  }

  if (!path.startsWith("/api/")) {
    throw new Error("Invalid backend path");
  }

  const headers = new Headers(options.headers);

  headers.set(
    "Authorization",
    `Bearer ${token}`
  );

  headers.set(
    "Content-Type",
    "application/json"
  );

  const response = await fetch(
    `${baseUrl.replace(/\/$/, "")}${path}`,
    {
      ...options,
      headers,
      cache: "no-store",
      signal: AbortSignal.timeout(
        AI_LIMITS.REQUEST_TIMEOUT_MS
      )
    }
  );

  const data = await response.json().catch(
    () => null
  );

  if (!response.ok) {
    throw new BackendError(
      response.status,

      typeof data?.message === "string"
        ? data.message
        : typeof data?.error?.message === "string"
          ? data.error.message
          : "Backend request failed"
    );
  }

  return data as T;
}
