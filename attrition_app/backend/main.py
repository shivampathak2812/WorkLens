from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
import joblib
import numpy as np
import pandas as pd
import csv
import os
from datetime import datetime

app = FastAPI(title="Employee Attrition Prediction API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

model    = joblib.load("model.pkl")
encoders = joblib.load("encoders.pkl")
all_features = joblib.load("features.pkl")

PREDICTIONS_FILE = os.path.join(os.path.dirname(__file__), "predictions.csv")

def init_csv():
    if not os.path.exists(PREDICTIONS_FILE):
        with open(PREDICTIONS_FILE, "w", newline="") as f:
            writer = csv.writer(f)
            writer.writerow([
                "prediction_id", "timestamp",
                "StockOptionLevel", "JobLevel", "MaritalStatus",
                "JobSatisfaction", "WorkLifeBalance", "JobInvolvement",
                "EnvironmentSatisfaction", "YearsWithCurrManager", "Education",
                "BusinessTravel", "RelationshipSatisfaction", "YearsInCurrentRole",
                "EducationField", "TrainingTimesLastYear", "TotalWorkingYears",
                "prediction", "probability", "risk_level", "actual_outcome"
            ])
    else:
        # Check if header exists, if not rewrite with header
        with open(PREDICTIONS_FILE, "r") as f:
            first_line = f.readline()
        if "prediction_id" not in first_line:
            with open(PREDICTIONS_FILE, "r") as f:
                data = f.read()
            with open(PREDICTIONS_FILE, "w", newline="") as f:
                writer = csv.writer(f)
                writer.writerow([
                    "prediction_id", "timestamp",
                    "StockOptionLevel", "JobLevel", "MaritalStatus",
                    "JobSatisfaction", "WorkLifeBalance", "JobInvolvement",
                    "EnvironmentSatisfaction", "YearsWithCurrManager", "Education",
                    "BusinessTravel", "RelationshipSatisfaction", "YearsInCurrentRole",
                    "EducationField", "TrainingTimesLastYear", "TotalWorkingYears",
                    "prediction", "probability", "risk_level", "actual_outcome"
                ])
                f.write(data)

class EmployeeData(BaseModel):
    Age: Optional[int] = 30
    BusinessTravel: str = "Travel_Rarely"
    DailyRate: Optional[int] = 800
    Department: Optional[str] = "Research & Development"
    DistanceFromHome: Optional[int] = 5
    Education: int = 3
    EducationField: str = "Life Sciences"
    EnvironmentSatisfaction: int = 3
    Gender: Optional[str] = "Male"
    HourlyRate: Optional[int] = 65
    JobInvolvement: int = 3
    JobLevel: int = 2
    JobRole: Optional[str] = "Research Scientist"
    JobSatisfaction: int = 3
    MaritalStatus: str = "Single"
    MonthlyIncome: Optional[int] = 5000
    MonthlyRate: Optional[int] = 14000
    NumCompaniesWorked: Optional[int] = 2
    OverTime: Optional[str] = "No"
    PercentSalaryHike: Optional[int] = 13
    PerformanceRating: Optional[int] = 3
    RelationshipSatisfaction: int = 3
    StockOptionLevel: int = 1
    TotalWorkingYears: int = 8
    TrainingTimesLastYear: int = 3
    WorkLifeBalance: int = 3
    YearsAtCompany: Optional[int] = 5
    YearsInCurrentRole: int = 3
    YearsSinceLastPromotion: Optional[int] = 1
    YearsWithCurrManager: int = 3

class ActualOutcome(BaseModel):
    outcome: bool

@app.get("/")
def root():
    return {"status": "ok"}

@app.post("/predict")
def predict(data: EmployeeData):
    input_dict = data.dict()

    # encode ALL string columns — use encoder if available, else 0
    for col in list(input_dict.keys()):
        if isinstance(input_dict[col], str):
            if col in encoders:
                try:
                    input_dict[col] = int(encoders[col].transform([input_dict[col]])[0])
                except:
                    input_dict[col] = 0
            else:
                input_dict[col] = 0

    full_input = {f: 0 for f in all_features}
    for k, v in input_dict.items():
        if k in full_input:
            full_input[k] = v

    df_input = pd.DataFrame([full_input])[all_features]
    prob = model.predict_proba(df_input)[0][1]
    prediction = "Yes" if prob >= 0.5 else "No"
    if prob < 0.4:
        risk_level = "Low"
    elif prob < 0.6:
        risk_level = "Medium"
    else:
        risk_level = "High"

# Sync prediction with risk
    prediction = "No" if risk_level == "Low" else "Yes"
    pred_id = "PRED-" + datetime.now().strftime("%Y%m%d%H%M%S%f")

    raw = data.dict()
    with open(PREDICTIONS_FILE, "a", newline="") as f:
        writer = csv.writer(f)
        writer.writerow([
            pred_id, datetime.now().isoformat(),
            raw["StockOptionLevel"], raw["JobLevel"], raw["MaritalStatus"],
            raw["JobSatisfaction"], raw["WorkLifeBalance"], raw["JobInvolvement"],
            raw["EnvironmentSatisfaction"], raw["YearsWithCurrManager"], raw["Education"],
            raw["BusinessTravel"], raw["RelationshipSatisfaction"], raw["YearsInCurrentRole"],
            raw["EducationField"], raw["TrainingTimesLastYear"], raw["TotalWorkingYears"],
            prediction, round(float(prob), 4), risk_level, ""
        ])

    return {
        "prediction_id": pred_id,
        "prediction": prediction,
        "probability": round(float(prob), 4),
        "risk_level": risk_level,
    }

@app.get("/predictions")
def get_predictions():
    if not os.path.exists(PREDICTIONS_FILE):
        return {"predictions": [], "metrics": None}

    df = pd.read_csv(PREDICTIONS_FILE)
    df["emp_id"] = ["EMP-" + str(i+1).zfill(3) for i in range(len(df))]

    # add actual_outcome col if missing (old CSV compatibility)
    if "actual_outcome" not in df.columns:
        df["actual_outcome"] = ""

    def parse_outcome(val):
        if pd.isna(val) or str(val).strip() == "":
            return None
        s = str(val).lower().strip()
        if s in ("true", "1"):
            return True
        if s in ("false", "0"):
            return False
        return None

    df["actual_outcome"] = df["actual_outcome"].apply(parse_outcome)

    def clean_val(v):
        if v is None:
            return None
        try:
            if pd.isna(v):
                return None
        except:
            pass
        return v

    records = df.to_dict(orient="records")
    predictions = [{k: clean_val(v) for k, v in row.items()} for row in records]

    evaluated = df[df["actual_outcome"].notna()]
    metrics = None
    if len(evaluated) > 0:
        correct = sum(
            (row["prediction"] == "Yes") == row["actual_outcome"]
            for _, row in evaluated.iterrows()
        )
        tp = sum((row["prediction"] == "Yes") and row["actual_outcome"] for _, row in evaluated.iterrows())
        fp = sum((row["prediction"] == "Yes") and not row["actual_outcome"] for _, row in evaluated.iterrows())
        fn = sum((row["prediction"] == "No") and row["actual_outcome"] for _, row in evaluated.iterrows())
        n = len(evaluated)
        metrics = {
            "accuracy": round(correct / n, 3),
            "precision": round(tp / (tp + fp), 3) if (tp + fp) > 0 else 0,
            "recall": round(tp / (tp + fn), 3) if (tp + fn) > 0 else 0,
        }

    return {"predictions": predictions, "metrics": metrics}

@app.post("/outcome/{prediction_id}")
def update_outcome(prediction_id: str, data: ActualOutcome):
    if not os.path.exists(PREDICTIONS_FILE):
        return {"error": "No predictions file"}
    df = pd.read_csv(PREDICTIONS_FILE)
    if "actual_outcome" not in df.columns:
        df["actual_outcome"] = ""
    if "prediction_id" not in df.columns:
        return {"error": "prediction_id column missing"}
    df["prediction_id"] = df["prediction_id"].astype(str).str.strip()
    mask = df["prediction_id"] == str(prediction_id).strip()
    if not mask.any():
        return {"error": "ID not found"}
    df.loc[mask, "actual_outcome"] = data.outcome
    df.to_csv(PREDICTIONS_FILE, index=False)
    return {"status": "updated"}