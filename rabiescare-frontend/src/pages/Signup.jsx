import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaUser, FaEnvelope, FaLock, FaEye, FaEyeSlash } from "react-icons/fa";
import toast from "react-hot-toast";
import api from "../services/api";

export default function Signup() {
  const navigate = useNavigate();

  const [values, setValues] = useState({ username: "", email: "", password: "" });
  const [showPw, setShowPw] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const onChange = (e) => {
    setValues((v) => ({ ...v, [e.target.name]: e.target.value }));
    setErrors((er) => ({ ...er, [e.target.name]: "" }));
  };

  const validate = () => {
    const er = {};
    if (!values.username.trim()) er.username = "Username is required";
    if (!values.email.trim()) er.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) er.email = "Enter a valid email";
    if (!values.password) er.password = "Password is required";
    else if (values.password.length < 6) er.password = "Minimum 6 characters";
    setErrors(er);
    return Object.keys(er).length === 0;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      toast.error("Please fix the errors and try again.");
      return;
    }
    if (submitting) return;
    setSubmitting(true);

    try {
      await api.post("/signup", {
        username: values.username.trim(),
        email: values.email.trim(),
        password: values.password,
      });
      toast.success("Signup successful! Please login.");
      navigate("/login");
    } catch (err) {
      const msg = err?.response?.data?.error || err?.message || "Signup failed. Try again.";
      toast.error(msg);
      if (/email/i.test(msg)) setErrors((er) => ({ ...er, email: msg }));
      else if (/username/i.test(msg)) setErrors((er) => ({ ...er, username: msg }));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] grid place-items-center px-4">
      {/* same glass card + border as Login */}
      <div className="w-full max-w-xl rounded-3xl border border-white/15 bg-gradient-to-b from-white/[0.06] to-white/[0.03] shadow-2xl backdrop-blur-md relative overflow-hidden">
        {/* same subtle purple/pink glows as Login */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-1 rounded-[1.6rem]
                     bg-[radial-gradient(900px_260px_at_12%_-10%,rgba(99,102,241,0.22),transparent),
                         radial-gradient(700px_220px_at_88%_110%,rgba(236,72,153,0.20),transparent)]"
        />
        <div className="relative p-8 sm:p-10">
          {/* same headline gradient as Login */}
          <h1 className="text-4xl font-extrabold tracking-tight leading-none">
            <span className="bg-gradient-to-r from-pink-300 via-fuchsia-300 to-indigo-300 text-transparent bg-clip-text">
              Create Account
            </span>
          </h1>
          <p className="text-slate-300/90 mt-3">Sign up to continue</p>
          {/* same tiny progress bar */}
          <div className="mt-3 h-1 w-28 rounded-full bg-gradient-to-r from-indigo-400 via-fuchsia-400 to-pink-400" />

          <form onSubmit={submit} className="mt-7 space-y-4">
            {/* Username */}
            <label className="block">
              <div className={`flex items-center gap-3 rounded-2xl px-4 py-3 border ${errors.username ? "border-rose-400/70 bg-rose-500/10" : "border-white/10 bg-slate-900/70"} focus-within:border-white/20 transition`}>
                <div className="h-9 w-9 grid place-items-center rounded-xl bg-white/10 text-slate-200">
                  <FaUser />
                </div>
                <input
                  name="username"
                  type="text"
                  placeholder="Username"
                  value={values.username}
                  onChange={onChange}
                  autoComplete="username"
                  className="w-full bg-transparent outline-none text-slate-100 placeholder:text-slate-500"
                />
              </div>
              {errors.username && <span className="text-xs text-rose-300 mt-1 inline-block">{errors.username}</span>}
            </label>

            {/* Email */}
            <label className="block">
              <div className={`flex items-center gap-3 rounded-2xl px-4 py-3 border ${errors.email ? "border-rose-400/70 bg-rose-500/10" : "border-white/10 bg-slate-900/70"} focus-within:border-white/20 transition`}>
                <div className="h-9 w-9 grid place-items-center rounded-xl bg-white/10 text-slate-200">
                  <FaEnvelope />
                </div>
                <input
                  name="email"
                  type="email"
                  placeholder="Email"
                  value={values.email}
                  onChange={onChange}
                  autoComplete="email"
                  className="w-full bg-transparent outline-none text-slate-100 placeholder:text-slate-500"
                />
              </div>
              {errors.email && <span className="text-xs text-rose-300 mt-1 inline-block">{errors.email}</span>}
            </label>

            {/* Password */}
            <label className="block">
              <div className={`flex items-center gap-3 rounded-2xl px-4 py-3 border ${errors.password ? "border-rose-400/70 bg-rose-500/10" : "border-white/10 bg-slate-900/70"} focus-within:border-white/20 transition`}>
                <div className="h-9 w-9 grid place-items-center rounded-xl bg-white/10 text-slate-200">
                  <FaLock />
                </div>
                <input
                  name="password"
                  type={showPw ? "text" : "password"}
                  placeholder="Password"
                  value={values.password}
                  onChange={onChange}
                  autoComplete="new-password"
                  className="w-full bg-transparent outline-none text-slate-100 placeholder:text-slate-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((s) => !s)}
                  className="text-slate-300/90 hover:text-slate-100 transition"
                  aria-label={showPw ? "Hide password" : "Show password"}
                >
                  {showPw ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
              {errors.password && <span className="text-xs text-rose-300 mt-1 inline-block">{errors.password}</span>}
            </label>

            {/* SAME purple→pink CTA as Login */}
            <button
              disabled={submitting}
              className="w-full mt-2 rounded-2xl py-3 text-white font-semibold shadow-xl
                         bg-gradient-to-r from-indigo-500 to-fuchsia-500
                         hover:opacity-95 transition disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {submitting ? "Creating account..." : "Sign Up"}
            </button>
          </form>

          <p className="text-center text-slate-300 mt-7">
            Already have an account?{" "}
            <Link to="/login" className="text-fuchsia-300 hover:text-fuchsia-200 font-semibold">
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
