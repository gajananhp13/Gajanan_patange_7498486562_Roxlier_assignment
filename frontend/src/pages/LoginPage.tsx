import { zodResolver } from "@hookform/resolvers/zod";
import { Star } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { ApiError } from "../api/client";
import { homeForRole, useAuth } from "../context/AuthContext";
import { loginFormSchema, type LoginFormValues } from "../schemas/forms";
import { PasswordField } from "../components/ui/PasswordField";
import { ApiMessage } from "../components/ui/Status";
import { TextField } from "../components/ui/FormField";

export function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [apiError, setApiError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema)
  });

  if (user) return <Navigate to={homeForRole(user.role)} replace />;

  async function onSubmit(values: LoginFormValues) {
    setApiError("");
    try {
      const loggedInUser = await login(values);
      navigate(homeForRole(loggedInUser.role), { replace: true });
    } catch (error) {
      setApiError(error instanceof ApiError ? error.message : "Login failed");
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-panel">
        <div className="auth-brand">
          <span className="brand-mark">
            <Star size={22} />
          </span>
          <div>
            <span className="eyebrow">Store Rating Platform</span>
            <h1>Log in</h1>
          </div>
        </div>

        <form className="form-grid" onSubmit={handleSubmit(onSubmit)} noValidate>
          <ApiMessage message={apiError} />
          <TextField label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register("email")} />
          <PasswordField
            label="Password"
            autoComplete="current-password"
            error={errors.password?.message}
            {...register("password")}
          />
          <button className="primary-button" type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Logging in..." : "Log in"}
          </button>
        </form>

        <p className="auth-switch">
          New normal user? <Link to="/signup">Create an account</Link>
        </p>
      </section>
    </main>
  );
}
