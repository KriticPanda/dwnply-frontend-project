import { useContext, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getChat, sendChatMessage } from "../api/chats";
import { AuthContext } from "../context/auth.context";

function getErrorMessage(error) {
  return error instanceof Error ? error.message : "Could not load this chat.";
}

function getId(value) {
  return typeof value === "object" && value !== null
    ? value._id || value.id
    : value;
}

function ChatPage() {
  const { chatId } = useParams();
  const { user, token, isLoggedIn, isCheckingAuth } = useContext(AuthContext);
  const [chat, setChat] = useState(null);
  const [messageText, setMessageText] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [sendError, setSendError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    if (isCheckingAuth || !isLoggedIn || !token) {
      return;
    }

    let isMounted = true;
    let timeoutId;

    async function loadChat() {
      try {
        const chatData = await getChat(chatId, token);
        if (isMounted) {
          setChat(chatData);
          setErrorMessage("");
        }
      } catch (error) {
        if (isMounted) {
          setErrorMessage(getErrorMessage(error));
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
          timeoutId = window.setTimeout(loadChat, 5000);
        }
      }
    }

    loadChat();

    return () => {
      isMounted = false;
      window.clearTimeout(timeoutId);
    };
  }, [chatId, isCheckingAuth, isLoggedIn, token]);

  async function handleSendMessage(event) {
    event.preventDefault();
    const text = messageText.trim();

    if (!text) {
      return;
    }

    setSendError("");
    setIsSending(true);

    try {
      const message = await sendChatMessage(chatId, text, token);
      setChat((currentChat) => {
        if (!currentChat) {
          return currentChat;
        }

        const alreadyAdded = currentChat.messages.some(
          (existingMessage) =>
            String(existingMessage._id) === String(message._id),
        );

        return alreadyAdded
          ? currentChat
          : { ...currentChat, messages: [...currentChat.messages, message] };
      });
      setMessageText("");
    } catch (error) {
      setSendError(getErrorMessage(error));
    } finally {
      setIsSending(false);
    }
  }

  if (isCheckingAuth) {
    return (
      <main className="requests-page">
        <p>Checking your login...</p>
      </main>
    );
  }

  if (!isLoggedIn) {
    return (
      <main className="requests-page">
        <h1>Chat</h1>
        <p>
          <Link to="/login">Log in</Link> to open this chat.
        </p>
      </main>
    );
  }

  const otherParticipant = chat?.participants.find(
    (participant) => String(getId(participant)) !== String(user.id),
  );

  return (
    <main className="requests-page">
      <p>
        <Link to="/chats">Back to your chats</Link>
      </p>
      <h1>Chat with {otherParticipant?.username || "player"}</h1>
      <p>{chat?.requestId?.gameTitle || "Request conversation"}</p>
      {isLoading && <p>Loading messages...</p>}
      {errorMessage && <p role="alert">{errorMessage}</p>}
      {chat && (
        <>
          <div className="chat-messages" aria-live="polite">
            {chat.messages.length === 0 && <p>No messages yet. Say hello!</p>}
            {chat.messages.map((message) => {
              const isOwnMessage =
                String(getId(message.senderId)) === String(user.id);

              return (
                <article
                  className={`chat-message ${
                    isOwnMessage ? "chat-message-own" : "chat-message-other"
                  }`}
                  key={message._id}
                >
                  <p>{message.messageText}</p>
                  <small>{new Date(message.timestamp).toLocaleString()}</small>
                </article>
              );
            })}
          </div>
          <form className="chat-form" onSubmit={handleSendMessage}>
            <label className="visually-hidden" htmlFor="chat-message">
              Message
            </label>
            <textarea
              id="chat-message"
              value={messageText}
              onChange={(event) => setMessageText(event.target.value)}
              maxLength={2000}
              placeholder="Write a message..."
              required
            />
            <button type="submit" disabled={isSending || !messageText.trim()}>
              {isSending ? "Sending..." : "Send"}
            </button>
          </form>
          {sendError && <p role="alert">{sendError}</p>}
          <p className="chat-refresh-note">
            New messages refresh automatically every 5 seconds.
          </p>
        </>
      )}
    </main>
  );
}

export default ChatPage;
