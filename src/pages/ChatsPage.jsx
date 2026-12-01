import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getChats } from "../api/chats";
import { AuthContext } from "../context/auth.context";

function getErrorMessage(error) {
  return error instanceof Error ? error.message : "Could not load your chats.";
}

function getOtherParticipant(chat, userId) {
  return chat.participants.find(
    (participant) =>
      String(participant._id || participant.id) !== String(userId),
  );
}

function ChatsPage() {
  const { user, token, isLoggedIn, isCheckingAuth } = useContext(AuthContext);
  const [chats, setChats] = useState([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (isCheckingAuth || !isLoggedIn || !token) {
      return;
    }

    let isMounted = true;

    async function loadChats() {
      try {
        setChats(await getChats(token));
      } catch (error) {
        if (isMounted) {
          setErrorMessage(getErrorMessage(error));
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadChats();

    return () => {
      isMounted = false;
    };
  }, [isCheckingAuth, isLoggedIn, token]);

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
        <h1>Your chats</h1>
        <p>
          <Link to="/login">Log in</Link> to view your chats.
        </p>
      </main>
    );
  }

  return (
    <main className="requests-page">
      <h1>Your chats</h1>
      {isLoading && <p>Loading chats...</p>}
      {errorMessage && <p role="alert">{errorMessage}</p>}
      {!isLoading && !errorMessage && chats.length === 0 && (
        <p>
          You do not have any chats yet. <Link to="/">Browse open requests</Link>
        </p>
      )}
      <div className="chat-list">
        {chats.map((chat) => {
          const otherParticipant = getOtherParticipant(chat, user.id);

          return (
            <Link
              className="chat-link"
              key={chat._id}
              to={`/chats/${chat._id}`}
            >
              <h2>{otherParticipant?.username || "Player"}</h2>
              <p>{chat.requestId?.gameTitle || "Request unavailable"}</p>
              <p>
                Updated {new Date(chat.updatedAt).toLocaleString()}
              </p>
            </Link>
          );
        })}
      </div>
    </main>
  );
}

export default ChatsPage;
