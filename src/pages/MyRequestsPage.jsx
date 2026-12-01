import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { createRequest, getMyRequests } from "../api/requests";
import { getGames } from "../api/games";
import { AuthContext } from "../context/auth.context";

function getErrorMessage(error) {
  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

function MyRequestsPage() {
  const { token, isLoggedIn, isCheckingAuth } = useContext(AuthContext);
  const [requests, setRequests] = useState([]);
  const [games, setGames] = useState([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [gamesError, setGamesError] = useState("");
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [gameId, setGameId] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [description, setDescription] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingGames, setIsLoadingGames] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isCheckingAuth || !isLoggedIn || !token) {
      return;
    }

    let isMounted = true;

    async function loadRequests() {
      try {
        const myRequests = await getMyRequests(token);
        if (isMounted) {
          setRequests(myRequests);
        }
      } catch (error) {
        if (isMounted) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Could not load your requests.",
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadRequests();

    return () => {
      isMounted = false;
    };
  }, [isCheckingAuth, isLoggedIn, token]);

  useEffect(() => {
    if (isCheckingAuth || !isLoggedIn) {
      return;
    }

    let isMounted = true;

    async function loadGames() {
      try {
        setGames(await getGames());
      } catch (error) {
        if (isMounted) {
          setGamesError(getErrorMessage(error));
        }
      } finally {
        if (isMounted) {
          setIsLoadingGames(false);
        }
      }
    }

    loadGames();

    return () => {
      isMounted = false;
    };
  }, [isCheckingAuth, isLoggedIn]);

  async function handleCreateRequest(event) {
    event.preventDefault();
    setFormError("");
    setSuccessMessage("");

    const startDate = new Date(start);
    const endDate = new Date(end);

    if (
      Number.isNaN(startDate.getTime()) ||
      Number.isNaN(endDate.getTime()) ||
      endDate <= startDate
    ) {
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
        <h1>My requests</h1>
        <p>
          <Link to="/login">Log in</Link> to see your requests.
        </p>
      </main>
    );
  }

  return (
    <main className="requests-page">
      <h1>My requests</h1>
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

      <section>
        <h2>Your posted requests</h2>
        {isLoading && <p>Loading your requests...</p>}
        {errorMessage && <p role="alert">{errorMessage}</p>}
        {!isLoading && !errorMessage && requests.length === 0 && (
          <p>You have not created any requests yet.</p>
        )}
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
                  <h2>{request.gameTitle || game?.gameTitle}</h2>
                  <p>{request.description}</p>
                  <p>Status: {request.status}</p>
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

export default MyRequestsPage;
