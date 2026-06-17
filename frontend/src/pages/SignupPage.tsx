import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { ApiError } from "../api/client";
import { homeForRole, useAuth } from "../context/AuthContext";
import { signupFormSchema, type SignupFormValues } from "../schemas/forms";
import { TextAreaField, TextField } from "../components/ui/FormField";
import { PasswordField } from "../components/ui/PasswordField";
import { ApiMessage } from "../components/ui/Status";

export function SignupPage() {
  const { user, signup } = useAuth();
  const navigate = useNavigate();
  const [apiError, setApiError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<SignupFormValues>({
    resolver: zodResolver(signupFormSchema)
  });

  if (user) return <Navigate to={homeForRole(user.role)} replace />;

  async function onSubmit(values: SignupFormValues) {
    setApiError("");
    try {
      const signedUpUser = await signup(values);
      navigate(homeForRole(signedUpUser.role), { replace: true });
    } catch (error) {
      setApiError(error instanceof ApiError ? error.message : "Signup failed");
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-panel wide">
        <span className="eyebrow">Normal User Registration</span>
        <h1>Create your account</h1>
        <form className="form-grid" onSubmit={handleSubmit(onSubmit)} noValidate>
          <ApiMessage message={apiError} />
          <TextField label="Name" error={errors.name?.message} {...register("name")} />
          <TextField label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register("email")} />
          <TextAreaField label="Address" rows={4} error={errors.address?.message} {...register("address")} />
          <PasswordField
            label="Password"
            autoComplete="new-password"
            error={errors.password?.message}
            {...register("password")}
          />
          <button className="primary-button" type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Creating account..." : "Create account"}
          </button>
        </form>
        <p className="auth-switch">
          Already registered? <Link to="/login">Log in</Link>
        </p>
      </section>
    </main>
  );
}
