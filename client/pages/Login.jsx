import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
} from "lucide-react";
import API from "../services/api";

export default function Login({ onLogin, onNavigateRegister }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const validate = () => {
    const newErrors = {};

    if (!email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!password) {
      newErrors.password = "Password is required";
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

      const res = await API.post("/auth/login", {
        email,
        password,
      });

      console.log("Login response:", res.data);

      localStorage.setItem("token", res.data.token);

      if (onLogin) {
        onLogin(res.data);
      }
    } catch (err) {
      console.error("Login error:", err);

      setServerError(
        err.response?.data?.message ||
        "Unable to sign in. Please check your email and password."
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
      style={{
        background: "#F6F7FB",
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-[420px]"
      >
        {/* Main card */}
        <div
          className="w-full rounded-3xl bg-white px-6 py-8 sm:px-8 sm:py-10"
          style={{
            boxShadow: "0 12px 40px rgba(15, 23, 42, 0.08)",
          }}
        >
          {/* Logo */}
          <div className="flex justify-center mb-6">
            <div
              className="flex items-center justify-center w-12 h-12 rounded-2xl text-white font-bold text-xl"
              style={{
                background: "#4F46E5",
              }}
            >
              T
            </div>
          </div>

          {/* Heading */}
          <div className="text-center mb-8">
            <h1 className="text-[30px] leading-tight font-bold text-gray-900">
              Welcome back
            </h1>

            <p className="mt-2 text-[15px] text-gray-500">
              Enter your credentials to access your account
            </p>
          </div>

          {/* Server error */}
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

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div>
              <label
                htmlFor="email"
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
                  id="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setServerError("");

                    if (errors.email) {
                      setErrors({
                        ...errors,
                        email: null,
                      });
                    }
                  }}
                  className={`${inputBase} pl-12 pr-4 ${errors.email
                    ? "border-red-400 focus:ring-2 focus:ring-red-100"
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
              <div className="flex items-center justify-between mb-2">
                <label
                  htmlFor="password"
                  className="text-[15px] font-semibold text-gray-800"
                >
                  Password
                </label>

                <button
                  type="button"
                  className="text-sm font-semibold text-indigo-600"
                  onClick={() => { }}
                >
                  Forgot password?
                </button>
              </div>

              <div className="relative">
                <Lock
                  className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 ${errors.password ? "text-red-400" : "text-gray-400"
                    }`}
                />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setServerError("");

                    if (errors.password) {
                      setErrors({
                        ...errors,
                        password: null,
                      });
                    }
                  }}
                  className={`${inputBase} pl-12 pr-12 ${errors.password
                    ? "border-red-400 focus:ring-2 focus:ring-red-100"
                    : "border-gray-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    }`}
                />

                <button
                  type="button"
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center text-gray-400"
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

            {/* Remember me */}
            <div className="flex items-center gap-3">
              <input
                id="remember"
                type="checkbox"
                className="w-5 h-5 rounded border-gray-300 accent-indigo-600"
              />

              <label
                htmlFor="remember"
                className="text-sm text-gray-600"
              >
                Remember me
              </label>
            </div>

            {/* Submit */}
            <motion.button
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={isLoading}
              className="w-full h-[52px] rounded-xl flex items-center justify-center gap-2 text-white font-semibold text-[16px] disabled:opacity-60"
              style={{
                background: "#4F46E5",
              }}
            >
              {isLoading ? "Signing in..." : "Sign in"}

              {!isLoading && (
                <ArrowRight className="w-5 h-5" />
              )}
            </motion.button>
          </form>

          {/* Register */}
          <div className="mt-7 text-center">
            <p className="text-[15px] text-gray-600">
              Don't have an account?{" "}
              <button
                type="button"
                onClick={onNavigateRegister}
                className="font-semibold text-indigo-600"
              >
                Create an account
              </button>
            </p>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-gray-400 mt-5">
          © 2026 TaskMate
        </p>
      </motion.div>
    </div>
  );
}