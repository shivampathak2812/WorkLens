import { useState, useEffect } from "react";
import Dashboard from "./component/Dashboard";

const initialForm = {
  Age: 30, BusinessTravel: "Travel_Rarely", DailyRate: 800,
  Department: "Research & Development", DistanceFromHome: 5,
  Education: 3, EducationField: "Life Sciences", EnvironmentSatisfaction: 3,
  Gender: "Male", HourlyRate: 65, JobInvolvement: 3, JobLevel: 2,
  JobRole: "Research Scientist", JobSatisfaction: 3, MaritalStatus: "Single",
  MonthlyIncome: 5000, MonthlyRate: 14000, NumCompaniesWorked: 2,
  OverTime: "No", PercentSalaryHike: 13, PerformanceRating: 3,
  RelationshipSatisfaction: 3, StockOptionLevel: 1, TotalWorkingYears: 8,
  TrainingTimesLastYear: 3, WorkLifeBalance: 3, YearsAtCompany: 5,
  YearsInCurrentRole: 3, YearsSinceLastPromotion: 1, YearsWithCurrManager: 3,
};

const selectOptions = {
  BusinessTravel: ["Non-Travel", "Travel_Rarely", "Travel_Frequently"],
  Department: ["Human Resources", "Research & Development", "Sales"],
  EducationField: ["Life Sciences", "Medical", "Marketing", "Technical Degree", "Human Resources", "Other"],
  Gender: ["Male", "Female"],
  JobRole: ["Healthcare Representative", "Human Resources", "Laboratory Technician", "Manager", "Manufacturing Director", "Research Director", "Research Scientist", "Sales Executive", "Sales Representative"],
  MaritalStatus: ["Single", "Married", "Divorced"],
  OverTime: ["Yes", "No"],
};

const STEPS = [
  {
    id: "personal",
    title: "Personal Info",
    emoji: "👤",
    desc: "Basic details about the employee",
    fields: [
      { key: "Age", label: "Age", hint: "Employee's age in years", type: "number", min: 18, max: 60 },
      { key: "Gender", label: "Gender", hint: "Male or Female", type: "select" },
      { key: "MaritalStatus", label: "Marital Status", hint: "Single / Married / Divorced", type: "select" },
      { key: "DistanceFromHome", label: "Distance from Home (km)", hint: "How far does employee live from office", type: "number", min: 1, max: 100 },
    ],
  },
  {
    id: "job",
    title: "Job Details",
    emoji: "💼",
    desc: "Role, department and work behavior",
    fields: [
      { key: "Department", label: "Department", hint: "Which department employee works in", type: "select" },
      { key: "JobRole", label: "Job Role", hint: "Employee's specific role", type: "select" },
      { key: "JobLevel", label: "Job Level", hint: "1 = Entry level → 5 = Senior/Director", type: "rating", max: 5 },
      { key: "BusinessTravel", label: "Business Travel", hint: "How frequently employee travels for work", type: "select" },
      { key: "OverTime", label: "Does Overtime?", hint: "Yes if employee regularly works overtime", type: "select" },
    ],
  },
  {
    id: "education",
    title: "Education & Experience",
    emoji: "🎓",
    desc: "Background and career history",
    fields: [
      { key: "Education", label: "Education Level", hint: "1=Below College  2=College  3=Bachelor  4=Master  5=Doctor", type: "rating", max: 5 },
      { key: "EducationField", label: "Education Field", hint: "What subject did they study", type: "select" },
      { key: "TotalWorkingYears", label: "Total Working Years", hint: "Total years of career experience", type: "number", min: 0, max: 40 },
      { key: "NumCompaniesWorked", label: "Companies Worked At", hint: "How many companies before this one", type: "number", min: 0, max: 15 },
      { key: "TrainingTimesLastYear", label: "Trainings Last Year", hint: "Number of training sessions attended", type: "number", min: 0, max: 10 },
    ],
  },
  {
    id: "salary",
    title: "Salary & Finance",
    emoji: "💰",
    desc: "Compensation details",
    fields: [
      { key: "MonthlyIncome", label: "Monthly Income ($)", hint: "Employee's monthly salary", type: "number", min: 1000, max: 50000 },
      { key: "DailyRate", label: "Daily Rate ($)", hint: "Daily billing/pay rate", type: "number", min: 100, max: 1500 },
      { key: "HourlyRate", label: "Hourly Rate ($)", hint: "Hourly pay rate", type: "number", min: 10, max: 200 },
      { key: "MonthlyRate", label: "Monthly Rate ($)", hint: "Monthly pay rate (different from income)", type: "number", min: 2000, max: 30000 },
      { key: "PercentSalaryHike", label: "Last Salary Hike (%)", hint: "Percentage increase in last appraisal", type: "number", min: 0, max: 50 },
      { key: "StockOptionLevel", label: "Stock Options", hint: "0=None  1=Low  2=Medium  3=High", type: "rating", max: 3 },
    ],
  },
  {
    id: "satisfaction",
    title: "Satisfaction & Performance",
    emoji: "⭐",
    desc: "How happy and engaged is the employee (all rated 1–4)",
    fields: [
      { key: "JobSatisfaction", label: "Job Satisfaction", hint: "1=Low  2=Medium  3=High  4=Very High", type: "rating", max: 4 },
      { key: "EnvironmentSatisfaction", label: "Environment Satisfaction", hint: "Office/work environment rating", type: "rating", max: 4 },
      { key: "RelationshipSatisfaction", label: "Relationship with Colleagues", hint: "Team relationship quality", type: "rating", max: 4 },
      { key: "WorkLifeBalance", label: "Work-Life Balance", hint: "1=Bad  2=Good  3=Better  4=Best", type: "rating", max: 4 },
      { key: "JobInvolvement", label: "Job Involvement", hint: "How engaged in their work", type: "rating", max: 4 },
      { key: "PerformanceRating", label: "Performance Rating", hint: "3=Excellent  4=Outstanding", type: "rating", max: 4 },
    ],
  },
  {
    id: "tenure",
    title: "Company Tenure",
    emoji: "📅",
    desc: "How long employee has been at this company",
    fields: [
      { key: "YearsAtCompany", label: "Years at Company", hint: "Total years with current employer", type: "number", min: 0, max: 40 },
      { key: "YearsInCurrentRole", label: "Years in Current Role", hint: "How long in this specific role", type: "number", min: 0, max: 20 },
      { key: "YearsSinceLastPromotion", label: "Years Since Last Promotion", hint: "Higher = promotion overdue = risk factor", type: "number", min: 0, max: 15 },
      { key: "YearsWithCurrManager", label: "Years with Current Manager", hint: "Stability with manager", type: "number", min: 0, max: 20 },
    ],
  },
];

function RiskBadge({ risk }) {
  const styles = {
    Low: { bg: "var(--badge-low-bg)", color: "var(--badge-low)", label: "Low Risk" },
    Medium: { bg: "var(--badge-med-bg)", color: "var(--badge-med)", label: "Medium Risk" },
    High: { bg: "var(--badge-high-bg)", color: "var(--badge-high)", label: "High Risk" },
  };
  const s = styles[risk] || styles.Low;
  return (
    <span style={{ background: s.bg, color: s.color, padding: "4px 12px", borderRadius: 20, fontSize: 12, fontWeight: 700 }}>
      {s.label}
    </span>
  );
}

function StatCard({ label, value, accent }) {
  return (
    <div style={{ background: "var(--card-bg)", border: "1px solid var(--border)", borderRadius: 12, padding: "18px 20px", flex: 1, minWidth: 120 }}>
      <div style={{ fontSize: 26, fontWeight: 800, color: accent || "var(--accent)", lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text)", marginTop: 4 }}>{label}</div>
    </div>
  );
}

function RatingInput({ value, max, onChange }) {
  return (
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
      {Array.from({ length: max }, (_, i) => i + 1).map(n => (
        <button key={n} onClick={() => onChange(n)} style={{
          width: 40, height: 40, borderRadius: 8, border: "2px solid",
          borderColor: value === n ? "var(--accent)" : "var(--input-border)",
          background: value === n ? "var(--accent)" : "var(--input-bg)",
          color: value === n ? "#fff" : "var(--text-muted)",
          fontWeight: 700, fontSize: 15, cursor: "pointer", transition: "all 0.15s"
        }}>{n}</button>
      ))}
    </div>
  );
}

function FieldInput({ field, value, onChange }) {
  const inputStyle = {
    width: "100%", padding: "10px 12px", background: "var(--input-bg)",
    border: "1px solid var(--input-border)", borderRadius: 8,
    color: "var(--text)", fontSize: 14, boxSizing: "border-box"
  };

  return (
    <div style={{ marginBottom: 20 }}>
      <label style={{ display: "block", fontSize: 13, fontWeight: 700, color: "var(--text)", marginBottom: 4 }}>
        {field.label}
      </label>
      <div style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 8 }}>{field.hint}</div>
      {field.type === "select" ? (
        <select value={value} onChange={e => onChange(e.target.value)} style={inputStyle}>
          {selectOptions[field.key].map(o => <option key={o}>{o}</option>)}
        </select>
      ) : field.type === "text" ? (
        <input type="text" value={value} onChange={e => onChange(e.target.value)} placeholder={field.hint} style={inputStyle} />
      ) : field.type === "rating" ? (
        <RatingInput value={value} max={field.max} onChange={onChange} />
      ) : (
        <input type="number" value={value === 0 ? "" : value} min={field.min} max={field.max}
          onChange={e => onChange(e.target.value === "" ? 0 : parseInt(e.target.value, 10) || parseFloat(e.target.value) || 0)} style={inputStyle} />
      )}
    </div>
  );
}

export default function App() {
  const [dark, setDark] = useState(true);
  const [tab, setTab] = useState("predict");
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(initialForm);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [predictions, setPredictions] = useState([]);
  const [metrics, setMetrics] = useState(null);

  const theme = dark ? {
    "--bg": "#0f1117", "--bg2": "#161b22", "--card-bg": "#1c2230",
    "--border": "#2d3748", "--text": "#e2e8f0", "--text-muted": "#718096",
    "--accent": "#7c6af7", "--input-bg": "#252d3a", "--input-border": "#3a4557",
    "--badge-low": "#48bb78", "--badge-low-bg": "#1a3330",
    "--badge-med": "#f6ad55", "--badge-med-bg": "#3d2a10",
    "--badge-high": "#fc8181", "--badge-high-bg": "#3d1a1a",
    "--shadow": "0 4px 24px rgba(0,0,0,0.4)",
  } : {
    "--bg": "#f0f4f8", "--bg2": "#ffffff", "--card-bg": "#ffffff",
    "--border": "#e2e8f0", "--text": "#1a202c", "--text-muted": "#718096",
    "--accent": "#5a4fcf", "--input-bg": "#f7fafc", "--input-border": "#cbd5e0",
    "--badge-low": "#276749", "--badge-low-bg": "#c6f6d5",
    "--badge-med": "#c05621", "--badge-med-bg": "#feebc8",
    "--badge-high": "#c53030", "--badge-high-bg": "#fed7d7",
    "--shadow": "0 4px 24px rgba(0,0,0,0.08)",
  };

  useEffect(() => { fetchPredictions(); }, []);

  const fetchPredictions = async () => {
    try {
      const r = await fetch("http://localhost:8000/predictions");
      const d = await r.json();
      setPredictions(d.predictions || []);
      setMetrics(d.metrics || null);
    } catch {}
  };

  const handleChange = (key, val) => setForm(f => ({ ...f, [key]: val }));

  const handlePredict = async () => {
    setLoading(true); setError(""); setResult(null);
    try {
      const r = await fetch("http://localhost:8000/predict", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const d = await r.json();
      if (d.error) setError(d.error);
      else { setResult(d); fetchPredictions(); }
    } catch { setError("Backend not reachable. Start uvicorn."); }
    setLoading(false);
  };

  const handleOutcome = async (id, outcome) => {
    try {
      await fetch(`http://localhost:8000/outcome/${id}`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ outcome }),
      });
      // Force refresh
      const r = await fetch("http://localhost:8000/predictions");
      const d = await r.json();
      setPredictions([...(d.predictions || [])]);
      setMetrics(d.metrics || null);
    } catch {}
  };

  const handlePDF = () => {
    const w = window.open("", "_blank");
    w.document.write(`<html><head><title>Attrition Report</title><style>
      body{font-family:Arial;padding:40px;color:#1a202c}h1{color:#5a4fcf;border-bottom:2px solid #5a4fcf;padding-bottom:8px}
      .row{display:flex;gap:20px;margin:6px 0}.label{color:#718096;min-width:200px;font-size:13px}.value{font-weight:600;font-size:13px}
      .badge{display:inline-block;padding:4px 14px;border-radius:20px;font-weight:700;font-size:13px}
      .Low{background:#c6f6d5;color:#276749}.Medium{background:#feebc8;color:#c05621}.High{background:#fed7d7;color:#c53030}
    </style></head><body>
      <h1>Employee Attrition Risk Report</h1>
      <p style="color:#718096;font-size:13px">${new Date().toLocaleString()}</p>
      <div style="margin:20px 0;padding:16px;background:#f0f4ff;border-radius:8px">
        <div class="row"><span class="label">Prediction</span><span class="value">${result.prediction === "Yes" ? "⚠️ Likely to Leave" : "✅ Likely to Stay"}</span></div>
        <div class="row"><span class="label">Probability</span><span class="value">${(result.probability * 100).toFixed(1)}%</span></div>
        <div class="row"><span class="label">Risk Level</span><span class="value"><span class="badge ${result.risk_level}">${result.risk_level} Risk</span></span></div>
      </div>
      ${Object.entries(form).map(([k, v]) => `<div class="row"><span class="label">${k}</span><span class="value">${v}</span></div>`).join("")}
    </body></html>`);
    w.document.close(); w.print();
  };

  const currentStep = STEPS[step];
  const isLast = step === STEPS.length - 1;
  const riskCounts = predictions.reduce((acc, p) => { acc[p.risk_level] = (acc[p.risk_level] || 0) + 1; return acc; }, {});
  const withOutcome = predictions.filter(p => p.actual_outcome !== null && p.actual_outcome !== undefined);

  return (
    <div style={{ ...theme, minHeight: "100vh", background: "var(--bg)", color: "var(--text)", fontFamily: "'Inter',-apple-system,sans-serif" }}>
      {/* Header */}
      <div style={{ background: "var(--bg2)", borderBottom: "1px solid var(--border)", padding: "0 32px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 56, position: "sticky", top: 0, zIndex: 100, width: "100%", boxSizing: "border-box" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 22 }}>🧠</span>
          <span style={{ fontWeight: 800, fontSize: 16, color: "var(--accent)" }}>Worklens</span>
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          {[{ id: "predict", label: "⚡ Predict" }, { id: "monitor", label: "📊 Monitor" },{ id: "dashboard", label: "📈 Dashboard" }].map(t => (
            <button key={t.id} onClick={() => { setTab(t.id); setStep(0); setResult(null); }} style={{
              background: tab === t.id ? "var(--accent)" : "transparent",
              color: tab === t.id ? "#fff" : "var(--text-muted)",
              border: "1px solid", borderColor: tab === t.id ? "var(--accent)" : "var(--border)",
              borderRadius: 8, padding: "6px 16px", cursor: "pointer", fontWeight: 600, fontSize: 13
            }}>{t.label}</button>
          ))}
        </div>
        <button onClick={() => setDark(d => !d)} style={{
          background: "transparent", border: "1px solid var(--border)", borderRadius: 20,
          padding: "5px 14px", cursor: "pointer", fontSize: 13, fontWeight: 600, color: "var(--text)"
        }}>{dark ? "☀️ Light" : "🌙 Dark"}</button>
      </div>

      <div style={{ width: "100%", padding: "32px", boxSizing: "border-box" }}>

        {/* PREDICT TAB — WIZARD */}
        {tab === "predict" && !result && (
          <div style={{ maxWidth: 640, margin: "0 auto" }}>

            {/* Step progress */}
            <div style={{ display: "flex", gap: 6, marginBottom: 32, alignItems: "center" }}>
              {STEPS.map((s, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", flex: i < STEPS.length - 1 ? 1 : "none" }}>
                  <div onClick={() => i < step && setStep(i)} style={{
                    width: 32, height: 32, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
                    background: i < step ? "var(--accent)" : i === step ? "var(--accent)" : "var(--input-bg)",
                    border: "2px solid", borderColor: i <= step ? "var(--accent)" : "var(--border)",
                    color: i <= step ? "#fff" : "var(--text-muted)",
                    fontSize: i < step ? 14 : 13, fontWeight: 700,
                    cursor: i < step ? "pointer" : "default", flexShrink: 0
                  }}>
                    {i < step ? "✓" : i + 1}
                  </div>
                  {i < STEPS.length - 1 && (
                    <div style={{ flex: 1, height: 2, background: i < step ? "var(--accent)" : "var(--border)", marginLeft: 6 }} />
                  )}
                </div>
              ))}
            </div>

            {/* Step card */}
            <div style={{ background: "var(--card-bg)", border: "1px solid var(--border)", borderRadius: 16, padding: 32, boxShadow: "var(--shadow)" }}>
              <div style={{ fontSize: 28, marginBottom: 6 }}>{currentStep.emoji}</div>
              <div style={{ fontSize: 20, fontWeight: 800, marginBottom: 4 }}>{currentStep.title}</div>
              <div style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 28 }}>{currentStep.desc}</div>

              {currentStep.fields.map(field => (
                <FieldInput key={field.key} field={field} value={form[field.key]} onChange={v => handleChange(field.key, v)} />
              ))}

              {error && <div style={{ padding: "10px 14px", background: "var(--badge-high-bg)", color: "var(--badge-high)", borderRadius: 8, fontSize: 13, marginBottom: 16 }}>⚠️ {error}</div>}

              {/* Navigation */}
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8 }}>
                <button onClick={() => setStep(s => s - 1)} disabled={step === 0} style={{
                  padding: "10px 24px", background: "transparent", border: "1px solid var(--border)",
                  borderRadius: 8, color: step === 0 ? "var(--text-muted)" : "var(--text)",
                  cursor: step === 0 ? "not-allowed" : "pointer", fontWeight: 600, fontSize: 14
                }}>← Back</button>

                {isLast ? (
                  <button onClick={handlePredict} disabled={loading} style={{
                    padding: "10px 28px", background: loading ? "var(--input-bg)" : "var(--accent)",
                    border: "none", borderRadius: 8, color: loading ? "var(--text-muted)" : "#fff",
                    cursor: loading ? "not-allowed" : "pointer", fontWeight: 700, fontSize: 14,
                    boxShadow: loading ? "none" : "0 4px 14px rgba(124,106,247,0.4)"
                  }}>{loading ? "⏳ Analyzing..." : "⚡ Predict Risk"}</button>
                ) : (
                  <button onClick={() => setStep(s => s + 1)} style={{
                    padding: "10px 24px", background: "var(--accent)", border: "none",
                    borderRadius: 8, color: "#fff", cursor: "pointer", fontWeight: 700, fontSize: 14
                  }}>Next →</button>
                )}
              </div>
            </div>

            {/* Step label */}
            <div style={{ textAlign: "center", marginTop: 14, fontSize: 12, color: "var(--text-muted)" }}>
              Step {step + 1} of {STEPS.length} — {currentStep.title}
            </div>
          </div>
        )}

        {/* RESULT */}
        {tab === "predict" && result && (
          <div style={{ maxWidth: 600, margin: "0 auto" }}>
            <div style={{ background: "var(--card-bg)", border: "1px solid var(--border)", borderRadius: 16, padding: 32, boxShadow: "var(--shadow)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
                <div>
                  <div style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 6 }}>Attrition Prediction</div>
                  <div style={{ fontSize: 34, fontWeight: 900, color: result.prediction === "Yes" ? "var(--badge-high)" : "var(--badge-low)" }}>
                    {result.prediction === "Yes" ? "⚠️ Will Leave" : "✅ Will Stay"}
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <RiskBadge risk={result.risk_level} />
                  <div style={{ fontSize: 32, fontWeight: 800, color: "var(--accent)", marginTop: 8 }}>{(result.probability * 100).toFixed(1)}%</div>
                  <div style={{ fontSize: 11, color: "var(--text-muted)" }}>probability</div>
                </div>
              </div>

              <div style={{ height: 10, background: "var(--border)", borderRadius: 10, overflow: "hidden", marginBottom: 24 }}>
                <div style={{ height: "100%", width: `${result.probability * 100}%`, background: result.risk_level === "High" ? "var(--badge-high)" : result.risk_level === "Medium" ? "var(--badge-med)" : "var(--badge-low)", borderRadius: 10 }} />
              </div>

              {result.top_factors?.length > 0 && (
                <div style={{ marginBottom: 24 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: "var(--text-muted)", marginBottom: 10, textTransform: "uppercase", letterSpacing: 0.5 }}>Top Risk Factors</div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {result.top_factors.map((f, i) => (
                      <span key={i} style={{ background: "var(--input-bg)", border: "1px solid var(--border)", borderRadius: 6, padding: "4px 10px", fontSize: 12 }}>
                        {f.feature} <span style={{ color: "var(--accent)", fontWeight: 700 }}>{f.importance?.toFixed(3)}</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div style={{ display: "flex", gap: 10 }}>
                <button onClick={() => { setResult(null); setStep(0); }} style={{
                  flex: 1, padding: "10px", background: "transparent", border: "1px solid var(--border)",
                  borderRadius: 8, color: "var(--text)", cursor: "pointer", fontWeight: 600, fontSize: 13
                }}>← New Prediction</button>
                <button onClick={handlePDF} style={{
                  flex: 1, padding: "10px", background: "var(--input-bg)", border: "1px solid var(--border)",
                  borderRadius: 8, color: "var(--text)", cursor: "pointer", fontWeight: 600, fontSize: 13
                }}>📄 Download PDF</button>
              </div>
            </div>
          </div>
        )}
        {/* DASHBOARD TAB */}
        {tab === "dashboard" && <Dashboard />}
        {/* MONITOR TAB */}

        {tab === "monitor" && (
          <div>
            <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 4 }}>Model Monitor</h2>
            <p style={{ color: "var(--text-muted)", fontSize: 13, marginBottom: 20 }}>Track predictions and enter actual outcomes to measure accuracy.</p>

            <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 24 }}>
              <StatCard label="Total Predictions" value={predictions.length} />
              <StatCard label="High Risk" value={riskCounts.High || 0} accent="var(--badge-high)" />
              <StatCard label="Medium Risk" value={riskCounts.Medium || 0} accent="var(--badge-med)" />
              <StatCard label="Low Risk" value={riskCounts.Low || 0} accent="var(--badge-low)" />
            </div>

            {metrics && withOutcome.length > 0 && (
              <div style={{ background: "var(--card-bg)", border: "1px solid var(--border)", borderRadius: 14, padding: 20, marginBottom: 24 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: "var(--text-muted)", marginBottom: 14, textTransform: "uppercase" }}>Model Performance ({withOutcome.length} outcomes recorded)</div>
                <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                  <StatCard label="Accuracy" value={`${(metrics.accuracy * 100).toFixed(1)}%`} />
                  <StatCard label="Precision" value={`${(metrics.precision * 100).toFixed(1)}%`} />
                  <StatCard label="Recall" value={`${(metrics.recall * 100).toFixed(1)}%`} />
                </div>
              </div>
            )}

            {predictions.length === 0 ? (
              <div style={{ textAlign: "center", padding: "60px", color: "var(--text-muted)" }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>📭</div>
                <div style={{ fontWeight: 600 }}>No predictions yet</div>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {[...predictions].reverse().map((p, i) => (
                  <div key={i} style={{ background: "var(--card-bg)", border: "1px solid var(--border)", borderRadius: 12, padding: "14px 18px", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: "var(--accent)", marginBottom: 2 }}>{p.emp_id || `EMP-${String(i+1).padStart(3,"0")}`}</div>
                      <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{p.prediction_id}</div>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>
                        {p.prediction === "Yes" ? "⚠️ Predicted: Leave" : "✅ Predicted: Stay"}
                        <span style={{ marginLeft: 8 }}><RiskBadge risk={p.risk_level} /></span>
                      </div>
                      <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 2 }}>{p.timestamp ? new Date(p.timestamp).toLocaleString() : ""}</div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      {p.actual_outcome !== null && p.actual_outcome !== undefined ? (
                        <span style={{ fontSize: 13, fontWeight: 600, padding: "4px 12px", borderRadius: 8, background: p.actual_outcome ? "var(--badge-high-bg)" : "var(--badge-low-bg)", color: p.actual_outcome ? "var(--badge-high)" : "var(--badge-low)" }}>
                          Actual: {p.actual_outcome ? "Left ✗" : "Stayed ✓"}
                        </span>
                      ) : (
                        <>
                          <span style={{ fontSize: 11, color: "var(--text-muted)" }}>Actual outcome?</span>
                          <button onClick={() => { handleOutcome(p.prediction_id?.toString() ?? p.emp_id, true); }}disabled={p.actual_outcome !== null && p.actual_outcome !== undefined} style={{ padding: "5px 12px", background: "var(--badge-high-bg)", color: "var(--badge-high)", border: "1px solid var(--badge-high)", borderRadius: 7, cursor: "pointer", fontSize: 12, fontWeight: 700 }}>Left ✗</button>
                          <button onClick={() => { handleOutcome(p.prediction_id?.toString() ?? p.emp_id, false); }} disabled={p.actual_outcome !== null && p.actual_outcome !== undefined} style={{ padding: "5px 12px", background: "var(--badge-low-bg)", color: "var(--badge-low)", border: "1px solid var(--badge-low)", borderRadius: 7, cursor: "pointer", fontSize: 12, fontWeight: 700 }}>Stayed ✓</button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}