import { Link, useNavigate } from "react-router-dom";
import { FaUser, FaLock } from "react-icons/fa";
import toast from "react-hot-toast";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useEffect } from "react";

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  useEffect(() => {
    // Prevent white background on autofill (Chrome/WebKit)
    const style = document.createElement("style");
    style.innerHTML = `
      input:-webkit-autofill,
      input:-webkit-autofill:hover, 
      input:-webkit-autofill:focus, 
      input:-webkit-autofill:active {
        -webkit-box-shadow: 0 0 0px 1000px rgba(15, 23, 42, 0.85) inset !important;
        -webkit-text-fill-color: #f1f5f9 !important;
        caret-color: #f1f5f9 !important;
        transition: background-color 9999s ease-in-out 0s;
      }
    `;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    const username = e.target.username.value.trim();
    const password = e.target.password.value;

    if (!username || !password) return toast.error("Enter username and password.");

    try {
      const { data } = await api.post("/login", { username, password });
      login({ user: data.user, token: data.token });
      toast.success(`Welcome, ${data.user.username}!`);
      navigate("/");
    } catch (err) {
      const msg = err?.response?.data?.error || "Invalid credentials.";
      toast.error(msg);
    }
  };

  return (
    <div className="relative">
      {/* ambient background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,rgba(79,70,229,0.15),transparent_45%),radial-gradient(ellipse_at_bottom,rgba(236,72,153,0.12),transparent_45%)]"
      />

      {/* center card */}
      <div className="min-h-[calc(100vh-8rem)] grid place-items-center px-4">
        <div
          className="
            w-full max-w-xl
            rounded-[28px]
            border border-white/10
            bg-[radial-gradient(1200px_600px_at_-20%_-20%,rgba(139,92,246,0.12),transparent_60%),radial-gradient(900px_500px_at_120%_120%,rgba(236,72,153,0.10),transparent_60%)]
            bg-slate-900/55
            backdrop-blur-xl
            shadow-[0_10px_40px_rgba(0,0,0,0.35)]
            px-8 sm:px-10 py-8 sm:py-10
          "
        >
          <h1 className="text-3xl sm:text-[34px] font-extrabold tracking-tight bg-gradient-to-r from-pink-300 via-fuchsia-200 to-indigo-200 bg-clip-text text-transparent">
            Welcome Back!
          </h1>
          <p className="mt-2 text-slate-300/90">Log in to continue your assessment.</p>

          <div className="mt-3 h-[6px] w-40 rounded-full bg-gradient-to-r from-indigo-400/70 via-fuchsia-400/70 to-pink-400/70" />

          <form onSubmit={submit} className="mt-7 space-y-4">
            {/* username */}
            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-slate-900/70 px-3 py-2 focus-within:border-white/20 transition">
              <span className="grid place-items-center h-9 w-9 rounded-lg bg-white/10 text-slate-200">
                <FaUser className="opacity-90" />
              </span>
              <input
                name="username"
                type="text"
                placeholder="Username"
                autoComplete="username"
                className="w-full bg-transparent focus:outline-none text-slate-100 placeholder:text-slate-500 autofill:bg-transparent"
              />
            </div>

            {/* password */}
            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-slate-900/70 px-3 py-2 focus-within:border-white/20 transition">
              <span className="grid place-items-center h-9 w-9 rounded-lg bg-white/10 text-slate-200">
                <FaLock className="opacity-90" />
              </span>
              <input
                name="password"
                type="password"
                placeholder="Password"
                autoComplete="current-password"
                className="w-full bg-transparent focus:outline-none text-slate-100 placeholder:text-slate-500 autofill:bg-transparent"
              />
            </div>

            <div className="text-right -mt-1">
              <Link to="/forgot-password" className="text-sm text-slate-300 hover:text-white">
                Forgot Password?
              </Link>
            </div>

            {/* gradient button */}
            <button
              className="
                w-full py-3.5 rounded-xl font-semibold text-white
                bg-[linear-gradient(90deg,#8b5cf6,35%,#d946ef,70%,#ec4899)]
                shadow-[0_8px_30px_rgba(139,92,246,0.35)]
                hover:shadow-[0_10px_38px_rgba(139,92,246,0.45)]
                transition
              "
            >
              Login
            </button>

            <p className="text-center text-slate-300 mt-6">
              Don’t have an account?{" "}
              <Link to="/signup" className="font-semibold text-fuchsia-300 hover:text-fuchsia-200">
                Sign Up
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
