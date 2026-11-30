import { useContext, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import dwnplyLogo from "../assets/dwnplyLogo.png";
import { getGames } from "../api/games";
import { AuthContext } from "../context/auth.context";

function Navbar() {
  const navigate = useNavigate();
  const {
    isLoggedIn,
    isCheckingAuth,
    authError,
    logOut,
  } = useContext(AuthContext);
  const [games, setGames] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  function handleLogOut() {
    logOut();
    navigate("/");
  }

  useEffect(() => {
    async function loadGames() {
      try {
        const gameList = await getGames();
        setGames(gameList);
      } catch (error) {
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Could not load games.",
        );
      } finally {
        setIsLoading(false);
      }
    }

    loadGames();
  }, []);

  return (
    <nav className="navbar">
      <Link to="/">
        <img src={dwnplyLogo} alt="Dwnplay" className="navbar-logo" />
      </Link>
      <div className="navbar-search">
        <input
          type="search"
          className="navbar-search-input"
          aria-label="Search games"
          list="available-games"
          placeholder={isLoading ? "Loading games..." : "Search games"}
          value={searchText}
          onChange={(event) => setSearchText(event.target.value)}
        />
        <datalist id="available-games">
          {games.map((game) => (
            <option key={game.gameId} value={game.gameTitle} />
          ))}
        </datalist>
        {errorMessage && (
          <p className="navbar-search-error" role="alert">
            {errorMessage}
          </p>
        )}
      </div>
      <div className="navbar-links">
        <button type="button" onClick={() => navigate("/requests")}>
          All requests
        </button>
        {isCheckingAuth ? (
          <span>Checking login...</span>
        ) : isLoggedIn ? (
          <>
            <Link to="/my-requests">My requests</Link>
            <button type="button" onClick={handleLogOut}>
              Log out
            </button>
          </>
        ) : (
          <>
            <Link to="/signup">Sign up</Link>
            <Link to="/login">Log in</Link>
          </>
        )}
      </div>
      {authError && (
        <p className="navbar-auth-error" role="alert">
          {authError}
        </p>
      )}
    </nav>
  );
}

export default Navbar;
