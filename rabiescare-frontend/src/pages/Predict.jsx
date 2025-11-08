import { useEffect, useMemo, useState } from "react";
import { FaBolt, FaHistory, FaInfoCircle, FaMapMarkerAlt } from "react-icons/fa";
import api from "../services/api";

/**
 * SAME design; now wired to backend /predict.
 * Falls back to client-side estimate if API is unreachable.
 */

const ANIMALS = ["Dog", "Cat", "Monkey", "Bat", "Fox", "Raccoon", "Other"];
const SEVERITY = ["Scratch", "Minor Bite", "Deep Bite"]; // <-- updated to match model

// Required by backend model:
const LOCATION_RISK = ["Low", "Medium", "High"];
const HUMAN_VAX = ["Unvaccinated", "Partially Vaccinated", "Fully Vaccinated"];
const PEP_STATES = ["Not Taken", "Started", "Completed"];
const WOUND_LOC = ["Hand", "Leg", "Face", "Neck", "Torso"];
const ANIMAL_VAX = ["Unknown", "Vaccinated", "Not Vaccinated"];

// ---------- helpers ----------
function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

function levelFor(score) {
  if (score < 25)
    return {
      label: "Low Risk",
      color: "text-emerald-300",
      chip: "bg-emerald-400/15 text-emerald-300 border-emerald-400/20",
    };
  if (score < 60)
    return {
      label: "Moderate Risk",
      color: "text-amber-300",
      chip: "bg-amber-400/15 text-amber-300 border-amber-400/20",
    };
  return {
    label: "High Risk",
    color: "text-rose-300",
    chip: "bg-rose-400/15 text-rose-300 border-rose-400/20",
  };
}

/** Old client-side estimator (used only as graceful fallback) */
function computeRiskFallback({ animal, severity, hoursSince, cleanedAfter, age, location }) {
  let score = 0;

  // animal risk
  if (["Dog", "Cat"].includes(animal)) score += 18;
  if (["Monkey", "Raccoon", "Fox"].includes(animal)) score += 28;
  if (["Bat"].includes(animal)) score += 38;

  // severity
  if (severity === "Scratch") score += 8;
  if (severity === "Minor Bite") score += 22;
  if (severity === "Deep Bite") score += 38;

  // time since bite
  score += clamp(Number(hoursSince) * 1.5, 0, 30);

  // wound cleaned
  const cleanedGap = Number(cleanedAfter);
  if (Number.isFinite(cleanedGap)) {
    if (cleanedGap <= 1) score -= 15;
    else if (cleanedGap <= 3) score -= 8;
    else if (cleanedGap <= 6) score -= 3;
    else score += 8;
  }

  // age (kids higher)
  if (Number(age) < 12) score += 10;

  // location heuristic (just for demo)
  if ((location || "").toLowerCase().includes("rural")) score += 6;

  score = clamp(Math.round(score), 0, 100);

  let advice =
    "Wash the wound with soap and running water for 15 minutes. Seek medical evaluation immediately.";

  if (score < 25)
    advice =
      "Clean thoroughly and observe. PEP may not be required, but consult a healthcare provider if unsure.";
  else if (score < 60)
    advice = "Wash thoroughly and seek evaluation for PEP based on exposure details.";
  else advice = "Immediate medical care recommended. PEP is likely indicated. Do not delay.";

  return { score, advice, bucket: score < 25 ? "Low" : score < 60 ? "Moderate" : "High" };
}

// ---------- main ----------
export default function Predict() {
  const [form, setForm] = useState({
    animal: "Dog",
    severity: "Scratch",
    hoursSince: "1",
    cleanedAfter: "0.5",
    age: "25",
    location: "",

    // NEW fields needed by model:
    locationRisk: "Low",
    humanVaccination: "Unvaccinated",
    pep: "Not Taken",
    woundLocation: "Hand",
    animalVaccination: "Unknown",
  });

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(() => ({
    score: 0,
    advice: "Provide details to get your risk score. We’ll show clear guidance instantly.",
    bucket: "Low",
  }));

  const [history, setHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("rc_history") || "[]");
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("rc_history", JSON.stringify(history.slice(0, 10)));
  }, [history]);

  const lvl = useMemo(() => levelFor(result.score), [result.score]);

  const onChange = (key, val) =>
    setForm((f) => ({
      ...f,
      [key]: val,
    }));

  const onPredict = async () => {
    setLoading(true);
    try {
      // Build API payload using your model feature names (exact match)
      const payload = {
        Location_Risk: form.locationRisk,
        Animal_Type: form.animal === "Other" ? "Dog" : form.animal, // keep a safe default
        Bite_Severity: form.severity, // now already correct: Scratch / Minor Bite / Deep Bite
        Vaccination_Status: form.humanVaccination,
        PEP: form.pep,
        Wound_Location: form.woundLocation,
        Animal_Vaccination: form.animalVaccination,
        Age: Number(form.age),
        Time_Since_Exposure: Number(form.hoursSince),
      };

      const { data } = await api.post("/predict", payload);
      const out = {
        score: Math.round(data.risk_score),
        advice: data.advice,
        bucket: data.bucket,
      };
      setResult(out);
      setHistory((h) => [{ ts: Date.now(), ...form, ...out }, ...h]);
    } catch (err) {
      // graceful fallback to old estimator if API fails
      const out = computeRiskFallback(form);
      setResult(out);
      setHistory((h) => [{ ts: Date.now(), ...form, ...out }, ...h]);
    } finally {
      setLoading(false);
    }
  };

  const gauge = useMemo(() => {
    const pct = result.score; // 0..100
    const color =
      result.score < 25 ? "#34d399" : result.score < 60 ? "#f59e0b" : "#f43f5e";
    return { pct, color };
  }, [result.score]);

  return (
    <div className="relative">
      {/* soft radial bg */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,rgba(79,70,229,0.15),transparent_45%),radial-gradient(ellipse_at_bottom,rgba(236,72,153,0.12),transparent_45%)]"
      />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-2 gap-6">
          {/* left card: form */}
          <div className="rounded-2xl border border-white/10 bg-slate-900/50 backdrop-blur p-6 shadow-2xl">
            <h2 className="text-2xl font-bold text-white mb-4">Enter Details</h2>

            <div className="grid sm:grid-cols-2 gap-4">
              <SelectField
                label="Animal"
                value={form.animal}
                onChange={(v) => onChange("animal", v)}
                options={ANIMALS}
              />
              <SelectField
                label="Bite Severity"
                value={form.severity}
                onChange={(v) => onChange("severity", v)}
                options={SEVERITY}
              />

              <TextField
                label="Time Since Bite (hours)"
                value={form.hoursSince}
                onChange={(v) => onChange("hoursSince", v)}
                type="number"
                min="0"
                step="0.5"
              />
              <TextField
                label="Wound cleaned after (hours)"
                value={form.cleanedAfter}
                onChange={(v) => onChange("cleanedAfter", v)}
                type="number"
                min="0"
                step="0.5"
              />

              <TextField
                label="Age"
                value={form.age}
                onChange={(v) => onChange("age", v)}
                type="number"
                min="0"
              />
              <TextField
                label="Location"
                value={form.location}
                onChange={(v) => onChange("location", v)}
                icon={<FaMapMarkerAlt className="text-slate-400" />}
                placeholder="City / Region"
              />

              {/* NEW selects for the model (same visual style) */}
              <SelectField
                label="Location Risk"
                value={form.locationRisk}
                onChange={(v) => onChange("locationRisk", v)}
                options={LOCATION_RISK}
              />
              <SelectField
                label="Your Vaccination"
                value={form.humanVaccination}
                onChange={(v) => onChange("humanVaccination", v)}
                options={HUMAN_VAX}
              />
              <SelectField
                label="PEP Status"
                value={form.pep}
                onChange={(v) => onChange("pep", v)}
                options={PEP_STATES}
              />
              <SelectField
                label="Wound Location"
                value={form.woundLocation}
                onChange={(v) => onChange("woundLocation", v)}
                options={WOUND_LOC}
              />
              <SelectField
                label="Animal Vaccination"
                value={form.animalVaccination}
                onChange={(v) => onChange("animalVaccination", v)}
                options={ANIMAL_VAX}
              />
            </div>

            <button
              onClick={onPredict}
              disabled={loading}
              className="group mt-6 w-full inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-3 font-semibold text-white bg-gradient-to-r from-indigo-500 to-fuchsia-500 shadow-lg hover:shadow-indigo-500/30 transition disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/60 border-r-transparent" />
                  Calculating…
                </>
              ) : (
                <>
                  <FaBolt className="opacity-90 group-hover:translate-y-[-1px] transition" />
                  Predict Risk
                </>
              )}
            </button>

            {/* safety + hint */}
            <div className="mt-4 text-xs text-slate-400 flex items-start gap-2">
              <FaInfoCircle className="relative top-[3px]" />
              This tool does not replace medical advice. Always consult a healthcare professional.
            </div>
          </div>

          {/* right card: result */}
          <div className="rounded-2xl border border-white/10 bg-slate-900/50 backdrop-blur p-6 shadow-2xl">
            <h2 className="text-2xl font-bold text-white mb-4">Result</h2>

            <div className="grid sm:grid-cols-[220px,1fr] gap-6 items-center">
              {/* gauge */}
              <div className="relative mx-auto">
                <Gauge value={gauge.pct} color={gauge.color} />
              </div>

              {/* score + advice */}
              <div>
                <div className="flex items-center gap-3">
                  <div className="text-5xl font-extrabold text-white leading-none">
                    {result.score}
                    <span className="text-slate-400 text-2xl"> / 100</span>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full border text-xs font-semibold ${levelFor(
                      result.score
                    ).chip}`}
                  >
                    {result.bucket
                      ? `${result.bucket} Risk`
                      : levelFor(result.score).label}
                  </span>
                </div>

                <p className="mt-4 text-slate-300 leading-relaxed">{result.advice}</p>

                <div className="mt-6 grid gap-2">
                  <Tip text="Wash with soap & running water for at least 15 minutes." />
                  <Tip text="Avoid applying irritants (chilli, turmeric, soil, etc.)" />
                  <Tip text="Do not delay seeking medical advice." />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* history */}
        <div className="mt-8 rounded-2xl border border-white/10 bg-slate-900/40 backdrop-blur p-6 shadow-2xl">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white font-semibold flex items-center gap-2">
              <FaHistory /> Recent Predictions
            </h3>
            {history.length > 0 && (
              <button
                onClick={() => setHistory([])}
                className="text-sm text-slate-300 hover:text-white px-3 py-1 rounded-lg bg-white/10 hover:bg-white/15 transition"
              >
                Clear
              </button>
            )}
          </div>

          {history.length === 0 ? (
            <p className="text-slate-400 text-sm">No predictions yet. Your last 10 results will show here.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-slate-300">
                  <tr className="border-b border-white/10">
                    <th className="py-2 pr-4 text-left">When</th>
                    <th className="py-2 pr-4 text-left">Animal</th>
                    <th className="py-2 pr-4 text-left">Severity</th>
                    <th className="py-2 pr-4 text-left">Location</th>
                    <th className="py-2 pr-4 text-left">Score</th>
                    <th className="py-2 pr-4 text-left">Level</th>
                  </tr>
                </thead>
                <tbody className="text-slate-300/95">
                  {history.slice(0, 10).map((r) => {
                    const l = levelFor(r.score);
                    return (
                      <tr key={r.ts} className="border-b border-white/5">
                        <td className="py-2 pr-4">{new Date(r.ts).toLocaleString()}</td>
                        <td className="py-2 pr-4">{r.animal}</td>
                        <td className="py-2 pr-4">{r.severity}</td>
                        <td className="py-2 pr-4">{r.location || "-"}</td>
                        <td className="py-2 pr-4">{r.score}</td>
                        <td className="py-2 pr-4">
                          <span className={`px-2 py-0.5 rounded-full border text-[11px] ${l.chip}`}>
                            {r.bucket ? `${r.bucket} Risk` : l.label}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* footer */}
        <div className="text-center text-slate-400 text-sm mt-10">
          © {new Date().getFullYear()} RabiesCare
        </div>
      </div>
    </div>
  );
}

// ---------- pieces ----------
function TextField({ label, value, onChange, icon, type = "text", placeholder, ...rest }) {
  return (
    <label className="text-slate-300 text-sm">
      {label}
      <div className="mt-1.5 flex items-center gap-2 rounded-xl border border-white/10 bg-slate-900/60 px-3 py-2 focus-within:border-white/20 transition">
        {icon ? <span>{icon}</span> : null}
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          type={type}
          placeholder={placeholder}
          className="w-full bg-transparent outline-none text-slate-100 placeholder:text-slate-500"
          {...rest}
        />
      </div>
    </label>
  );
}

function SelectField({ label, value, onChange, options }) {
  return (
    <label className="text-slate-300 text-sm">
      {label}
      <div className="mt-1.5 rounded-xl border border-white/10 bg-slate-900/60 px-3 py-2 focus-within:border-white/20 transition">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full bg-transparent outline-none text-slate-100"
        >
          {options.map((opt) => (
            <option className="bg-slate-900" key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      </div>
    </label>
  );
}

function Tip({ text }) {
  return (
    <div className="flex items-start gap-2 text-slate-300 text-sm">
      <span className="mt-1 inline-block h-2 w-2 rounded-full bg-indigo-400" />
      {text}
    </div>
  );
}

function Gauge({ value, color }) {
  const size = 180;
  const stroke = 14;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = clamp(value, 0, 100) / 100;
  const dash = c * pct;
  const remain = c - dash;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className="drop-shadow-[0_0_30px_rgba(99,102,241,0.15)]"
    >
      <defs>
        <linearGradient id="gaugeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#6366f1" />
          <stop offset="100%" stopColor="#ec4899" />
        </linearGradient>
      </defs>

      {/* track */}
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        stroke="rgba(255,255,255,0.1)"
        strokeWidth={stroke}
        fill="none"
      />

      {/* progress */}
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        stroke={color || "url(#gaugeGrad)"}
        strokeWidth={stroke}
        fill="none"
        strokeLinecap="round"
        strokeDasharray={`${dash} ${remain}`}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
        className="transition-all duration-500"
      />

      {/* number */}
      <text
        x="50%"
        y="50%"
        dominantBaseline="middle"
        textAnchor="middle"
        className="fill-white font-extrabold"
        style={{ fontSize: 40 }}
      >
        {value}
      </text>
      <text
        x="50%"
        y="62%"
        dominantBaseline="middle"
        textAnchor="middle"
        className="fill-slate-400"
        style={{ fontSize: 12, letterSpacing: 1 }}
      >
        SCORE
      </text>
    </svg>
  );
}
