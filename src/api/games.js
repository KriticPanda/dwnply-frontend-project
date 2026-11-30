// src/api/games.js
import { apiRequest } from "./http";

export async function getGames() {
  const data = await apiRequest("/games");
  return data.games;
}
