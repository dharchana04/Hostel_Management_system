import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <a
        className="brand"
        href="/rooms"
        onClick={(event) => {
          event.preventDefault();
          navigate("/rooms");
        }}
      >
        <span className="brand-mark">H</span>
        <span>Hostel Management</span>
      </a>
      <div className="navbar-actions">
        {isAdmin && <Link className="admin-nav-link" to="/admin">Admin panel</Link>}
        <span className="badge">{user.username} · {user.role}</span>
        <button className="logout-button" onClick={handleLogout}>Logout</button>
      </div>
    </nav>
  );
}

export default Navbar