import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import API from "../services/api";

export default function Register({ onRegister, onNavigateLogin }) {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setServerError("");

    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: null,
      }));
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = "Full name is required";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password";
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setServerError("");

    if (!validate()) return;

    try {
      setIsLoading(true);

      await API.post("/auth/register", {
        name: formData.fullName,
        email: formData.email,
        password: formData.password,
      });

      setIsSuccess(true);

      setTimeout(() => {
        if (onRegister) {
          onRegister(formData);
        }
      }, 1000);
    } catch (err) {
      console.error("Registration error:", err);

      setServerError(
        err.response?.data?.message ||
        "Unable to create your account. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const inputBase =
    "w-full h-[52px] rounded-xl border bg-white text-gray-900 placeholder-gray-400 outline-none transition-all duration-200";

  return (
    <div
      className="min-h-screen w-full flex items-center justify-center px-5 py-8 font-sans"
      style={{ background: "#F6F7FB" }}
    >
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-[420px]"
      >
        <div
          className="w-full rounded-3xl bg-white px-6 py-8 sm:px-8 sm:py-10"
          style={{
            boxShadow: "0 12px 40px rgba(15, 23, 42, 0.08)",
          }}
        >
          {/* Logo */}
          <div className="flex justify-center mb-5">
            <div
              className="flex items-center justify-center w-12 h-12 rounded-2xl text-white font-bold text-xl"
              style={{ background: "#4F46E5" }}
            >
              T
            </div>
          </div>

          {/* Heading */}
          <div className="text-center mb-7">
            <h1 className="text-[28px] leading-tight font-bold text-gray-900">
              Create an account
            </h1>

            <p className="mt-2 text-[15px] text-gray-500">
              Start organizing your tasks and goals.
            </p>
          </div>

          {/* Error */}
          {serverError && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3"
            >
              <AlertCircle className="w-5 h-5 text-red-500 mt-0.5 shrink-0" />

              <p className="text-sm text-red-600 leading-5">
                {serverError}
              </p>
            </motion.div>
          )}

          {/* Success */}
          {isSuccess && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mb-5 flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 px-4 py-3"
            >
              <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0" />

              <p className="text-sm font-medium text-green-700">
                Account created successfully!
              </p>
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Full Name */}
            <div>
              <label
                htmlFor="fullName"
                className="block mb-2 text-[15px] font-semibold text-gray-800"
              >
                Full Name
              </label>

              <div className="relative">
                <User
                  className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 ${errors.fullName ? "text-red-400" : "text-gray-400"
                    }`}
                />

                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  autoComplete="name"
                  placeholder="Your name"
                  value={formData.fullName}
                  onChange={handleChange}
                  className={`${inputBase} pl-12 pr-4 ${errors.fullName
                      ? "border-red-400"
                      : "border-gray-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    }`}
                />
              </div>

              {errors.fullName && (
                <p className="mt-2 text-sm text-red-500">
                  {errors.fullName}
                </p>
              )}
            </div>

            {/* Email */}
            <div>
              <label
                htmlFor="register-email"
                className="block mb-2 text-[15px] font-semibold text-gray-800"
              >
                Email address
              </label>

              <div className="relative">
                <Mail
                  className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 ${errors.email ? "text-red-400" : "text-gray-400"
                    }`}
                />

                <input
                  id="register-email"
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  className={`${inputBase} pl-12 pr-4 ${errors.email
                      ? "border-red-400"
                      : "border-gray-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    }`}
                />
              </div>

              {errors.email && (
                <p className="mt-2 text-sm text-red-500">
                  {errors.email}
                </p>
              )}
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="register-password"
                className="block mb-2 text-[15px] font-semibold text-gray-800"
              >
                Password
              </label>

              <div className="relative">
                <Lock
                  className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 ${errors.password ? "text-red-400" : "text-gray-400"
                    }`}
                />

                <input
                  id="register-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="At least 6 characters"
                  value={formData.password}
                  onChange={handleChange}
                  className={`${inputBase} pl-12 pr-12 ${errors.password
                      ? "border-red-400"
                      : "border-gray-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    }`}
                />

                <button
                  type="button"
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center text-gray-400"
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>

              {errors.password && (
                <p className="mt-2 text-sm text-red-500">
                  {errors.password}
                </p>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <label
                htmlFor="confirm-password"
                className="block mb-2 text-[15px] font-semibold text-gray-800"
              >
                Confirm Password
              </label>

              <div className="relative">
                <Lock
                  className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 ${errors.confirmPassword
                      ? "text-red-400"
                      : "text-gray-400"
                    }`}
                />

                <input
                  id="confirm-password"
                  name="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Re-enter your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className={`${inputBase} pl-12 pr-12 ${errors.confirmPassword
                      ? "border-red-400"
                      : "border-gray-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    }`}
                />

                <button
                  type="button"
                  aria-label={
                    showConfirmPassword
                      ? "Hide password"
                      : "Show password"
                  }
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center text-gray-400"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>

              {errors.confirmPassword && (
                <p className="mt-2 text-sm text-red-500">
                  {errors.confirmPassword}
                </p>
              )}
            </div>

            {/* Submit */}
            <motion.button
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={isLoading || isSuccess}
              className="w-full h-[52px] mt-2 rounded-xl flex items-center justify-center gap-2 text-white font-semibold text-[16px] disabled:opacity-60"
              style={{ background: "#4F46E5" }}
            >
              {isLoading
                ? "Creating account..."
                : isSuccess
                  ? "Account created"
                  : "Create Account"}

              {!isLoading && !isSuccess && (
                <ArrowRight className="w-5 h-5" />
              )}
            </motion.button>
          </form>

          {/* Login */}
          <div className="mt-6 text-center">
            <p className="text-[15px] text-gray-600">
              Already have an account?{" "}
              <button
                type="button"
                onClick={onNavigateLogin}
                className="font-semibold text-indigo-600"
              >
                Log in
              </button>
            </p>
          </div>
        </div>

        <p className="text-center text-xs text-gray-400 mt-5">
          © 2026 TaskMate
        </p>
      </motion.div>
    </div>
  );
}