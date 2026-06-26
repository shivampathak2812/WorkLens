# 🔍 WorkLens: Employee Attrition Prediction & HR Analytics Dashboard

WorkLens is a full-stack predictive web application designed to help HR departments forecast employee attrition and manage talent risk. By leveraging an optimized Machine Learning model (XGBoost) and a sleek glassmorphic dashboard, WorkLens provides organizations with actionable, data-driven insights to retain high-value employees.

---

## 📁 Workspace Architecture

The workspace is structured into a backend API powered by **FastAPI** and a modern frontend interface powered by **React (Vite)**:

```text
WorkLens/
├── attrition_app/             # Backend Machine Learning API
│   ├── backend/
│   │   ├── main.py            # FastAPI app with prediction & outcome endpoints
│   │   ├── compare_models.py  # Model validation & benchmarking script
│   │   ├── model.pkl          # Serialized XGBoost model binary
│   │   ├── encoders.pkl       # Label encoders for categorical variables
│   │   ├── features.pkl       # Feature name structure
│   │   ├── dataset.csv        # IBM HR Attrition dataset used for training
│   │   ├── predictions.csv    # Prediction history log & actual outcome feedback
│   │   └── requirements.txt   # Python dependencies
│   └── README.md              # Backend description
│
├── frontend/                  # React Single Page Application (SPA)
│   ├── src/
│   │   ├── App.jsx            # Form wizard interface & navigation
│   │   ├── App.css            # Wizard page styling
│   │   ├── index.css          # Global styling tokens & modern variables
│   │   ├── main.jsx           # Vite application entry point
│   │   └── component/
│   │       ├── Dashboard.jsx  # Recharts analytics charts & prediction history table
│   │       └── Dashboard.css  # Dashboard layout and component styles
│   ├── package.json           # Frontend package dependencies & scripts
│   ├── vite.config.js         # Vite builder setup
│   └── README.md              # Frontend instructions
└── package.json               # Top-level packages
```

---

## ✨ Features

- 🤖 **Predictive AI Engine**: Integrates an optimized XGBoost Classifier trained on the IBM HR Attrition dataset, scoring employee attrition risk levels based on 15 core parameters.
- 📊 **Real-time Analytics Dashboard**: Visually displays attrition patterns by department, risk distributions, and trend lines over time using interactive `Recharts` components.
- ⚙️ **Configurable HR Alerts**: Features a dynamic slider to adjust the attrition alert threshold. When the attrition rate crosses this limit, a high-priority banner is shown.
- 🎨 **Adaptive Color Selection**: Allows HR managers to customize the colors mapped to Low, Medium, and High risk categories directly from the interface.
- 📋 **Historical Prediction Logs**: Keeps track of all evaluated employee profiles, with options to mark actual retention outcomes (True/False) to update model evaluation metrics.
- ⚡ **Wizard Form Interface**: A multi-step form structured logically across:
  1. **Personal Info**: Age, gender, marital status, distance from home.
  2. **Job Details**: Department, role, job level, travel frequency, overtime.
  3. **Education & Experience**: Level, education field, total working years, previous companies.
  4. **Salary & Finance**: Monthly income, daily/hourly rates, stock options, hike percentage.
  5. **Satisfaction & Performance**: Job involvement, relationship, work-life balance, environment satisfaction.
  6. **Company Tenure**: Years at company, current role, years with current manager, years since promotion.

---

## 🚀 Getting Started

### Prerequisites
- **Python**: version `3.9` or higher
- **Node.js**: version `18.0` or higher & **npm**

### Step 1: Start the Backend Service
Navigate to the backend directory, install the required packages, and run the FastAPI server:
```bash
cd attrition_app/backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```
- **API URL**: [http://localhost:8000](http://localhost:8000)
- **Interactive Documentation (Swagger)**: [http://localhost:8000/docs](http://localhost:8000/docs)

### Step 2: Start the Frontend Interface
In a separate terminal, navigate to the frontend directory, install npm packages, and launch the development server:
```bash
cd frontend
npm install
npm run dev
```
- **App URL**: [http://localhost:5173](http://localhost:5173)

---

## 📡 API Reference

The backend communicates via these JSON REST endpoints:

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| **GET** | `/` | API health check status |
| **POST** | `/predict` | Predicts attrition risk and probability for a given employee profile |
| **GET** | `/predictions` | Returns all prediction history records and overall metrics (accuracy, precision, recall) |
| **POST** | `/outcome/{prediction_id}` | Updates a prediction record with its actual outcome (stayed/left) to calculate accuracy |

---

## 📈 ML Model Performance

The XGBoost model is pre-trained and serialized:
- **Algorithm**: XGBoost (Extreme Gradient Boosting)
- **Feature Selection**: Top 15 most important features (including `OverTime`, `StockOptionLevel`, `MaritalStatus`, `JobSatisfaction`, `WorkLifeBalance`)
- **Cross-Validation F1-Score**: `91%`
- **Generalization Test Accuracy**: `83%`
