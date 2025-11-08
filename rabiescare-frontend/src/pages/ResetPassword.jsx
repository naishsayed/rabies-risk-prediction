// src/pages/ResetPassword.jsx
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { FaLock } from "react-icons/fa";
import toast from "react-hot-toast";
import api from "../services/api";

export default function ResetPassword() {
  const navigate = useNavigate();
  const [sp] = useSearchParams();
  const token = sp.get("token") || "";

  const [values, setValues] = useState({
    password: "",
    confirm: "",
  });
  const [loading, setLoading] = useState(false);

  const onChange = (e) => {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!token) {
      toast.error("Reset token missing or invalid.");
      return;
    }
    if (!values.password || !values.confirm) {
      toast.error("Please enter and confirm your new password.");
      return;
    }
    if (values.password.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }
    if (values.password !== values.confirm) {
      toast.error("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      await api.post("/reset-password", {
        token,
        new_password: values.password,
      });
      toast.success("Password updated. Please login.");
      navigate("/login", { replace: true });
    } catch (err) {
      const msg =
        err?.response?.data?.error ||
        err?.message ||
        "Failed to reset password.";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] grid place-items-center px-4">
      {/* card */}
      <div className="w-full max-w-xl rounded-3xl border border-white/15 bg-gradient-to-b from-white/[0.06] to-white/[0.03] shadow-2xl backdrop-blur-md relative overflow-hidden">
        {/* glow same as login */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-1 rounded-[1.6rem]
                     bg-[radial-gradient(900px_260px_at_12%_-10%,rgba(139,92,246,0.22),transparent),
                         radial-gradient(700px_220px_at_88%_110%,rgba(236,72,153,0.20),transparent)]"
        />

        <div className="relative p-8 sm:p-10">
          {/* header */}
          <h1 className="text-4xl font-extrabold tracking-tight leading-none">
            <span className="bg-gradient-to-r from-pink-300 via-fuchsia-300 to-indigo-300 text-transparent bg-clip-text">
              Set a New Password
            </span>
          </h1>
          <p className="text-slate-300/90 mt-3">
            Enter and confirm your new password.
          </p>
          <div className="mt-3 h-1 w-28 rounded-full bg-gradient-to-r from-indigo-400 via-fuchsia-400 to-pink-400" />

          {/* form */}
          <form onSubmit={submit} className="mt-8 space-y-4">
            {/* New password */}
            <label className="block">
              <span className="sr-only">New password</span>
              <div className="flex items-center gap-3 rounded-2xl px-4 py-3 border border-white/10 bg-slate-900/70 focus-within:border-white/20 transition">
                <div className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-white/5">
                  <FaLock className="text-slate-300" />
                </div>
                <input
                  name="password"
                  type="password"
                  placeholder="New password"
                  value={values.password}
                  onChange={onChange}
                  className="w-full bg-transparent outline-none text-slate-100 placeholder:text-slate-500"
                  autoComplete="new-password"
                />
              </div>
            </label>

            {/* Confirm password */}
            <label className="block">
              <span className="sr-only">Confirm password</span>
              <div className="flex items-center gap-3 rounded-2xl px-4 py-3 border border-white/10 bg-slate-900/70 focus-within:border-white/20 transition">
                <div className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-white/5">
                  <FaLock className="text-slate-300" />
                </div>
                <input
                  name="confirm"
                  type="password"
                  placeholder="Confirm new password"
                  value={values.confirm}
                  onChange={onChange}
                  className="w-full bg-transparent outline-none text-slate-100 placeholder:text-slate-500"
                  autoComplete="new-password"
                />
              </div>
            </label>

            {/* submit */}
            <button
              disabled={loading}
              className="w-full mt-2 rounded-2xl py-3 text-white font-semibold shadow-xl
                         bg-gradient-to-r from-fuchsia-500 to-indigo-500 hover:opacity-95 transition
                         disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? "Updating…" : "Update Password"}
            </button>
          </form>

          {/* footer */}
          <div className="text-center text-slate-400 text-sm mt-6">
            Changed your mind?{" "}
            <Link to="/login" className="text-pink-400 hover:text-pink-300 font-medium">
              Back to Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
