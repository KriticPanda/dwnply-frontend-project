// src/api/requests.js
import { apiRequest } from "./http";

export async function searchRequests(gameId, token) {
  const query = new URLSearchParams({ gameId: String(gameId) });
  const data = await apiRequest(`/requests/search?${query}`, { token });
  return data.requests;
}
