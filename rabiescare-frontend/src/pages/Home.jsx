import { Link } from "react-router-dom";
import {
  FaBolt,
  FaBullseye,
  FaClipboardCheck,
  FaArrowRight,
} from "react-icons/fa";

export default function Home() {
  return (
    <div className="relative">
      {/* ambient bg */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,rgba(99,102,241,0.12),transparent_45%),radial-gradient(ellipse_at_bottom,rgba(236,72,153,0.10),transparent_45%)]"
      />

      {/* faint grid texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 [mask-image:radial-gradient(circle_at_center,black,transparent_72%)]"
      >
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-[size:42px_42px]" />
      </div>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 md:pt-16">
        {/* hero */}
        <div className="grid lg:grid-cols-2 gap-10 items-start">
          <div>
            <h1 className="text-4xl md:text-6xl font-extrabold leading-tight tracking-tight">
              <span className="text-white">Smart Rabies Risk</span>
              <br />
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 via-fuchsia-400 to-pink-400 drop-shadow-[0_0_18px_rgba(168,85,247,0.12)]">
                Assessment & Guidance
              </span>
            </h1>

            <p className="text-slate-300/90 mt-4 text-lg md:text-xl max-w-2xl">
              Enter bite/wound details and instantly get a clear risk score with
              next steps. Clean UI, real-time feedback, and privacy-friendly.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/predict"
                className="group relative inline-flex items-center gap-2 rounded-2xl px-5 py-3 font-semibold text-white bg-gradient-to-r from-indigo-500 to-fuchsia-500 shadow-lg hover:shadow-indigo-500/30 transition"
              >
                Get Started
                <FaArrowRight className="transition -translate-x-0 group-hover:translate-x-1" />
                <span className="absolute inset-0 rounded-2xl bg-gradient-to-r from-indigo-400 to-fuchsia-400 opacity-0 group-hover:opacity-20 blur-xl transition" />
              </Link>

              <Link
                to="/about"
                className="inline-flex items-center gap-2 rounded-2xl px-5 py-3 font-semibold text-slate-100 bg-white/10 hover:bg-white/15 border border-white/10 transition"
              >
                Learn More
              </Link>
            </div>
          </div>

          {/* refined 2x2 grid */}
          <div className="grid sm:grid-cols-2 gap-6">
            <FeatureCard
              icon={<FaBolt />}
              title="Instant"
              text="Snappy UI with smooth interactions and clear feedback."
              accent="from-indigo-400 to-fuchsia-400"
            />
            <FeatureCard
              icon={<FaBullseye />}
              title="Accurate"
              text="Considers severity, time since bite, region risk & more."
              accent="from-fuchsia-400 to-pink-400"
            />
            <FeatureCard
              icon={<FaClipboardCheck />}
              title="Actionable"
              text="Clear next steps and reminders to seek medical help."
              accent="from-pink-400 to-violet-400"
            />
            <FeatureCard
              icon={<FaArrowRight />}
              title="Simple"
              text="Friendly forms designed for quick, stress-free use."
              accent="from-violet-400 to-indigo-400"
            />
          </div>
        </div>

        <div className="my-12 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

        {/* steps */}
        <div className="grid md:grid-cols-3 gap-6">
  <StepCard
    number="1"
    title="Provide Details"
    text="Tell us about the incident in a few taps—no sign-up required to try."
    accent="from-indigo-400 to-fuchsia-400"
  />
  <StepCard
    number="2"
    title="Get Risk Score"
    text="We compute an evidence-based risk with confidence."
    accent="from-fuchsia-400 to-pink-400"
  />
  <StepCard
    number="3"
    title="Follow Guidance"
    text="Receive clear next steps and reminders for medical care."
    accent="from-violet-400 to-indigo-400"
  />
</div>


        <div className="text-center text-slate-400 text-sm mt-12">
          © {new Date().getFullYear()} RabiesCare
        </div>
      </section>
    </div>
  );
}

/** Minimal, elegant card */
function FeatureCard({ icon, title, text, accent }) {
  return (
    <div className="group relative">
      <div className="h-full rounded-2xl border border-white/10 bg-slate-900/55 backdrop-blur-md p-5 shadow-[0_10px_24px_rgba(0,0,0,0.25)] transition-all duration-300 hover:-translate-y-[2px] hover:shadow-[0_18px_40px_rgba(0,0,0,0.35)] min-h-[190px]">
        {/* header */}
        <div className="flex items-center gap-3">
          {/* icon chip with soft glow */}
          <div className={`p-[2px] rounded-xl bg-gradient-to-r ${accent}`}>
            <div className="h-10 w-10 rounded-xl bg-slate-950/70 grid place-items-center text-slate-100 shadow-inner">
              <span className="text-base">{icon}</span>
            </div>
          </div>

          <h3 className="text-[18px] font-black tracking-tight text-white">
            {title}
          </h3>
        </div>

        {/* body */}
        <p className="text-slate-300/95 mt-3 text-[15px] leading-relaxed">
          {text}
        </p>

        {/* accent underline – small + consistent */}
        <div
          aria-hidden="true"
          className={`mt-4 h-[3px] w-16 rounded-full bg-gradient-to-r ${accent} opacity-90 group-hover:w-20 transition-all`}
        />
      </div>
    </div>
  );
}

function StepCard({ number, title, text, accent = "from-indigo-400 to-fuchsia-400" }) {
  return (
    <div className="group relative">
      <div className="h-full min-h-[150px] rounded-2xl border border-white/10 bg-slate-900/45 backdrop-blur-md p-6 shadow-[0_10px_24px_rgba(0,0,0,0.25)] transition-all duration-300 hover:-translate-y-[2px] hover:shadow-[0_18px_40px_rgba(0,0,0,0.35)]">
        <div className="flex items-start gap-4">
          {/* number chip with gradient ring */}
          <div className={`p-[2px] rounded-xl bg-gradient-to-r ${accent}`}>
            <div className="h-10 w-10 rounded-xl bg-slate-950/70 grid place-items-center text-slate-100 font-bold shadow-inner">
              {number}
            </div>
          </div>

          <div className="flex-1">
            <h4 className="text-white font-semibold tracking-tight">{title}</h4>
            <p className="text-slate-300/95 mt-1 text-[15px] leading-relaxed">{text}</p>

            {/* subtle accent underline */}
            <div
              aria-hidden="true"
              className={`mt-3 h-[3px] w-14 rounded-full bg-gradient-to-r ${accent} opacity-90 group-hover:w-16 transition-all`}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
