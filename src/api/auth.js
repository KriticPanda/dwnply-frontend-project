// src/api/auth.js
import { apiRequest } from "./http";

export function login(credentials) {
  return apiRequest("/auth/login", {
    method: "POST",
    body: credentials, // { email, password }
  });
}

export function signup(credentials) {
  return apiRequest("/users", {
    method: "POST",
    body: credentials,
  });
}

export function verifyAuth(token) {
  return apiRequest("/auth/verify", { token });
}
