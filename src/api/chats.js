import { apiRequest } from "./http";

export async function startChat(requestId, token) {
  const data = await apiRequest("/chats", {
    method: "POST",
    token,
    body: { requestId },
  });
  return data.chat;
}

export async function getChats(token) {
  const data = await apiRequest("/chats", { token });
  return data.chats;
}

export async function getChat(chatId, token) {
  const data = await apiRequest(`/chats/${encodeURIComponent(chatId)}`, {
    token,
  });
  return data.chat;
}

export async function sendChatMessage(chatId, messageText, token) {
  const data = await apiRequest(
    `/chats/${encodeURIComponent(chatId)}/messages`,
    {
      method: "POST",
      token,
      body: { messageText },
    },
  );
  return data.message;
}
