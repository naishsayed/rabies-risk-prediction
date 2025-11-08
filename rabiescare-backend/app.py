# rabiescare-backend/app.py
import os
from datetime import timedelta

from sqlalchemy.exc import IntegrityError

from flask import Flask, jsonify, request
from flask_cors import CORS
from flask_mail import Mail, Message
from flask_jwt_extended import (
    JWTManager, create_access_token, jwt_required, get_jwt_identity
)
from itsdangerous import URLSafeTimedSerializer, BadSignature, SignatureExpired
from email_validator import validate_email, EmailNotValidError
from dotenv import load_dotenv

from config import Config
from models import db, User

# ML
import pandas as pd
from joblib import load as joblib_load

# Load .env
load_dotenv()

app = Flask(__name__)
app.config.from_object(Config)

# ---------- CORS ----------
frontend_origin = app.config.get("FRONTEND_URL", "http://localhost:5173")
allowed_origins = {frontend_origin, "http://localhost:5173", "http://127.0.0.1:5173"}
CORS(
    app,
    resources={r"/*": {"origins": list(allowed_origins)}},
    supports_credentials=True,
    methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
    expose_headers=["Content-Type", "Authorization"],
)

# ---------- DB ----------
db.init_app(app)
with app.app_context():
    db.create_all()

# ---------- JWT ----------
app.config["JWT_ACCESS_TOKEN_EXPIRES"] = timedelta(days=7)
jwt = JWTManager(app)

# ---------- Mail ----------
mail = Mail(app)

# Password-reset serializer
serializer = URLSafeTimedSerializer(app.config["SECRET_KEY"])

# ---------- Load ML model ----------
MODEL_PATH = os.path.join(app.instance_path, "rabies_risk_model.joblib")
os.makedirs(app.instance_path, exist_ok=True)
model = None
if os.path.exists(MODEL_PATH):
    model = joblib_load(MODEL_PATH)
    print(f"[ML] Loaded model: {MODEL_PATH}")
else:
    print("[ML] No model found yet. Train it with train_model.py")

# ---------- Helpers ----------
def error(message, code=400):
    return jsonify({"error": message}), code

def success(message, **kwargs):
    payload = {"message": message}
    payload.update(kwargs)
    return jsonify(payload), 200

# ---------- Auth Routes ----------
@app.route("/signup", methods=["POST", "OPTIONS"])
def signup():
    if request.method == "OPTIONS":
        return ("", 204)

    data = request.get_json() or {}
    username = (data.get("username") or "").strip()
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    if not username or not email or not password:
        return error("All fields are required.")

    try:
        validate_email(email)
    except EmailNotValidError as e:
        return error(str(e))

    if User.query.filter((User.username == username) | (User.email == email)).first():
        return error("Username or Email already exists.", 409)

    user = User(username=username, email=email)
    user.set_password(password)
    db.session.add(user)
    try:
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        return error("Username or Email already exists.", 409)
    except Exception as e:
        db.session.rollback()
        print("SIGNUP ERROR:", e)
        return error("Unexpected server error during signup.", 500)

    return success("Signup successful. Please login.")

@app.route("/login", methods=["POST", "OPTIONS"])
def login():
    if request.method == "OPTIONS":
        return ("", 204)

    data = request.get_json() or {}
    username = (data.get("username") or "").strip()
    password = data.get("password") or ""

    user = User.query.filter_by(username=username).first()
    if not user or not user.check_password(password):
        return error("Invalid username or password.", 401)

    token = create_access_token(identity=user.id)
    return jsonify({"token": token, "user": user.to_dict()}), 200

@app.get("/me")
@jwt_required()
def me():
    uid = get_jwt_identity()
    user = User.query.get(uid)
    return jsonify(user.to_dict()), 200

@app.route("/forgot-password", methods=["POST", "OPTIONS"])
def forgot_password():
    if request.method == "OPTIONS":
        return ("", 204)

    data = request.get_json() or {}
    email = (data.get("email") or "").strip().lower()

    if not email:
        return error("Email is required.")
    user = User.query.filter_by(email=email).first()
    if not user:
        # privacy preserving
        return success("If this email is registered, a reset link has been sent.")

    token = serializer.dumps({"uid": user.id}, salt="password-reset")
    reset_link = f"{list(allowed_origins)[0]}/reset-password?token={token}"

    mail_user = app.config.get("MAIL_USERNAME")
    mail_pass = app.config.get("MAIL_PASSWORD")

    if not mail_user or not mail_pass:
        print("\n[DEV] MAIL NOT CONFIGURED. Use this link to reset password:")
        print(reset_link, "\n")
        return success("Dev mode: reset link generated.", reset_link=reset_link)

    try:
        msg = Message(
            subject="RabiesCare Password Reset",
            recipients=[email],
            body=(f"Hi {user.username},\n\n"
                  f"Click the link below to reset your password:\n{reset_link}\n\n"
                  f"This link is valid for 30 minutes.\n\n— RabiesCare"),
        )
        mail.send(msg)
        return success("Password reset link sent to your email.")
    except Exception as e:
        print("\nMAIL ERROR:", e)
        print("Fallback reset link:", reset_link, "\n")
        return success("Email could not be sent. Use the provided reset link.", reset_link=reset_link)

@app.route("/reset-password", methods=["POST", "OPTIONS"])
def reset_password():
    if request.method == "OPTIONS":
        return ("", 204)

    data = request.get_json() or {}
    token = data.get("token")
    new_password = data.get("new_password") or ""

    if not token or not new_password:
        return error("Token and new password are required.")

    try:
        d = serializer.loads(token, salt="password-reset", max_age=1800)
        uid = d["uid"]
    except SignatureExpired:
        return error("Reset link has expired.", 400)
    except BadSignature:
        return error("Invalid reset token.", 400)

    user = User.query.get(uid)
    if not user:
        return error("User not found.", 404)

    user.set_password(new_password)
    db.session.commit()
    return success("Password updated successfully. You can now login.")

@app.route("/logout", methods=["POST", "OPTIONS"])
@jwt_required(optional=True)
def logout():
    if request.method == "OPTIONS":
        return ("", 204)
    return success("Logged out.")

# ---------- ML Prediction ----------
@app.post("/predict")
def predict():
    if model is None:
        return error("Model not loaded. Train it first.", 500)

    data = request.get_json() or {}

    expected = [
        "Location_Risk",
        "Animal_Type",
        "Bite_Severity",
        "Vaccination_Status",
        "PEP",
        "Wound_Location",
        "Animal_Vaccination",
        "Age",
        "Time_Since_Exposure",
    ]

    # Validate presence
    missing = [c for c in expected if c not in data]
    if missing:
        return error(f"Missing fields: {', '.join(missing)}")

    # Make a single-row DataFrame
    df = pd.DataFrame([{
        "Location_Risk": data["Location_Risk"],
        "Animal_Type": data["Animal_Type"],
        "Bite_Severity": data["Bite_Severity"],
        "Vaccination_Status": data["Vaccination_Status"],
        "PEP": data["PEP"],
        "Wound_Location": data["Wound_Location"],
        "Animal_Vaccination": data["Animal_Vaccination"],
        "Age": float(data["Age"]),
        "Time_Since_Exposure": float(data["Time_Since_Exposure"]),
    }])

    score = float(model.predict(df)[0])
    # bucket and message
    if score >= 70:
        bucket = "High"
        advice = "Seek urgent medical evaluation for PEP. Clean wound immediately."
    elif score >= 40:
        bucket = "Moderate"
        advice = "Wash wound with soap & water; seek medical advice for PEP evaluation."
    else:
        bucket = "Low"
        advice = "Clean wound thoroughly; monitor and consult if symptoms or uncertainty."

    return jsonify({
        "risk_score": round(score, 2),
        "bucket": bucket,
        "advice": advice
    }), 200

@app.get("/")
def health():
    return jsonify({"status": "ok", "service": "rabiescare-backend"}), 200

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=True)
