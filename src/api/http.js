const API_BASE_URL = import.meta.env.VITE_API_URL?.replace(/\/+$/, "");

export async function apiRequest(path, { method = "GET", token, body } = {}) {
  if (!API_BASE_URL) {
    throw new Error("VITE_API_URL is not configured");
  }

  const headers = {
    Accept: "application/json",
    ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });

  const text = await response.text();
  let data = null;

  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      if (response.ok) {
        throw new Error("The server returned an invalid JSON response");
      }
    }
  }

  if (!response.ok) {
    const error = new Error(
      data && typeof data.message === "string"
        ? data.message
        : `Request failed (${response.status})`,
    );
    error.status = response.status;
    throw error;
  }

  return data;
}
