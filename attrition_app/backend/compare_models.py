import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split, StratifiedKFold, cross_val_score
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import classification_report, accuracy_score, f1_score, precision_score, recall_score, roc_auc_score
from sklearn.model_selection import RandomizedSearchCV
from imblearn.over_sampling import SMOTE
from xgboost import XGBClassifier
import joblib
import warnings
warnings.filterwarnings("ignore")

df = pd.read_csv("dataset.csv")
df.drop(["EmployeeCount", "EmployeeNumber", "Over18", "StandardHours"], axis=1, inplace=True)
df["Attrition"] = df["Attrition"].map({"Yes": 1, "No": 0})

cat_cols = df.select_dtypes(include="object").columns.tolist()
encoders = {}
for col in cat_cols:
    le = LabelEncoder()
    df[col] = le.fit_transform(df[col])
    encoders[col] = le

X = df.drop("Attrition", axis=1)
y = df["Attrition"]

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)

smote = SMOTE(random_state=42)
X_train_bal, y_train_bal = smote.fit_resample(X_train, y_train)

def evaluate(name, model, X_tr, y_tr, X_te, y_te):
    model.fit(X_tr, y_tr)
    y_pred = model.predict(X_te)
    y_prob = model.predict_proba(X_te)[:, 1]
    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
    cv_f1 = cross_val_score(model, X_tr, y_tr, cv=cv, scoring="f1").mean()
    return {
        "Model": name,
        "Accuracy": round(accuracy_score(y_te, y_pred), 4),
        "Precision (Yes)": round(precision_score(y_te, y_pred), 4),
        "Recall (Yes)": round(recall_score(y_te, y_pred), 4),
        "F1 (Yes)": round(f1_score(y_te, y_pred), 4),
        "ROC-AUC": round(roc_auc_score(y_te, y_prob), 4),
        "CV F1 (Generalization)": round(cv_f1, 4),
    }, model, y_pred

results = []

# 1. Base Random Forest
print("Training Base RF...")
r1, m1, p1 = evaluate(
    "Random Forest (Base)",
    RandomForestClassifier(n_estimators=100, random_state=42),
    X_train, y_train, X_test, y_test
)
results.append(r1)

# 2. Optimized Random Forest (SMOTE + tuned)
print("Training Optimized RF...")
rf_params = {
    "n_estimators": [200, 300],
    "max_depth": [6, 8, 10],
    "min_samples_split": [2, 5],
    "min_samples_leaf": [1, 2],
    "class_weight": ["balanced"]
}
rf_search = RandomizedSearchCV(
    RandomForestClassifier(random_state=42),
    rf_params, n_iter=10, cv=3, scoring="f1", random_state=42, n_jobs=-1
)
rf_search.fit(X_train_bal, y_train_bal)
r2, m2, p2 = evaluate(
    "Random Forest (Optimized)",
    rf_search.best_estimator_,
    X_train_bal, y_train_bal, X_test, y_test
)
results.append(r2)

# 3. Base XGBoost
print("Training Base XGBoost...")
r3, m3, p3 = evaluate(
    "XGBoost (Base)",
    XGBClassifier(random_state=42, eval_metric="logloss"),
    X_train, y_train, X_test, y_test
)
results.append(r3)

# 4. Optimized XGBoost (SMOTE + tuned)
print("Training Optimized XGBoost...")
xgb_params = {
    "n_estimators": [200, 300],
    "max_depth": [3, 4, 5],
    "learning_rate": [0.03, 0.05, 0.1],
    "subsample": [0.7, 0.8],
    "colsample_bytree": [0.7, 0.8],
}
xgb_search = RandomizedSearchCV(
    XGBClassifier(random_state=42, eval_metric="logloss"),
    xgb_params, n_iter=10, cv=3, scoring="f1", random_state=42, n_jobs=-1
)
xgb_search.fit(X_train_bal, y_train_bal)
r4, m4, p4 = evaluate(
    "XGBoost (Optimized)",
    xgb_search.best_estimator_,
    X_train_bal, y_train_bal, X_test, y_test
)
results.append(r4)

# Print comparison table
df_results = pd.DataFrame(results)
print("\n" + "="*90)
print("MODEL COMPARISON REPORT")
print("="*90)
print(df_results.to_string(index=False))
print("="*90)

# Best model
best_idx = df_results["F1 (Yes)"].idxmax()
best = df_results.iloc[best_idx]
print(f"\nBEST MODEL: {best['Model']} | F1={best['F1 (Yes)']} | ROC-AUC={best['ROC-AUC']}")

# Save best model
best_models = [m1, m2, m3, m4]
joblib.dump(best_models[best_idx], "model.pkl")
joblib.dump(encoders, "encoders.pkl")
joblib.dump(list(X.columns), "features.pkl")
print("Best model saved.")

# Save CSV report
df_results.to_csv("model_comparison.csv", index=False)
print("Report saved: model_comparison.csv")
