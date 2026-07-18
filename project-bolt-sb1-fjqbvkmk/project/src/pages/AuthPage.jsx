import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { navigate } from "../lib/router";
import { Loader2, Mail, Lock } from "lucide-react";

export function AuthPage({ mode }) {
  const { signIn, signUp } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const isLogin = mode === "login";

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = isLogin ? await signIn(email, password) : await signUp(email, password);
    setLoading(false);
    if (res.error) {
      setError(res.error);
    } else {
      navigate("/");
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-10 bg-gray-50">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-3xl shadow-lg border border-gray-100 p-8">
          <div className="flex items-center gap-2 justify-center mb-6">
            <div className="w-10 h-10 rounded-lg bg-rose-600 flex items-center justify-center text-white font-bold text-xl">S</div>
            <span className="text-2xl font-bold text-gray-900">StayEase<span className="text-rose-600">.</span></span>
          </div>

          <h1 className="text-2xl font-bold text-gray-900 text-center">{isLogin ? "Welcome back" : "Create your account"}</h1>
          <p className="text-sm text-gray-500 text-center mt-1">{isLogin ? "Sign in to manage your bookings" : "Sign up to start booking your stays"}</p>

          <form onSubmit={submit} className="mt-6 space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1.5">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="w-full pl-10 pr-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-rose-400 focus:ring-1 focus:ring-rose-400" />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1.5">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters" className="w-full pl-10 pr-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-rose-400 focus:ring-1 focus:ring-rose-400" />
              </div>
            </div>

            {error && <p className="text-sm text-rose-600 bg-rose-50 px-3 py-2 rounded-lg">{error}</p>}

            <button type="submit" disabled={loading} className="w-full px-4 py-3 bg-rose-600 text-white font-semibold rounded-xl hover:bg-rose-700 transition-colors disabled:opacity-60 flex items-center justify-center gap-2">
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {isLogin ? "Sign in" : "Create account"}
            </button>
          </form>

          <p className="text-sm text-gray-500 text-center mt-5">
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <button onClick={() => navigate(isLogin ? "/signup" : "/login")} className="text-rose-600 font-semibold hover:underline">{isLogin ? "Sign up" : "Sign in"}</button>
          </p>
        </div>
      </div>
    </div>
  );
}
