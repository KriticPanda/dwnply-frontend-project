import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { createRequest, getOpenRequests } from "../api/requests";
import { getGames } from "../api/games";
import { AuthContext } from "../context/auth.context";

function getErrorMessage(error) {
  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

function RequestsPage() {
  const { token, isLoggedIn, isCheckingAuth } = useContext(AuthContext);
  const [requests, setRequests] = useState([]);
  const [games, setGames] = useState([]);
  const [gameId, setGameId] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [description, setDescription] = useState("");
  const [requestsError, setRequestsError] = useState("");
  const [gamesError, setGamesError] = useState("");
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isLoadingRequests, setIsLoadingRequests] = useState(true);
  const [isLoadingGames, setIsLoadingGames] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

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
      } finally {
        setIsLoadingGames(false);
      }
    }

    loadRequests();
    loadGames();
  }, []);

  const handleCreateRequest = async (event) => {
    event.preventDefault();
    setFormError("");
    setSuccessMessage("");

    const startDate = new Date(start);
    const endDate = new Date(end);

    if (endDate <= startDate) {
      setFormError("The end time must be after the start time.");
      return;
    }

    setIsSubmitting(true);

    try {
      const request = await createRequest(
        {
          gameId: Number(gameId),
          availability: {
            start: startDate.toISOString(),
            end: endDate.toISOString(),
          },
          description,
        },
        token,
      );

      setRequests((currentRequests) => [request, ...currentRequests]);
      setGameId("");
      setStart("");
      setEnd("");
      setDescription("");
      setSuccessMessage("Your request has been posted.");
    } catch (error) {
      setFormError(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="requests-page">
      <h1>Player requests</h1>

      {isCheckingAuth && <p>Checking your login...</p>}

      {!isCheckingAuth && !isLoggedIn && (
        <p>
          <Link to="/login">Log in</Link> to create a request. You can browse
          open requests without an account.
        </p>
      )}

      {isLoggedIn && (
        <section>
          <h2>Create a request</h2>
          {gamesError && <p role="alert">{gamesError}</p>}
          <form className="request-form" onSubmit={handleCreateRequest}>
            <label htmlFor="request-game">Game</label>
            <select
              id="request-game"
              value={gameId}
              onChange={(event) => setGameId(event.target.value)}
              required
              disabled={isLoadingGames || games.length === 0}
            >
              <option value="">
                {isLoadingGames ? "Loading games..." : "Choose a game"}
              </option>
              {games.map((game) => (
                <option key={game.gameId} value={game.gameId}>
                  {game.gameTitle}
                </option>
              ))}
            </select>

            <label htmlFor="request-start">Available from</label>
            <input
              id="request-start"
              type="datetime-local"
              value={start}
              onChange={(event) => setStart(event.target.value)}
              required
            />

            <label htmlFor="request-end">Available until</label>
            <input
              id="request-end"
              type="datetime-local"
              value={end}
              min={start || undefined}
              onChange={(event) => setEnd(event.target.value)}
              required
            />

            <label htmlFor="request-description">Description</label>
            <textarea
              id="request-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              maxLength={1000}
              required
            />

            <button type="submit" disabled={isSubmitting || isLoadingGames}>
              {isSubmitting ? "Posting..." : "Post request"}
            </button>
            {formError && <p role="alert">{formError}</p>}
            {successMessage && <p role="status">{successMessage}</p>}
          </form>
        </section>
      )}

      <section>
        <h2>Open requests</h2>
        {isLoadingRequests && <p>Loading requests...</p>}
        {requestsError && <p role="alert">{requestsError}</p>}
        {!isLoadingRequests &&
          !requestsError &&
          requests.length === 0 && <p>No open requests yet.</p>}
        <div className="request-list">
          {requests.map((request) => {
            const game = games.find(
              (game) => game.gameId === request.gameId,
            );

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
                  <h3>{request.gameTitle}</h3>
                  <p>{request.description}</p>
                  <p>Posted by {request.userId?.username || "You"}</p>
                  <p>
                    Available from{" "}
                    {new Date(request.availability.start).toLocaleString()}{" "}
                    until{" "}
                    {new Date(request.availability.end).toLocaleString()}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
}

export default RequestsPage;
