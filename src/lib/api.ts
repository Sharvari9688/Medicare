import { auth } from "./auth";

const BASE_URL = "https://medicare-p7q0.onrender.com";

type FetchOptions = RequestInit & {
  requiresAuth?: boolean;
};

export async function apiFetch(endpoint: string, options: FetchOptions = {}) {
  const { requiresAuth = true, headers, ...customConfig } = options;

  const config: RequestInit = {
    ...customConfig,
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
  };

  if (requiresAuth) {
    const token = auth.getToken();
    if (token) {
      config.headers = {
        ...config.headers,
        Authorization: `Bearer ${token}`,
      };
    }
  }

  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, config);
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      if (response.status === 401 && requiresAuth) {
        // Handle unauthorized (token expired, etc.)
        auth.clear();
        window.location.href = "/"; // redirect to home/login
      }
      throw new Error(data.error || data.message || "Something went wrong");
    }

    return data;
  } catch (error: any) {
    return Promise.reject(error.message || "Network Error");
  }
}
