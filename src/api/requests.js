// src/api/requests.js
import { apiRequest } from "./http";

export async function getMyRequests(token) {
  const data = await apiRequest("/requests", { token });
  return data.requests;
}

export async function getOpenRequests() {
  const data = await apiRequest("/requests/open");
  return data.requests;
}

export async function createRequest(request, token) {
  const data = await apiRequest("/requests", {
    method: "POST",
    token,
    body: request,
  });
  return data.request;
}

export async function searchRequests(gameId, token) {
  const query = new URLSearchParams({ gameId: String(gameId) });
  const data = await apiRequest(`/requests/search?${query}`, { token });
  return data.requests;
}
