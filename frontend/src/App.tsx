import { Navigate, Route, Routes } from "react-router-dom";
import { AppLayout } from "./components/Layout";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { useAuth, homeForRole } from "./context/AuthContext";
import { AdminDashboardPage } from "./pages/AdminDashboardPage";
import { LoginPage } from "./pages/LoginPage";
import { OwnerDashboardPage } from "./pages/OwnerDashboardPage";
import { PasswordPage } from "./pages/PasswordPage";
import { SignupPage } from "./pages/SignupPage";
import { UserStoresPage } from "./pages/UserStoresPage";
import { LoadingState } from "./components/ui/Status";

function RootRedirect() {
  const { user, isLoading } = useAuth();
  if (isLoading) return <LoadingState />;
  return <Navigate to={user ? homeForRole(user.role) : "/login"} replace />;
}

export function App() {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route element={<ProtectedRoute roles={["ADMIN"]} />}>
            <Route path="/admin" element={<AdminDashboardPage />} />
          </Route>
          <Route element={<ProtectedRoute roles={["NORMAL"]} />}>
            <Route path="/stores" element={<UserStoresPage />} />
          </Route>
          <Route element={<ProtectedRoute roles={["OWNER"]} />}>
            <Route path="/owner" element={<OwnerDashboardPage />} />
          </Route>
          <Route path="/password" element={<PasswordPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
