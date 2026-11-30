import { Link } from "react-router-dom";
import dwnplyLogo from "../assets/dwnplyLogo.png";

function Navbar() {
  return (
    <nav className="navbar">
      <Link to="/">
        <img src={dwnplyLogo} alt="imageNotFound" className="navbar-logo" />
      </Link>
      <div className="navbar-links">
        <Link to="/signup">Sign up</Link>
        <Link to="/login">Log in</Link>
      </div>
    </nav>
  );
}

export default Navbar;
