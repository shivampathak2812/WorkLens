import { useState, useEffect } from "react";
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis,
  Tooltip, Legend, LineChart, Line, ResponsiveContainer, ReferenceLine
} from "recharts";
import "./Dashboard.css";

const DEPT_DATA = [
  { dept: "R&D", High: 12, Medium: 8, Low: 5 },
  { dept: "Sales", High: 6, Medium: 14, Low: 7 },
  { dept: "Finance", High: 4, Medium: 12, Low: 9 },
  { dept: "HR", High: 8, Medium: 6, Low: 4 },
  { dept: "Engineering", High: 5, Medium: 9, Low: 12 },
  { dept: "Marketing", High: 3, Medium: 8, Low: 16 },
];

export default function Dashboard() {
  const [threshold, setThreshold] = useState(60);
  const [colors, setColors] = useState({ high: "#E24B4A", med: "#EF9F27", low: "#639922" });
  const [predictions, setPredictions] = useState([]);
  const [metrics, setMetrics] = useState(null);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 10000); // auto refresh every 10s
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      const r = await fetch("http://localhost:8000/predictions");
      const d = await r.json();
      setPredictions(d.predictions || []);
      setMetrics(d.metrics || null);
    } catch {}
  };

  // Calculate real stats from predictions
  const total = predictions.length;
  const high = predictions.filter(p => p.risk_level === "High").length;
  const med = predictions.filter(p => p.risk_level === "Medium").length;
  const low = predictions.filter(p => p.risk_level === "Low").length;
  const willLeave = predictions.filter(p => p.prediction === "Yes").length;
  const attritionRate = total > 0 ? Math.round((willLeave / total) * 100) : 0;
  const isAlert = attritionRate > threshold;

  // 3 month / 6 month accuracy from metrics
  const acc3 = metrics?.accuracy_3m != null ? Math.round(metrics.accuracy_3m * 100) : null;
  const acc6 = metrics?.accuracy_6m != null ? Math.round(metrics.accuracy_6m * 100) : null;
  const accOverall = metrics?.accuracy != null ? Math.round(metrics.accuracy * 100) : null;

  const RISK_DATA = [
    { name: "High", value: high },
    { name: "Medium", value: med },
    { name: "Low", value: low },
  ];

  // Build trend from predictions (group by month)
  const trendMap = {};
  predictions.forEach(p => {
    const month = p.timestamp ? new Date(p.timestamp).toLocaleString("default", { month: "short" }) : "Now";
    if (!trendMap[month]) trendMap[month] = { leave: 0, total: 0 };
    trendMap[month].total++;
    if (p.prediction === "Yes") trendMap[month].leave++;
  });
  const TREND_DATA = Object.entries(trendMap).map(([month, d]) => ({
    month,
    rate: Math.round((d.leave / d.total) * 100),
  }));

  const badgeClass = (val, type) => {
    if (type === "risk") return val === "High" ? "badge-high" : val === "Medium" ? "badge-med" : "badge-low";
    return val === "Yes" ? "badge-leave" : "badge-stay";
  };

  return (
    <div className="dash">
      {/* Auto Alert */}
      {isAlert && (
        <div className="alert-banner">
          🚨 HR Alert: Attrition rate ({attritionRate}%) has exceeded threshold ({threshold}%). Immediate action required!
        </div>
      )}

      {/* Threshold + Color Controls */}
      <div className="controls-row">
        <label>Alert threshold:</label>
        <input type="range" min="0" max="100" step="1" value={threshold}
          onChange={(e) => setThreshold(Number(e.target.value))} />
        <span className="threshold-val" style={{ color: colors.high }}>{threshold}%</span>
        <div className="color-pickers">
          {[["high", "High"], ["med", "Med"], ["low", "Low"]].map(([k, lbl]) => (
            <label key={k}>{lbl}:
              <input type="color" value={colors[k]}
                onChange={(e) => setColors(c => ({ ...c, [k]: e.target.value }))} />
            </label>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Total predictions</div>
          <div className="kpi-value">{total}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Attrition rate</div>
          <div className="kpi-value" style={{ color: isAlert ? colors.high : colors.low }}>
            {attritionRate}%
          </div>
          <div className={`kpi-delta ${isAlert ? "delta-up" : "delta-down"}`}>
            {isAlert ? `↑ Above threshold (${threshold}%)` : `↓ Below threshold (${threshold}%)`}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">High risk</div>
          <div className="kpi-value" style={{ color: colors.high }}>{high}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Medium risk</div>
          <div className="kpi-value" style={{ color: colors.med }}>{med}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Low risk</div>
          <div className="kpi-value" style={{ color: colors.low }}>{low}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Will leave</div>
          <div className="kpi-value" style={{ color: colors.high }}>{willLeave}</div>
        </div>
      </div>

      {/* Accuracy Cards */}
      <div className="accuracy-row">
        <div className="acc-card">
          <div className="acc-label">Overall accuracy</div>
          <div className="acc-val" style={{ color: "#2a78d6" }}>{accOverall != null ? accOverall + "%" : "—"}</div>
        </div>
        <div className="acc-card">
          <div className="acc-label">Last 3 months</div>
          <div className="acc-val" style={{ color: "#1baf7a" }}>{acc3 != null ? acc3 + "%" : "—"}</div>
        </div>
        <div className="acc-card">
          <div className="acc-label">Last 6 months</div>
          <div className="acc-val" style={{ color: "#4a3aa7" }}>{acc6 != null ? acc6 + "%" : "—"}</div>
        </div>
      </div>

      {/* Charts */}
      <div className="charts-row">
        <div className="chart-card">
          <div className="chart-title">Risk distribution</div>
          {total === 0 ? <div style={{ textAlign: "center", color: "#898781", padding: "60px 0" }}>No predictions yet</div> : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={RISK_DATA} cx="50%" cy="50%" innerRadius={55} outerRadius={90}
                  dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                  {RISK_DATA.map((_, i) => <Cell key={i} fill={[colors.high, colors.med, colors.low][i]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="chart-card">
          <div className="chart-title">Attrition trend</div>
          {TREND_DATA.length === 0 ? <div style={{ textAlign: "center", color: "#898781", padding: "60px 0" }}>No data yet</div> : (
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={TREND_DATA}>
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tickFormatter={v => v + "%"} tick={{ fontSize: 11 }} />
                <Tooltip formatter={v => v + "%"} />
                <ReferenceLine y={threshold} stroke={colors.high} strokeDasharray="6 4"
                  label={{ value: `${threshold}% threshold`, fill: colors.high, fontSize: 11 }} />
                <Line type="monotone" dataKey="rate" stroke="#2a78d6" strokeWidth={2} dot={{ r: 4 }} name="Attrition %" />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="chart-card" style={{ marginBottom: "1.25rem" }}>
        <div className="chart-title">Department-wise breakdown</div>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={DEPT_DATA}>
            <XAxis dataKey="dept" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip />
            <Legend />
            <Bar dataKey="High" stackId="a" fill={colors.high} />
            <Bar dataKey="Medium" stackId="a" fill={colors.med} />
            <Bar dataKey="Low" stackId="a" fill={colors.low} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Predictions Table */}
      <div className="table-card">
        <div className="chart-title">Recent predictions</div>
        {predictions.length === 0 ? (
          <div style={{ textAlign: "center", color: "#898781", padding: "40px 0" }}>No predictions yet. Go to Predict tab.</div>
        ) : (
          <table>
            <thead>
              <tr><th>Employee</th><th>Risk</th><th>Prediction</th><th>Confidence</th><th>Time</th></tr>
            </thead>
            <tbody>
              {[...predictions].reverse().slice(0, 10).map((p, i) => (
                <tr key={i}>
                  <td>{p.emp_id || `EMP-${String(i + 1).padStart(3, "0")}`}</td>
                  <td><span className={`badge ${badgeClass(p.risk_level, "risk")}`}>{p.risk_level}</span></td>
                  <td><span className={`badge ${badgeClass(p.prediction, "pred")}`}>{p.prediction === "Yes" ? "Will Leave" : "Will Stay"}</span></td>
                  <td>{p.probability != null ? Math.round(p.probability * 100) + "%" : "—"}</td>
                  <td style={{ fontSize: 11, color: "#898781" }}>{p.timestamp ? new Date(p.timestamp).toLocaleString() : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}