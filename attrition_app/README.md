# 🤖 WorkLens: Machine Learning Backend & API

This subdirectory contains the machine learning components and FastAPI service that drives the WorkLens employee attrition prediction.

## 📁 Backend Directory Structure

```text
backend/
├── main.py            # FastAPI Application & endpoint handlers
├── compare_models.py  # Model training & benchmarking script
├── model.pkl          # Trained XGBoost classifier
├── encoders.pkl       # LabelEncoder mapping for categorical columns
├── features.pkl       # Serialized list of feature names used by the model
├── dataset.csv        # IBM HR Attrition dataset (training data)
├── predictions.csv    # Live database of prediction inputs, scores, and actual outcomes
└── requirements.txt   # Python packages (FastAPI, uvicorn, scikit-learn, xgboost, pandas, joblib)
```

## ⚙️ How to Run the Backend API

1. Ensure you have **Python 3.9+** installed.
2. Navigate to this directory and install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Run the development server with hot-reload enabled:
   ```bash
   uvicorn main:app --reload --port 8000
   ```
4. Confirm health check at: [http://localhost:8000](http://localhost:8000)
5. Explore and test endpoints using the interactive Swagger UI docs: [http://localhost:8000/docs](http://localhost:8000/docs)

---

## 📈 Machine Learning Model & Pipeline

- **Algorithm**: Optimized XGBoost Classifier.
- **Data Source**: IBM HR Analytics Attrition & Performance Dataset.
- **Categorical Encoding**: Label encoders serialized in `encoders.pkl` to process categorical inputs (e.g. `Department`, `BusinessTravel`, `MaritalStatus`) into model-compatible integer formats.
- **Metrics**:
  - Cross-Validation F1-score: **91%**
  - Out-of-Sample Test Accuracy: **83%**
- **Model Comparison**:
  - Run `python compare_models.py` to evaluate alternative classifiers (RandomForest, LogisticRegression, GradientBoosting) and generate `model_comparison.csv` benchmarks.

---

## 📡 API Core Endpoints

### 1. Predict Attrition Risk
* **URL**: `/predict`
* **Method**: `POST`
* **Request Body**: `EmployeeData` JSON object representing 30 employee metrics.
* **Response**:
  ```json
  {
    "prediction_id": "PRED-20260626...",
    "prediction": "Yes",
    "probability": 0.675,
    "risk_level": "High"
  }
  ```

### 2. Retrieve Predictions & Metrics
* **URL**: `/predictions`
* **Method**: `GET`
* **Response**: Array of predictions logged to `predictions.csv` along with dynamic overall model metrics (`accuracy`, `precision`, `recall`) generated on records with actual outcomes.

### 3. Record Actual Outcome
* **URL**: `/outcome/{prediction_id}`
* **Method**: `POST`
* **Request Body**: `{"outcome": true}` (meaning employee did leave) or `{"outcome": false}` (meaning employee stayed). Updates the record in `predictions.csv` to calculate evaluation metrics.
