import { api } from "@/api/client";
import type { TokenResponse, UserOut, Role } from "@/api/types";

export async function register(body: {
  email: string;
  full_name: string;
  password: string;
}): Promise<UserOut> {
  const { data } = await api.post<UserOut>("/auth/register", body);
  return data;
}

export async function login(body: {
  email: string;
  password: string;
}): Promise<TokenResponse> {
  const { data } = await api.post<TokenResponse>("/auth/login", body);
  return data;
}

export async function logout(): Promise<void> {
  await api.post("/auth/logout");
}

export async function getMe(): Promise<UserOut> {
  const { data } = await api.get<UserOut>("/auth/me");
  return data;
}

export async function listUsers(): Promise<UserOut[]> {
  const { data } = await api.get<UserOut[]>("/auth/users");
  return data;
}

export async function changeRole(userId: number, role: Role): Promise<UserOut> {
  const { data } = await api.patch<UserOut>(`/auth/users/${userId}/role`, { role });
  return data;
}
