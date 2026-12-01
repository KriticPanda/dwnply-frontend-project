import { useContext, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getGames } from "../api/games";
import { getOpenRequests } from "../api/requests";
import { startChat } from "../api/chats";
import { AuthContext } from "../context/auth.context";

function getErrorMessage(error) {
  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

function OpenRequestsList({ searchTerm = "" }) {
  const navigate = useNavigate();
  const { user, token, isLoggedIn, isCheckingAuth } = useContext(AuthContext);
  const [requests, setRequests] = useState([]);
  const [games, setGames] = useState([]);
  const [requestsError, setRequestsError] = useState("");
  const [gamesError, setGamesError] = useState("");
  const [chatError, setChatError] = useState("");
  const [startingChatRequestId, setStartingChatRequestId] = useState("");
  const [isLoadingRequests, setIsLoadingRequests] = useState(true);

  async function handleStartChat(requestId) {
    setChatError("");
    setStartingChatRequestId(requestId);

    try {
      const chat = await startChat(requestId, token);
      navigate(`/chats/${chat._id}`);
    } catch (error) {
      setChatError(getErrorMessage(error));
    } finally {
      setStartingChatRequestId("");
    }
  }

  useEffect(() => {
    async function loadRequests() {
      try {
        setRequests(await getOpenRequests());
      } catch (error) {
        setRequestsError(getErrorMessage(error));
      } finally {
        setIsLoadingRequests(false);
      }
    }

    async function loadGames() {
      try {
        setGames(await getGames());
      } catch (error) {
        setGamesError(getErrorMessage(error));
      }
    }

    loadRequests();
    loadGames();
  }, []);

  const normalizedSearch = searchTerm.toLocaleLowerCase();
  const matchingRequests = requests.filter((request) => {
    const gameTitle =
      request.gameTitle ||
      games.find((game) => game.gameId === request.gameId)?.gameTitle ||
      "";
    return gameTitle.toLocaleLowerCase().includes(normalizedSearch);
  });

  return (
    <section>
      <h2>
        {searchTerm
          ? `Open requests matching "${searchTerm}"`
          : "Open requests"}
      </h2>
      {gamesError && <p role="alert">{gamesError}</p>}
      {chatError && <p role="alert">{chatError}</p>}
      {isLoadingRequests && <p>Loading requests...</p>}
      {requestsError && <p role="alert">{requestsError}</p>}
      {!isLoadingRequests && !requestsError && matchingRequests.length === 0 && (
        <p>
          {searchTerm
            ? `No open requests found for "${searchTerm}".`
            : "No open requests yet."}
        </p>
      )}
      <div className="request-list">
        {matchingRequests.map((request) => {
          const game = games.find((game) => game.gameId === request.gameId);

          return (
            <article className="request-card" key={request._id}>
              {game?.image && (
                <img
                  className="request-game-image"
                  src={game.image}
                  alt={game.gameTitle}
                />
              )}
              <div className="request-card-content">
                <h3>{request.gameTitle || game?.gameTitle}</h3>
                <p>{request.description}</p>
                <p>Posted by {request.userId?.username || "You"}</p>
                <p>
                  Available from{" "}
                  {new Date(request.availability.start).toLocaleString()} until{" "}
                  {new Date(request.availability.end).toLocaleString()}
                </p>
                <div className="request-actions">
                  {isCheckingAuth ? (
                    <span>Checking login...</span>
                  ) : !isLoggedIn ? (
                    <Link to="/login">Log in to chat</Link>
                  ) : String(request.userId?._id || request.userId?.id) !==
                    String(user.id) ? (
                    <button
                      type="button"
                      disabled={startingChatRequestId === request._id}
                      onClick={() => handleStartChat(request._id)}
                    >
                      {startingChatRequestId === request._id
                        ? "Opening chat..."
                        : "Chat"}
                    </button>
                  ) : null}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default OpenRequestsList;
