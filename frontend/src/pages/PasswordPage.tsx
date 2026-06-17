import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { ApiError, api } from "../api/client";
import { PasswordField } from "../components/ui/PasswordField";
import { ApiMessage } from "../components/ui/Status";
import { passwordFormSchema, type PasswordFormValues } from "../schemas/forms";

export function PasswordPage() {
  const [message, setMessage] = useState("");
  const [apiError, setApiError] = useState("");
  const mutation = useMutation({ mutationFn: api.updatePassword });
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordFormSchema)
  });

  async function onSubmit(values: PasswordFormValues) {
    setApiError("");
    setMessage("");
    try {
      await mutation.mutateAsync(values);
      reset();
      setMessage("Password updated successfully.");
    } catch (error) {
      setApiError(error instanceof ApiError ? error.message : "Password update failed");
    }
  }

  return (
    <section className="section">
      <div className="section-heading">
        <div>
          <span className="eyebrow">Account</span>
          <h2>Update password</h2>
        </div>
      </div>

      <form className="panel form-grid narrow" onSubmit={handleSubmit(onSubmit)} noValidate>
        <ApiMessage message={apiError} />
        <ApiMessage message={message} tone="success" />
        <PasswordField
          label="Current password"
          autoComplete="current-password"
          error={errors.currentPassword?.message}
          {...register("currentPassword")}
        />
        <PasswordField
          label="New password"
          autoComplete="new-password"
          error={errors.newPassword?.message}
          {...register("newPassword")}
        />
        <button className="primary-button" type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Updating..." : "Update password"}
        </button>
      </form>
    </section>
  );
}
