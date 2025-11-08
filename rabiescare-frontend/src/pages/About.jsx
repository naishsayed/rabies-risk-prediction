import { useRef } from "react";
import {
  FaBrain,
  FaLaptopCode,
  FaHeartbeat,
  FaShieldAlt,
  FaBolt,
  FaCheckCircle,
} from "react-icons/fa";
import { SiReact, SiFlask, SiTailwindcss, SiPython } from "react-icons/si";

/**
 * Ultra-modern About page:
 * - Feature cards with 3D tilt and mouse-follow glow
 * - Shimmer/glass info tiles instead of the old stat strip
 * - Tech badges with subtle pop + glow
 */

export default function About() {
  return (
    <div className="relative overflow-hidden">
      {/* soft background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,rgba(99,102,241,0.16),transparent_45%),radial-gradient(ellipse_at_bottom,rgba(236,72,153,0.14),transparent_45%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 [mask-image:radial-gradient(circle_at_center,black,transparent_70%)]"
      >
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:42px_42px]" />
      </div>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        {/* hero copy */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-6xl font-extrabold leading-tight">
            <span className="text-white">About</span>{" "}
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 via-fuchsia-400 to-pink-400">
              RabiesCare
            </span>
          </h1>
          <p className="text-slate-300 max-w-3xl mx-auto mt-4 text-lg">
            A calm, AI-assisted companion for rabies exposure decisions — instant risk
            insight with crystal-clear next steps. Built for speed, privacy, and trust.
          </p>
        </div>

        {/* feature grid — 3D tilt cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <TiltCard
            icon={<FaBrain />}
            title="AI-Driven Assessment"
            text="Factors like animal type, severity, timing, wound care, and age blend into a transparent 0–100 score."
          />
          <TiltCard
            icon={<FaHeartbeat />}
            title="Actionable Guidance"
            text="Evidence-based instructions for wound cleaning and when PEP is indicated — fast, clear, and friendly."
          />
          <TiltCard
            icon={<FaShieldAlt />}
            title="Privacy by Design"
            text="No sensitive data stored by default. Inputs are used only to compute your one-time risk and guidance."
          />
          <TiltCard
            icon={<FaLaptopCode />}
            title="Modern Engineering"
            text="React + Tailwind on the frontend, Flask on the backend. Clean, modular, and API-ready."
          />
          <TiltCard
            icon={<FaBolt />}
            title="Optimized UX"
            text="Glassy surfaces, subtle motion, and instant feedback — designed to feel calm during stressful moments."
          />
          <TiltCard
            icon={<FaCheckCircle />}
            title="Extensible"
            text="Swap the scoring function for a clinical model, add languages, or integrate with clinic systems."
          />
        </div>

        {/* info tiles with shimmer borders */}
        <div className="mt-14 grid md:grid-cols-3 gap-6">
          <ShimmerTile
            title="Transparent scoring"
            body="Clear low/moderate/high buckets with explanations you can trust."
          />
          <ShimmerTile
            title="Offline-friendly"
            body="Client logic keeps essentials responsive even with poor connectivity."
          />
          <ShimmerTile
            title="Built for teams"
            body="Modular codebase, simple endpoints, and frictionless UI patterns."
          />
        </div>

        {/* tech badges */}
        <div className="mt-14 rounded-2xl border border-white/10 bg-slate-900/40 backdrop-blur p-8 shadow-2xl">
          <h3 className="text-xl font-semibold text-white text-center mb-6">
            Tech Stack
          </h3>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Chip icon={<SiReact />} text="React" />
            <Chip icon={<SiTailwindcss />} text="Tailwind" />
            <Chip icon={<SiFlask />} text="Flask API" />
            <Chip icon={<SiPython />} text="Python" />
          </div>
          <p className="text-center text-slate-400 text-sm mt-4">
            Router-ready • API-first • Clean architecture
          </p>
        </div>

        <footer className="text-center text-slate-400 text-sm mt-12">
          © {new Date().getFullYear()} RabiesCare — built with care for better
          post-exposure decisions.
        </footer>
      </section>
    </div>
  );
}

/* ----------------- Pieces with modern hover effects ----------------- */

/** 3D tilt + cursor-glow card (matched to homepage feature cards) */
function TiltCard({ icon, title, text }) {
  const ref = useRef(null);

  const onMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const px = x / rect.width;
    const py = y / rect.height;

    const rotX = (py - 0.5) * -10;
    const rotY = (px - 0.5) * 10;

    el.style.setProperty("--rx", `${rotX.toFixed(2)}deg`);
    el.style.setProperty("--ry", `${rotY.toFixed(2)}deg`);
    el.style.setProperty("--mx", `${x}px`);
    el.style.setProperty("--my", `${y}px`);
  };

  const onLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--rx", `0deg`);
    el.style.setProperty("--ry", `0deg`);
  };

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className="
        group relative rounded-2xl border border-white/10 bg-slate-900/50 backdrop-blur p-6
        shadow-xl transition will-change-transform hover:-translate-y-[2px]
        hover:shadow-[0_18px_40px_rgba(0,0,0,0.35)]
      "
      style={{
        transform: "perspective(900px) rotateX(var(--rx)) rotateY(var(--ry))",
      }}
    >
      {/* cursor glow */}
      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100
          transition
        "
        style={{
          background:
            "radial-gradient(600px circle at var(--mx) var(--my), rgba(99,102,241,0.22), transparent 40%)",
        }}
      />

      {/* subtle gradient ring on hover */}
      <div
        aria-hidden="true"
        className="absolute inset-0 rounded-2xl ring-0 group-hover:ring-1 ring-transparent group-hover:ring-white/20 transition"
      />

      {/* content */}
      <div className="relative">
        {/* gradient icon ring (matches homepage) */}
        <div className="mb-3 inline-flex p-[2px] rounded-xl bg-gradient-to-r from-indigo-400 via-fuchsia-400 to-pink-400">
          <div className="h-10 w-10 rounded-xl bg-slate-950/70 grid place-items-center text-slate-100 shadow-inner text-lg">
            {icon}
          </div>
        </div>

        <h3 className="text-white font-semibold mb-1">{title}</h3>
        {/* accent underline like hero */}
        <div className="h-[3px] w-16 rounded-full bg-gradient-to-r from-indigo-400 via-fuchsia-400 to-pink-400/90 mb-3 opacity-90" />
        <p className="text-slate-400 text-sm leading-relaxed">{text}</p>
      </div>
    </div>
  );
}

/** glass tile with animated shimmer border + subtle accent underline */
function ShimmerTile({ title, body }) {
  return (
    <div className="group relative rounded-2xl p-[1px] bg-white/5 overflow-hidden">
      {/* animated border (on hover) */}
      <div className="absolute inset-0 -z-10 opacity-0 group-hover:opacity-100 transition">
        <div className="absolute inset-0 bg-[conic-gradient(from_90deg_at_50%_50%,rgba(99,102,241,0.35),rgba(236,72,153,0.35),rgba(255,255,255,0.15),rgba(99,102,241,0.35))] animate-[spin_6s_linear_infinite]" />
      </div>

      <div
        className="
          relative rounded-2xl border border-white/10 bg-slate-900/50 backdrop-blur
          px-6 py-6 shadow-xl overflow-hidden hover:-translate-y-[1px] transition
        "
      >
        {/* ripple highlight */}
        <div className="pointer-events-none absolute -inset-24 opacity-0 group-hover:opacity-100 transition">
          <div className="absolute inset-0 bg-[radial-gradient(280px_circle_at_70%_30%,rgba(236,72,153,0.10),transparent_45%)]" />
        </div>

        <h4 className="text-white font-semibold">{title}</h4>
        <div className="mt-2 h-[3px] w-14 rounded-full bg-gradient-to-r from-indigo-400 via-fuchsia-400 to-pink-400/90 opacity-90" />
        <p className="text-slate-400 text-sm mt-3 leading-relaxed">{body}</p>
      </div>
    </div>
  );
}

/** tech chip with pop + glow */
function Chip({ icon, text }) {
  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-3 py-1.5 text-slate-200 text-sm transition hover:scale-[1.04] hover:shadow-[0_0_30px_rgba(99,102,241,0.25)]">
      <span className="text-base">{icon}</span>
      {text}
    </div>
  );
}
