import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getMyRequests } from "../api/requests";
import { AuthContext } from "../context/auth.context";

function MyRequestsPage() {
  const { token, isLoggedIn, isCheckingAuth } = useContext(AuthContext);
  const [requests, setRequests] = useState([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);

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
      {isLoading && <p>Loading your requests...</p>}
      {errorMessage && <p role="alert">{errorMessage}</p>}
      {!isLoading && !errorMessage && requests.length === 0 && (
        <p>You have not created any requests yet.</p>
      )}
      <div className="request-list">
        {requests.map((request) => (
          <article className="request-card" key={request._id}>
            <div className="request-card-content">
              <h2>{request.gameTitle}</h2>
              <p>{request.description}</p>
              <p>Status: {request.status}</p>
              <p>
                Available from{" "}
                {new Date(request.availability.start).toLocaleString()} until{" "}
                {new Date(request.availability.end).toLocaleString()}
              </p>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}

export default MyRequestsPage;
