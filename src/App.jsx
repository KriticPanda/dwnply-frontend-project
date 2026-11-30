import { BrowserRouter, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import { AuthProvider } from "./context/auth.context.jsx";
import HomePage from "./pages/HomePage";
import Login from "./pages/auth/Login";
import MyRequestsPage from "./pages/MyRequestsPage";
import RequestsPage from "./pages/RequestsPage";
import Signup from "./pages/auth/Signup";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Navbar />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/login" element={<Login />} />
          <Route path="/requests" element={<RequestsPage />} />
          <Route path="/my-requests" element={<MyRequestsPage />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
