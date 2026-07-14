/**
 * Enhanced session-based auth store using sessionStorage.
 * Stores JWT Token and Role securely.
 */

export type AuthRole = "patient" | "doctor" | "admin";

const ROLE_KEY = "medicare_auth_role";
const TOKEN_KEY = "medicare_auth_token";

export const auth = {
  getRole(): AuthRole | null {
    try {
      const v = sessionStorage.getItem(ROLE_KEY);
      if (v === "patient" || v === "doctor" || v === "admin") return v;
    } catch {}
    return null;
  },

  getToken(): string | null {
    try {
      return sessionStorage.getItem(TOKEN_KEY);
    } catch {}
    return null;
  },

  setAuth(role: AuthRole, token: string) {
    try {
      sessionStorage.setItem(ROLE_KEY, role);
      sessionStorage.setItem(TOKEN_KEY, token);
    } catch {}
  },

  clear() {
    try {
      sessionStorage.removeItem(ROLE_KEY);
      sessionStorage.removeItem(TOKEN_KEY);
    } catch {}
  },

  isLoggedIn(): boolean {
    return this.getRole() !== null && this.getToken() !== null;
  },
};
