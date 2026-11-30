import { useContext } from "react";
import { AuthContext } from "../context/auth.context";

function HomePage() {
  const { user, isLoggedIn } = useContext(AuthContext);

  return (
    <main>
      <h1>
        {isLoggedIn ? `Hello, ${user.username}!` : "Welcome to Dwnplay"}
      </h1>
      <p>Find players for the games you love.</p>
    </main>
  );
}

export default HomePage;