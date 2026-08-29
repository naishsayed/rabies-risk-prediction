# 🩺 RabiesCare — Rabies Risk Prediction Platform

RabiesCare is a full-stack healthcare application designed to provide an **educational risk assessment for potential rabies exposure**. The platform combines a React-based frontend, Flask backend, machine-learning prediction pipeline, user authentication, and database management into a single application.

> **Disclaimer:** RabiesCare is an educational/software project and is **not a medical diagnostic tool**. Its predictions are based on a machine-learning model trained on synthetically generated data and should not replace professional medical evaluation.

---

## ✨ Features

### 👤 User Authentication

* User registration and login
* Secure password hashing
* JWT-based authentication
* Protected user profile endpoint
* Logout functionality
* Password reset workflow with time-limited reset tokens
* Email-based password reset support

### 🧠 Rabies Risk Prediction

Users provide information related to a potential exposure, including:

* Location risk
* Animal type
* Bite severity
* Vaccination status
* PEP status
* Wound location
* Animal vaccination status
* Age
* Time since exposure

The backend processes these inputs through a trained machine-learning pipeline and returns:

* Risk score
* Risk category: **Low / Moderate / High**
* General guidance based on the calculated risk level

### 🌐 Full-Stack Architecture

* React frontend built with Vite
* Flask REST API backend
* Axios-based frontend/API communication
* CORS configuration for frontend-backend communication
* SQLAlchemy database integration
* JWT authentication

### 📊 Machine Learning Pipeline

* Synthetic dataset generation
* Data preprocessing using One-Hot Encoding and StandardScaler
* Gradient Boosting Regression model
* Train/test split for evaluation
* R² and Mean Absolute Error evaluation
* Saved model pipeline using Joblib
* Feature metadata generation

---

## 🛠️ Tech Stack

### Frontend

* React.js
* Vite
* Tailwind CSS
* React Router
* Axios
* Framer Motion
* React Hot Toast
* React Icons

### Backend

* Python
* Flask
* Flask-CORS
* Flask-SQLAlchemy
* Flask-JWT-Extended
* Flask-Mail
* ItsDangerous
* python-dotenv

### Database

* SQLite
* SQLAlchemy

### Machine Learning

* Scikit-learn
* Pandas
* NumPy
* Joblib
* Gradient Boosting Regressor

---

## 🏗️ Project Structure

```text
rabies-risk-prediction/
│
├── rabiescare-frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.cjs
│
└── rabiescare-backend/
    ├── data/
    ├── instance/
    ├── models/
    ├── app.py
    ├── config.py
    ├── models.py
    ├── train_model.py
    └── requirements.txt
```

---

# 🚀 Getting Started

## Prerequisites

Make sure you have installed:

* Python 3.10+
* Node.js 18+
* npm
* Git

---

# ⚙️ Backend Setup

Navigate to the backend:

```bash
cd rabiescare-backend
```

Create a virtual environment:

```bash
python -m venv .venv
```

### Windows

```bash
.venv\Scripts\activate
```

### macOS / Linux

```bash
source .venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

---

## 🔐 Environment Variables

Create a `.env` file inside `rabiescare-backend`.

Example:

```env
SECRET_KEY=your-secret-key
JWT_SECRET_KEY=your-jwt-secret-key

DATABASE_URI=sqlite:///rabiescare.db

FRONTEND_URL=http://127.0.0.1:5173

MAIL_SERVER=smtp.gmail.com
MAIL_PORT=587
MAIL_USE_TLS=true
MAIL_USE_SSL=false
MAIL_USERNAME=your-email@example.com
MAIL_PASSWORD=your-app-password
MAIL_DEFAULT_SENDER=your-email@example.com
```

> For security, never commit real credentials or secret keys to GitHub.

---

# 🤖 Train the Machine Learning Model

From the backend directory:

```bash
python train_model.py
```

By default, the training pipeline:

1. Generates a synthetic dataset.
2. Creates categorical and numerical features.
3. Splits the data into training and testing sets.
4. Applies preprocessing.
5. Trains a Gradient Boosting Regressor.
6. Evaluates the model using R² and MAE.
7. Saves the trained model using Joblib.
8. Saves feature metadata.

You can also specify the number of generated rows:

```bash
python train_model.py --rows 50000
```

The default training configuration generates **50,000 synthetic records**.

---

# ▶️ Run the Backend

After setting up the environment and training the model:

```bash
python app.py
```

The backend runs by default at:

```text
http://127.0.0.1:5000
```

You can verify the backend using:

```text
GET /
```

Expected response:

```json
{
  "status": "ok",
  "service": "rabiescare-backend"
}
```

---

# 💻 Frontend Setup

Open another terminal and navigate to the frontend:

```bash
cd rabiescare-frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

The frontend will typically be available at:

```text
http://localhost:5173
```

---

# 🔌 API Overview

## Authentication

### Register

```http
POST /signup
```

### Login

```http
POST /login
```

### Get Current User

```http
GET /me
```

Requires JWT authentication.

### Forgot Password

```http
POST /forgot-password
```

### Reset Password

```http
POST /reset-password
```

### Logout

```http
POST /logout
```

---

## 🧠 Prediction

### Generate Risk Prediction

```http
POST /predict
```

Example request:

```json
{
  "Location_Risk": "High",
  "Animal_Type": "Dog",
  "Bite_Severity": "Deep Bite",
  "Vaccination_Status": "Unvaccinated",
  "PEP": "Not Taken",
  "Wound_Location": "Hand",
  "Animal_Vaccination": "Unknown",
  "Age": 25,
  "Time_Since_Exposure": 8
}
```

Example response:

```json
{
  "risk_score": 72.45,
  "bucket": "High",
  "advice": "Seek urgent medical evaluation for PEP. Clean wound immediately."
}
```

---

# 🧠 Machine Learning Approach

The prediction system uses a **Gradient Boosting Regressor**.

### Input Features

Categorical features:

```text
Location_Risk
Animal_Type
Bite_Severity
Vaccination_Status
PEP
Wound_Location
Animal_Vaccination
```

Numerical features:

```text
Age
Time_Since_Exposure
```

Categorical features are processed using **OneHotEncoder**, while numerical features are standardized using **StandardScaler** before being passed to the regression model.

The trained pipeline is saved using Joblib and loaded by the Flask backend for prediction.

---

# 🔒 Security & Backend Design

RabiesCare includes several backend security and application-design features:

* Password hashing using Werkzeug
* JWT-based authentication
* Protected API endpoints
* Environment-based configuration
* CORS configuration
* Input validation
* Time-limited password reset tokens
* Database constraints for unique usernames and email addresses

---

# 📌 Current Limitations

* The machine-learning model is trained on **synthetically generated data**.
* The prediction system is intended for **educational purposes only**.
* The application has not been clinically validated.
* Medical decisions should always be made with qualified healthcare professionals.
* Production deployment would require additional security, monitoring, testing, and infrastructure configuration.

---

# 🔮 Future Improvements

Potential future improvements include:

* Integration with validated clinical datasets
* More extensive model evaluation
* Model explainability
* Improved prediction confidence reporting
* Production database deployment
* Cloud deployment
* Automated testing
* Enhanced healthcare information resources
* Improved accessibility and mobile responsiveness

---

## 👨‍💻 Author

**Naish Sayed**

GitHub:
https://github.com/naishsayed

Project Repository:
https://github.com/naishsayed/rabies-risk-prediction

---

## ⚠️ Medical Disclaimer

RabiesCare is a software and machine-learning project created for educational and development purposes.

**It does not provide medical diagnosis or professional medical advice.**

If you have experienced a possible rabies exposure, seek immediate medical attention from a qualified healthcare professional. Do not delay professional treatment based on this application's output.
