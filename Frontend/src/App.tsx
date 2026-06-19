import { Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "./components/layout/AppShell";
import { ProtectedRoute } from "./routes/ProtectedRoute";
import { LoginPage } from "./pages/auth/LoginPage";
import { RegisterPage } from "./pages/auth/RegisterPage";
import { LandingPage } from "./pages/landing/LandingPage";
import { DashboardPage } from "./pages/dashboard/DashboardPage";
import { FarmsPage } from "./pages/farms/FarmsPage";
import { PlotsPage } from "./pages/plots/PlotsPage";
import { CropsPage } from "./pages/crops/CropsPage";
import { AnalyticsPage } from "./pages/analytics/AnalyticsPage";
import { SensorsPage } from "./pages/sensors/SensorsPage";
import { InsightsPage } from "./pages/insights/InsightsPage";
import { AlertsPage } from "./pages/alerts/AlertsPage";
import { SettingsPage } from "./pages/settings/SettingsPage";
import { DiagnosePage } from "./pages/diagnose/DiagnosePage";

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route
        element={
          <ProtectedRoute>
            <AppShell />
          </ProtectedRoute>
        }
      >
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="fields" element={<PlotsPage />} />
        <Route path="plots" element={<Navigate to="/fields" replace />} />
        <Route path="farms" element={<FarmsPage />} />
        <Route path="crops" element={<CropsPage />} />
        <Route path="sensors" element={<SensorsPage />} />
        <Route path="insights" element={<InsightsPage />} />
        <Route path="diagnose" element={<DiagnosePage />} />
        <Route path="alerts" element={<AlertsPage />} />
        <Route path="reports" element={<AnalyticsPage />} />
        <Route path="analytics" element={<Navigate to="/reports" replace />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
