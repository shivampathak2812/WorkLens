# 💻 WorkLens: Frontend Analytics Dashboard

This subdirectory houses the React SPA that serves as the visual dashboard and prediction portal for WorkLens. Built on top of **Vite** and **React v19**, the frontend offers an immersive, responsive dashboard to interact with the backend machine learning API.

---

## 📁 Frontend Directory Structure

```text
frontend/
├── public/                # Static public assets
├── src/
│   ├── component/
│   │   ├── Dashboard.jsx  # Recharts implementation & prediction log viewer
│   │   └── Dashboard.css  # Layout, charts, and table stylings
│   ├── App.jsx            # Form Wizard & navigation controller
│   ├── App.css            # Wizard layout and theme animations
│   ├── index.css          # Core CSS custom variables & typography
│   └── main.jsx           # React app entry point
├── package.json           # npm scripts & project dependencies
└── vite.config.js         # Vite bundler configurations
```

---

## ⚙️ Development Setup & Commands

### 1. Install Node modules
Install dependencies using package manager:
```bash
npm install
```

### 2. Run Local Development Server
Start the Vite dev server with Hot Module Replacement (HMR):
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### 3. Build for Production
Compiles and minifies assets to the `dist` folder:
```bash
npm run build
```

### 4. Lint Code
Run `oxlint` to perform fast static analysis:
```bash
npm run lint
```

---

## 🎨 UI Architecture & Visual Themes

- **Glassmorphic Theme**: Dark-mode primary layout containing high-contrast text tags, semi-transparent panels, and subtle neon borders.
- **Form Wizard (`App.jsx`)**: Implements step-by-step navigation blocks (`personal`, `job`, `education`, `salary`, `satisfaction`, `tenure`) with visual rating bars, dynamic field hints, and progress tracker.
- **Charts Integration (`Dashboard.jsx`)**:
  - **Pie Chart**: Displays the distribution of predicted risks (High / Medium / Low).
  - **Bar Chart**: Breakdown of risk categories per department (Sales, R&D, HR, Engineering, etc.).
  - **Line Chart**: Overtime trend analysis displaying attrition percentage rates.
- **HR Action Controls**: Adjust the global threshold limit to trigger warnings, and configure the visualization palette for custom risk mappings dynamically in the browser.
- **Prediction Logs Table**: Lists all predictions, matching employee IDs, calculated risk probability levels, and actual outcome controls to update the backend statistics.
