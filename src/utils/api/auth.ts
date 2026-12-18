import { request } from "./request";
import type { AuthResponse } from "./types";

/** Endpoints de autenticação e leitura do usuário atual. */
export const authApi = {
  register: (username: string, email: string, password: string) =>
    request<AuthResponse>("POST", "/auth/register", {
      username,
      email,
      password,
    }),

  login: (email: string, password: string) =>
    request<AuthResponse>("POST", "/auth/login", { email, password }),

  me: () =>
    request<{ user: { id: number; username: string; email: string; tag?: string | null } }>(
      "GET",
      "/auth/me",
    ),
};
