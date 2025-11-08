import { Link, NavLink, useNavigate } from "react-router-dom";
import { FaShieldAlt, FaChevronDown, FaUserCircle, FaSignOutAlt } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";
import { useState, useRef, useEffect } from "react";

/** Modern pill-style nav link with soft glow + active state */
const NavItem = ({ to, children }) => (
  <NavLink
    to={to}
    className={({ isActive }) =>
      [
        "group relative inline-flex items-center h-10 px-4 rounded-2xl text-sm font-semibold transition",
        "border border-white/10 bg-white/5 hover:bg-white/10",
        "hover:shadow-[0_0_22px_rgba(99,102,241,0.25)]",
        "before:absolute before:inset-0 before:rounded-2xl",
        "before:bg-[linear-gradient(135deg,rgba(99,102,241,0.22),rgba(236,72,153,0.22))]",
        "before:opacity-0 hover:before:opacity-100 before:transition",
        isActive
          ? "text-white bg-white/10 border-white/20 shadow-[0_0_0_1px_rgba(255,255,255,0.06)_inset,0_0_25px_rgba(99,102,241,0.35)]"
          : "text-slate-200"
      ].join(" ")
    }
  >
    <span className="relative">
      {children}
      {/* tiny underline on hover */}
      <span className="pointer-events-none absolute left-0 right-0 -bottom-1 mx-auto h-[2px] w-0 rounded bg-gradient-to-r from-indigo-400 to-fuchsia-400 transition-all group-hover:w-full" />
    </span>
  </NavLink>
);

export default function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  const doLogout = () => {
    logout();
    toast.success("Logged out.");
    navigate("/login");
  };

  // close dropdown on outside click
  useEffect(() => {
    const onClick = (e) => {
      if (!menuRef.current) return;
      if (!menuRef.current.contains(e.target)) setOpen(false);
    };
    window.addEventListener("click", onClick);
    return () => window.removeEventListener("click", onClick);
  }, []);

  return (
    <header className="sticky top-0 z-40 backdrop-blur bg-slate-950/60 border-b border-white/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* logo */}
        <Link to="/" className="flex items-center gap-2 group">
          <div className="h-9 w-9 grid place-items-center rounded-xl bg-gradient-to-tr from-indigo-500 to-fuchsia-500 shadow-[0_8px_24px_-8px_rgba(99,102,241,0.6)] group-hover:shadow-[0_12px_32px_-8px_rgba(236,72,153,0.6)] transition">
            <FaShieldAlt className="text-white" />
          </div>
          <span className="font-bold text-lg tracking-wide">
            Rabies<span className="text-fuchsia-400">Care</span>
          </span>
        </Link>

        {/* nav */}
        <nav className="flex items-center gap-2">
          <NavItem to="/">Home</NavItem>
          <NavItem to="/predict">Predict</NavItem>
          <NavItem to="/about">About</NavItem>

          {!user ? (
            <Link
              to="/login"
              className="relative ml-2 inline-flex items-center h-10 px-5 rounded-2xl font-semibold text-white
                         bg-gradient-to-r from-indigo-500 to-fuchsia-500
                         shadow-[0_8px_24px_-8px_rgba(99,102,241,0.6)]
                         hover:shadow-[0_12px_32px_-8px_rgba(236,72,153,0.6)]
                         transition"
            >
              Login
              {/* soft outer glow */}
              <span className="absolute -inset-0.5 rounded-2xl bg-gradient-to-r from-indigo-500 to-fuchsia-500 opacity-0 blur transition hover:opacity-30" />
            </Link>
          ) : (
            <div className="relative ml-2" ref={menuRef}>
              <button
                onClick={() => setOpen((s) => !s)}
                className="flex items-center gap-2 h-10 px-3 rounded-2xl text-sm font-semibold
                           border border-white/10 bg-white/5 text-slate-100
                           hover:bg-white/10 transition"
              >
                <FaUserCircle className="text-xl" />
                <span className="capitalize hidden sm:inline">{user.username}</span>
                <FaChevronDown className={`text-xs transition ${open ? "rotate-180" : ""}`} />
              </button>

              {/* dropdown */}
              <div
                className={`absolute right-0 mt-2 w-48 rounded-2xl border border-white/10 bg-slate-900/95 shadow-2xl overflow-hidden transition origin-top-right ${
                  open
                    ? "opacity-100 scale-100 translate-y-0"
                    : "opacity-0 scale-95 -translate-y-1 pointer-events-none"
                }`}
              >
                <div className="px-4 py-3 text-sm text-slate-300">
                  Signed in as{" "}
                  <span className="font-semibold text-white">{user.username}</span>
                </div>
                <div className="h-px bg-white/10" />
                <button
                  onClick={doLogout}
                  className="w-full flex items-center gap-2 px-4 py-2.5 text-left text-slate-200 hover:bg-white/10 transition"
                >
                  <FaSignOutAlt />
                  Logout
                </button>
              </div>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
