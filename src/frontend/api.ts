const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL?.trim() || "http://localhost:3000"
).replace(/\/+$/, "");

type ApiRequestOptions = {
  method?: "GET" | "POST" | "PATCH";
  token?: string;
  body?: unknown;
  signal?: AbortSignal;
};

export type ApiUser = {
  user_id: number;
  email: string;
  role: string;
  has_to_change_pass?: boolean;
};

export type LoginResponse = {
  user: ApiUser;
  token: string;
};

export type ApiTicket = {
  ticket_id: number;
  description: string;
  status?: string;
  date_created?: string | null;
  date_completed?: string | null;
  customer_first_name?: string;
  customer_last_name?: string;
  customer_phone?: string | null;
  customer_city?: string | null;
};

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const headers = new Headers();
  if (options.body !== undefined) {
    headers.set("Content-Type", "application/json");
  }
  if (options.token) {
    headers.set("Authorization", `Bearer ${options.token}`);
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: options.method ?? "GET",
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      signal: options.signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error;
    }

    throw new Error(
      `Could not connect to the API at ${API_BASE_URL}. Check that the backend is running and that VITE_API_BASE_URL is correct.`,
    );
  }

  const result: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const apiMessage =
      typeof result === "object" &&
      result !== null &&
      "message" in result &&
      typeof result.message === "string"
        ? result.message
        : undefined;
    const message = apiMessage ?? `The request failed (${response.status}).`;
    throw new Error(message);
  }

  if (result === null) {
    throw new Error("The API returned an empty or invalid JSON response.");
  }

  return result as T;
}
