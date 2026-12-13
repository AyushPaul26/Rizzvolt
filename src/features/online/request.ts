import { fetch } from "expo/fetch";

export class ServiceError extends Error {}
export function describeError(error: unknown) {
  return error instanceof ServiceError
    ? error.message
    : "Could not connect. Check your connection and try again.";
}

// Only repeat idempotent reads. Audio uploads always require a fresh user action.
export async function request<T>(
  url: string,
  consume: (response: Awaited<ReturnType<typeof fetch>>) => Promise<T>,
  options: Parameters<typeof fetch>[1] = {},
): Promise<T> {
  const retries = options.method === "POST" ? 0 : 1;
  for (let attempt = 0; ; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(
      () => controller.abort(),
      options.method === "POST" ? 30000 : 12000,
    );
    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
        redirect: "error",
        credentials: "omit",
      });
      if (response.status === 429)
        throw new ServiceError(
          "The service is busy or its quota is exhausted. Please try again later.",
        );
      if (response.status === 401 || response.status === 403)
        throw new ServiceError(
          "Access denied. Check service access or your saved key.",
        );
      if (response.status >= 500 && attempt < retries) continue;
      if (!response.ok)
        throw new ServiceError(
          "The service rejected this request. Please try again later.",
        );
      return await consume(response);
    } catch (e) {
      if (e instanceof ServiceError) throw e;
      if (attempt >= retries)
        throw new ServiceError(
          controller.signal.aborted
            ? "Request timed out. Try again."
            : "Check your internet connection and try again.",
        );
    } finally {
      clearTimeout(timer);
    }
  }
}
