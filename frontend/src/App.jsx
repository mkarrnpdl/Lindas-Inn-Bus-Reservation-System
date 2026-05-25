// src/App.jsx
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/user/Login";
import Signup from "./pages/user/Signup";
import Dashboard from "./pages/user/Dashboard";
import Receipt from "./pages/user/Receipt";
import AdminLogin from "./pages/admin/AdminLogin";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AccessDenied from "./pages/common/AccessDenied";
import IntentRoute from "./routes/IntentRoute";

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* ── Only page reachable by direct URL ── */}
        <Route path="/" element={<Login />} />

        {/* ── Access denied splash ── */}
        <Route path="/blocked" element={<AccessDenied />} />

        {/* ── Every other route requires a nav-intent flag ── */}

        <Route
          path="/signup"
          element={
            <IntentRoute intent="signup">
              <Signup />
            </IntentRoute>
          }
        />

        <Route
          path="/dashboard"
          element={
            <IntentRoute intent="user_dashboard">
              <Dashboard />
            </IntentRoute>
          }
        />

        <Route
          path="/receipt"
          element={
            <IntentRoute intent="user_receipt">
              <Receipt />
            </IntentRoute>
          }
        />

        <Route
          path="/admin"
          element={
            <IntentRoute intent="admin_login">
              <AdminLogin />
            </IntentRoute>
          }
        />

        <Route
          path="/admin/dashboard"
          element={
            <IntentRoute intent="admin_dashboard">
              <AdminDashboard />
            </IntentRoute>
          }
        />

        {/* ── Catch-all ── */}
        <Route path="*" element={<Navigate to="/blocked" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;