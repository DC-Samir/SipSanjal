
const API_URL = import.meta.env.VITE_API_URL;
const API_TIMEOUT_MS = 15_000;

export async function api(path, { method = "GET", body } = {}) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), API_TIMEOUT_MS);
  let response;

  try {
    try {
      const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
      response = await fetch(`${API_URL}${path}`, {
        method,
        credentials: "include",
        headers: body && !isFormData ? { "Content-Type": "application/json" } : undefined,
        body: isFormData ? body : body ? JSON.stringify(body) : undefined,
        signal: controller.signal,
      });
    } catch (error) {
      if (error.name === "AbortError") {
        throw new Error("The request timed out. Please try again.", {
          cause: error,
        });
      }
      throw new Error("Cannot reach the server. Is the backend running?", {
        cause: error,
      });
    }

    let data;

    try {
      data = await response.json();
    } catch (error) {
      if (error.name === "AbortError") {
        throw new Error("The request timed out. Please try again.", {
          cause: error,
        });
      }
      throw new Error("The server returned an invalid response.", {
        cause: error,
      });
    }

    if (!response.ok) {
      const error = new Error(data?.message || "Something went wrong");
      error.status = response.status;
      throw error;
    }

    return data;
  } finally {
    clearTimeout(timeoutId);
  }
}

// Fetch protected file responses without trying to parse them as JSON.
export async function apiFile(path) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), API_TIMEOUT_MS);

  try {
    const response = await fetch(`${API_URL}${path}`, {
      credentials: "include",
      signal: controller.signal,
    });

    if (!response.ok) {
      let data;
      try {
        data = await response.json();
      } catch {
        data = null;
      }
      const error = new Error(data?.message || "Unable to retrieve the evidence document.");
      error.status = response.status;
      throw error;
    }

    return await response.blob();
  } catch (error) {
    if (error.status) throw error;
    if (error.name === "AbortError") {
      throw new Error("The request timed out. Please try again.", { cause: error });
    }
    throw new Error("Cannot reach the server. Is the backend running?", { cause: error });
  } finally {
    clearTimeout(timeoutId);
  }
}
