// All communication with the Flask backend happens in this one file.

// Where the backend lives:
//   1. VITE_API_URL, if it is set (a backend hosted somewhere else)
//   2. on your own computer: the local Flask server
//   3. on Vercel: the same website, under /api
const API_URL =
  import.meta.env.VITE_API_URL || (import.meta.env.DEV ? "http://localhost:5000" : "/api");

// Small helper: call the API and always return JSON, or throw a readable error.
async function callApi(path, options) {
  let response;
  try {
    response = await fetch(API_URL + path, options);
  } catch {
    // fetch itself failed: the backend is off or unreachable
    throw { message: "Cannot reach the backend. Please check that the API is running.", details: [] };
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw { message: data.error || "The server returned an error.", details: data.details || [] };
  }
  return data;
}

export function getHealth() {
  return callApi("/health");
}

export function getModelInfo() {
  return callApi("/model-info");
}

export function predictStudent(student) {
  return callApi("/predict", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(student),
  });
}
