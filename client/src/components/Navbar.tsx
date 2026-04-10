import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";

const Navbar = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-6 py-4">
      <div>
        <h1 className="text-lg font-bold text-white">Business Management Platform</h1>
        <p className="text-sm text-slate-400">
          {user ? `${user.firstName} ${user.lastName} • ${user.role}` : ""}
        </p>
      </div>

      <button
        onClick={handleLogout}
        className="rounded-xl bg-white px-4 py-2 text-sm font-semibold text-slate-950 transition hover:opacity-90"
      >
        Logout
      </button>
    </header>
  );
};

export default Navbar;