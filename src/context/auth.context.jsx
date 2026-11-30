import { useEffect, useState } from "react";
import { verifyAuth } from "../api/auth";
import { AuthContext } from "./auth.context";

function getStoredUser() {
  const savedUser = localStorage.getItem("authUser");

  if (!savedUser) {
    return null;
  }

  try {
    const user = JSON.parse(savedUser);
    if (!user || typeof user.username !== "string") {
      localStorage.removeItem("authUser");
      return null;
    }
    return user;
  } catch {
    localStorage.removeItem("authUser");
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("authToken"));
  const [user, setUser] = useState(getStoredUser);
  const [isCheckingAuth, setIsCheckingAuth] = useState(() =>
    Boolean(localStorage.getItem("authToken") && !getStoredUser()),
  );
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    if (!token || user) {
      return;
    }

    let isMounted = true;

    async function restoreUser() {
      try {
        const response = await verifyAuth(token);
        if (isMounted) {
          setUser(response.user);
          localStorage.setItem("authUser", JSON.stringify(response.user));
        }
      } catch (error) {
        if (isMounted && error instanceof Error && error.status === 401) {
          localStorage.removeItem("authToken");
          localStorage.removeItem("authUser");
          setToken(null);
          setAuthError("Your login has expired. Please log in again.");
        } else if (isMounted) {
          setAuthError(
            error instanceof Error
              ? error.message
              : "Could not check your login.",
          );
        }
      } finally {
        if (isMounted) {
          setIsCheckingAuth(false);
        }
      }
    }

    restoreUser();

    return () => {
      isMounted = false;
    };
  }, [token, user]);

  function logIn(userData, authToken) {
    localStorage.setItem("authToken", authToken);
    localStorage.setItem("authUser", JSON.stringify(userData));
    setToken(authToken);
    setUser(userData);
    setAuthError("");
    setIsCheckingAuth(false);
  }

  function logOut() {
    localStorage.removeItem("authToken");
    localStorage.removeItem("authUser");
    setToken(null);
    setUser(null);
    setAuthError("");
    setIsCheckingAuth(false);
  }

  const isLoggedIn = Boolean(token && user);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoggedIn,
        isCheckingAuth,
        authError,
        logIn,
        logOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
