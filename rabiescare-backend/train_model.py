import os
import json
import math
import argparse
import numpy as np
import pandas as pd
from pathlib import Path
from joblib import dump

from sklearn.model_selection import train_test_split
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.pipeline import Pipeline
from sklearn.metrics import r2_score, mean_absolute_error
from sklearn.ensemble import GradientBoostingRegressor

# ----------------------- constants -----------------------

RNG_SEED = 42

CATEGORICAL_COLS = [
    "Location_Risk",          # Low / Medium / High
    "Animal_Type",            # Dog / Cat / Monkey / Bat / Fox / Raccoon / Other
    "Bite_Severity",          # Scratch / Minor Bite / Deep Bite
    "Vaccination_Status",     # Unvaccinated / Partially Vaccinated / Fully Vaccinated
    "PEP",                    # Not Taken / Started / Completed
    "Wound_Location",         # Hand / Leg / Face / Neck / Torso
    "Animal_Vaccination",     # Unknown / Vaccinated / Not Vaccinated
]

NUMERICAL_COLS = ["Age", "Time_Since_Exposure"]

# Enumerations for data generation (kept in fixed order)
LOCATION_RISK_OPTS = ["Low", "Medium", "High"]
ANIMAL_OPTS = ["Dog", "Cat", "Monkey", "Bat", "Fox", "Raccoon", "Other"]
SEVERITY_OPTS = ["Scratch", "Minor Bite", "Deep Bite"]
HUMAN_VAX_OPTS = ["Unvaccinated", "Partially Vaccinated", "Fully Vaccinated"]
PEP_OPTS = ["Not Taken", "Started", "Completed"]
WOUND_OPTS = ["Hand", "Leg", "Face", "Neck", "Torso"]
ANIMAL_VAX_OPTS = ["Unknown", "Vaccinated", "Not Vaccinated"]

# ------------------- latent risk function ----------------

def _score_row(loc_risk, animal, severity, human_vax, pep, wound, animal_vax,
               age, t_since):
    """
    Realistic(ish) additive model to generate ground-truth scores (0..100).
    Hand-crafted by heuristics, then noise added.
    """

    # baseline
    s = 10.0

    # region risk
    s += {"Low": 0, "Medium": 10, "High": 20}.get(loc_risk, 5)

    # animal
    s += {
        "Dog": 12, "Cat": 10, "Monkey": 20, "Raccoon": 24,
        "Fox": 26, "Bat": 34, "Other": 16
    }.get(animal, 14)

    # severity
    s += {"Scratch": 6, "Minor Bite": 20, "Deep Bite": 38}.get(severity, 15)

    # wound location (face/neck highest)
    s += {"Hand": 8, "Leg": 6, "Face": 20, "Neck": 18, "Torso": 10}.get(wound, 8)

    # time since exposure (monotonic ↑, saturates)
    s += min(30, max(0, float(t_since))) * 1.6  # ~0..48

    # animal vaccination reduces a bit (if known vaccinated)
    s += {"Unknown": 6, "Vaccinated": -6, "Not Vaccinated": 6}.get(animal_vax, 0)

    # human vaccination reduces risk
    s += {"Unvaccinated": 12, "Partially Vaccinated": 2, "Fully Vaccinated": -8}.get(human_vax, 4)

    # PEP: strongest protective factor
    s += {"Not Taken": 18, "Started": -6, "Completed": -18}.get(pep, 0)

    # age: slight ↑ risk for children (<12)
    if age < 12:
        s += 8
    elif age > 65:
        s += 4

    # add mild penalty if wound cleaned very late (simulated via time; we don't have direct cleaning gap here)
    # (Already captured by Time_Since_Exposure; keep minimal)

    # clamp + noise
    s += np.random.normal(0, 4)  # small noise to avoid perfect linearity
    return float(np.clip(s, 0, 100))


# ---------------- data generation ------------------------

def generate_synthetic(n_rows=50000, seed=RNG_SEED) -> pd.DataFrame:
    rng = np.random.default_rng(seed)

    # Sample feature columns with slightly skewed real-world-ish priors
    loc = rng.choice(LOCATION_RISK_OPTS, size=n_rows, p=[0.45, 0.4, 0.15])
    animal = rng.choice(ANIMAL_OPTS, size=n_rows, p=[0.55, 0.18, 0.08, 0.04, 0.05, 0.05, 0.05])
    severity = rng.choice(SEVERITY_OPTS, size=n_rows, p=[0.38, 0.42, 0.20])
    human_vax = rng.choice(HUMAN_VAX_OPTS, size=n_rows, p=[0.55, 0.25, 0.20])
    pep = rng.choice(PEP_OPTS, size=n_rows, p=[0.55, 0.25, 0.20])
    wound = rng.choice(WOUND_OPTS, size=n_rows, p=[0.28, 0.32, 0.12, 0.10, 0.18])
    animal_vax = rng.choice(ANIMAL_VAX_OPTS, size=n_rows, p=[0.5, 0.18, 0.32])

    # Age (years) — slightly more adults; tail for kids/elderly
    age = np.clip(rng.normal(30, 15, size=n_rows), 1, 90).round(0)

    # Time since exposure (hours) — most within first 24h; long tail
    time_since = np.clip(rng.gamma(shape=2.0, scale=4.0, size=n_rows), 0, 72).round(1)

    # Construct df
    df = pd.DataFrame({
        "Location_Risk": loc,
        "Animal_Type": animal,
        "Bite_Severity": severity,
        "Vaccination_Status": human_vax,
        "PEP": pep,
        "Wound_Location": wound,
        "Animal_Vaccination": animal_vax,
        "Age": age.astype(int),
        "Time_Since_Exposure": time_since,
    })

    # Target using latent risk function
    df["risk_score"] = [
        _score_row(l, a, sv, hv, p, w, av, ag, ts)
        for l, a, sv, hv, p, w, av, ag, ts in zip(
            df["Location_Risk"], df["Animal_Type"], df["Bite_Severity"],
            df["Vaccination_Status"], df["PEP"], df["Wound_Location"],
            df["Animal_Vaccination"], df["Age"], df["Time_Since_Exposure"]
        )
    ]

    return df


# -------------------- training ---------------------------

def train_and_save(
    csv_path: Path,
    model_path: Path,
    meta_path: Path,
    rows: int = 50000,
):
    # Create folders
    csv_path.parent.mkdir(parents=True, exist_ok=True)
    model_path.parent.mkdir(parents=True, exist_ok=True)

    # Generate and save CSV (the model will train from this CSV)
    df = generate_synthetic(rows, RNG_SEED)
    df.to_csv(csv_path, index=False)
    print(f"[DATA] Saved dataset -> {csv_path} ({len(df):,} rows)")

    # Load back from CSV (honors your request to train from the saved file)
    df = pd.read_csv(csv_path)

    X = df[CATEGORICAL_COLS + NUMERICAL_COLS].copy()
    y = df["risk_score"].astype(float)

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=RNG_SEED
    )

    # Preprocess: OneHot for categoricals, scale numerics
    pre = ColumnTransformer(
        transformers=[
            ("cat", OneHotEncoder(handle_unknown="ignore"), CATEGORICAL_COLS),
            ("num", StandardScaler(), NUMERICAL_COLS),
        ],
        remainder="drop",
        sparse_threshold=0.0,
    )

    # Gradient Boosting Regressor (smooth, good for tabular)
    gbr = GradientBoostingRegressor(
        random_state=RNG_SEED,
        n_estimators=400,
        learning_rate=0.06,
        max_depth=3,
        subsample=0.9,
        loss="squared_error",
    )

    pipe = Pipeline(
        steps=[
            ("pre", pre),
            ("model", gbr),
        ]
    )

    print("[TRAIN] Fitting GradientBoostingRegressor …")
    pipe.fit(X_train, y_train)

    # Evaluate
    pred = pipe.predict(X_test)
    r2 = r2_score(y_test, pred)
    mae = mean_absolute_error(y_test, pred)
    print(f"[EVAL] R² = {r2:.4f} | MAE = {mae:.2f} points")

    # Save model pipeline
    dump(pipe, model_path)
    print(f"[MODEL] Saved pipeline -> {model_path}")

    # Save simple metadata (for validation / UI)
    meta = {
        "version": 1,
        "features": {
            "categorical": CATEGORICAL_COLS,
            "numerical": NUMERICAL_COLS,
        },
        "categories": {
            "Location_Risk": LOCATION_RISK_OPTS,
            "Animal_Type": ANIMAL_OPTS,
            "Bite_Severity": SEVERITY_OPTS,
            "Vaccination_Status": HUMAN_VAX_OPTS,
            "PEP": PEP_OPTS,
            "Wound_Location": WOUND_OPTS,
            "Animal_Vaccination": ANIMAL_VAX_OPTS,
        },
        "target": "risk_score",
        "metrics": {"r2": r2, "mae": mae},
    }
    with open(meta_path, "w", encoding="utf-8") as f:
        json.dump(meta, f, indent=2)
    print(f"[META] Saved metadata -> {meta_path}")


# --------------------- CLI -------------------------------

def main():
    parser = argparse.ArgumentParser(description="Train Rabies Risk GBM on synthetic CSV")
    parser.add_argument("--rows", type=int, default=50000, help="rows to synthesize")
    parser.add_argument("--data", type=str, default="./data/rabies_risk_data.csv", help="csv output path")
    parser.add_argument("--model", type=str, default="./models/rabies_gb_pipeline.joblib", help="model output path")
    parser.add_argument("--meta", type=str, default="./models/feature_metadata.json", help="metadata output path")
    args = parser.parse_args()

    train_and_save(
        csv_path=Path(args.data),
        model_path=Path(args.model),
        meta_path=Path(args.meta),
        rows=args.rows,
    )

if __name__ == "__main__":
    main()
