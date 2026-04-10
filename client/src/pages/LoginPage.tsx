import { type FormEvent, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginRequest } from "../services/auth.service";
import { useAuth } from "../context/useAuth";

const LoginPage = () => {
  const navigate = useNavigate();
  const { login, isAuthenticated } = useAuth();

  const [email, setEmail] = useState("test@test.com");
  const [password, setPassword] = useState("123456");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/dashboard", { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const data = await loginRequest({ email, password });
      login(data.user, data.token);
      navigate("/dashboard", { replace: true });
    } catch (err: unknown) {
      setError((err as Error).message || "Login failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-8 shadow-xl">
        <h1 className="text-3xl font-bold mb-2">Login</h1>
        <p className="text-slate-400 mb-6">Accedi alla Business Management Platform</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block mb-2 text-sm text-slate-300">Email</label>
            <input
              type="email"
              className="w-full rounded-xl bg-slate-800 border border-slate-700 px-4 py-3 outline-none focus:border-slate-500"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Inserisci email"
            />
          </div>

          <div>
            <label className="block mb-2 text-sm text-slate-300">Password</label>
            <input
              type="password"
              className="w-full rounded-xl bg-slate-800 border border-slate-700 px-4 py-3 outline-none focus:border-slate-500"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Inserisci password"
            />
          </div>

          {error && (
            <div className="rounded-xl border border-red-800 bg-red-950 px-4 py-3 text-sm text-red-300">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-xl bg-white text-slate-950 font-semibold py-3 hover:opacity-90 transition disabled:opacity-50"
          >
            {isLoading ? "Accesso..." : "Accedi"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;