/**
 * Shared HTTP fetch utilities with timeout, retry, and error handling.
 */

export class HttpError extends Error {
  constructor(
    public readonly status: number,
    public readonly statusText: string,
    public readonly url: string,
    public readonly body?: string
  ) {
    super(`HTTP ${status} (${statusText}) from ${url}`);
    this.name = "HttpError";
  }
}

interface FetchOptions extends RequestInit {
  timeout?: number;
  retries?: number;
}

async function fetchWithTimeout(
  url: string,
  options: FetchOptions = {}
): Promise<Response> {
  const { timeout = 30_000, retries = 3, ...fetchOpts } = options;

  let lastError: Error | undefined;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeout);

      const response = await fetch(url, {
        ...fetchOpts,
        signal: controller.signal,
      });

      clearTimeout(timer);

      if (response.status === 429 || response.status === 503) {
        if (attempt < retries) {
          const delay = Math.min(1000 * 2 ** attempt, 30_000);
          await sleep(delay);
          continue;
        }
      }

      if (!response.ok) {
        const body = await response.text().catch(() => "");
        throw new HttpError(response.status, response.statusText, url, body);
      }

      return response;
    } catch (error) {
      lastError = error as Error;
      if (
        error instanceof HttpError &&
        error.status !== 429 &&
        error.status !== 503
      ) {
        throw error;
      }
      if ((error as Error).name === "AbortError") {
        throw new Error(`Request timed out after ${timeout}ms: ${url}`);
      }
      if (attempt < retries) {
        const delay = Math.min(1000 * 2 ** attempt, 30_000);
        await sleep(delay);
      }
    }
  }

  throw lastError || new Error(`Request failed after ${retries} retries: ${url}`);
}

export async function fetchJSON<T = unknown>(
  url: string,
  options?: FetchOptions
): Promise<T> {
  const response = await fetchWithTimeout(url, options);
  return response.json() as Promise<T>;
}

export async function fetchText(
  url: string,
  options?: FetchOptions
): Promise<string> {
  const response = await fetchWithTimeout(url, options);
  return response.text();
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
