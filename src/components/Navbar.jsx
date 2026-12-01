import { useContext, useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import dwnplyLogo from "../assets/dwnplyLogo.png";
import { getGames } from "../api/games";
import { AuthContext } from "../context/auth.context";

function NavbarSearch({ games, isLoading, errorMessage, searchParam }) {
  const navigate = useNavigate();
  const [searchText, setSearchText] = useState(searchParam);

  function handleSearch(event) {
    event.preventDefault();
    const query = searchText.trim();
    setSearchText(query);
    navigate(
      query ? `/?search=${encodeURIComponent(query)}` : "/",
    );
  }

  return (
    <form className="navbar-search" onSubmit={handleSearch}>
      <input
        type="search"
        className="navbar-search-input"
        aria-label="Search requests by game"
        list="available-games"
        placeholder={isLoading ? "Loading games..." : "Find requests by game"}
        value={searchText}
        onChange={(event) => setSearchText(event.target.value)}
      />
      <datalist id="available-games">
        {games.map((game) => (
          <option key={game.gameId} value={game.gameTitle} />
        ))}
      </datalist>
      <button type="submit">Search</button>
      {errorMessage && (
        <p className="navbar-search-error" role="alert">
          {errorMessage}
        </p>
      )}
    </form>
  );
}

function Navbar() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const searchParam = searchParams.get("search") || "";
  const {
    user,
    isLoggedIn,
    isCheckingAuth,
    authError,
    logOut,
  } = useContext(AuthContext);
  const [games, setGames] = useState([]);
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
      {isLoggedIn && (
        <span className="navbar-greeting">Hello, {user.username}!</span>
      )}
      <NavbarSearch
        key={searchParam}
        searchParam={searchParam}
        games={games}
        isLoading={isLoading}
        errorMessage={errorMessage}
      />
      <div className="navbar-links">
        {isCheckingAuth ? (
          <span>Checking login...</span>
        ) : isLoggedIn ? (
          <>
            <Link to="/chats">Chats</Link>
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
