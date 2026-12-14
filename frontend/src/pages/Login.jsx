import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({
    username: "",
    password: "",
    role: location.state?.role ?? "RESIDENT",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const loggedInUser = await login(form.username, form.password, form.role);
      navigate(loggedInUser.role === "ADMIN" ? "/admin" : "/rooms");
    } catch (err) {
      setError(
        err.response?.status === 401
          ? "Invalid username or password"
          : err.response?.status === 403
            ? "Selected role does not match this account"
          : "Server error. Is the backend running?"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card auth">
      <h2>Login</h2>
      {location.state?.message && <p className="success">{location.state.message}</p>}
      <form onSubmit={handleSubmit}>
        <input name="username" placeholder="Username" value={form.username} onChange={handleChange} required />
        <input name="password" type="password" placeholder="Password" value={form.password} onChange={handleChange} required />
        {error && <p className="error">{error}</p>}
                <label htmlFor="login-role">Log in as</label>
        <select id="login-role" name="role" value={form.role} onChange={handleChange}>
          <option value="RESIDENT">Resident</option>
          <option value="ADMIN">Admin</option>
        </select>
        <button type="submit" disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>
      <p>No account? <Link to="/register">Register</Link></p>
    </div>
  );
}

export default Login