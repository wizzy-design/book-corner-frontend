"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft, Loader2, Lock } from "lucide-react";
import { ApiError, adminLogin } from "@/lib/api";
import { getAdminToken, setAdminToken } from "@/lib/adminAuth";
import { isValidEmail } from "@/utils";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (getAdminToken()) {
      router.replace("/admin/books");
    }
  }, [router]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);
    if (!isValidEmail(email)) {
      setErrorMessage("Please enter a valid email address.");
      return;
    }
    if (!password) {
      setErrorMessage("Please enter your password.");
      return;
    }
    setIsSubmitting(true);

    try {
      const res = await adminLogin(email.trim(), password);
      if (!res?.token) {
        throw new Error("Login succeeded but no token was returned.");
      }
      setAdminToken(res.token);
      router.replace("/admin/books");
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(
          err.code === "unauthorized"
            ? "Invalid email or password. Please try again."
            : err.message
        );
      } else {
        setErrorMessage("Could not connect to the server. Please try again.");
      }
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-bookshop-pattern px-4 py-12 text-foreground">
      <div className="w-full max-w-md">
        <div className="mb-6 flex justify-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted transition hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Book Corner</span>
          </Link>
        </div>

        <div className="rounded-3xl border border-border-subtle bg-surface-card p-8 shadow-xs">
          <div className="text-center mb-6">
            <span className="font-serif text-2xl tracking-tight text-ink">
              Book <span className="italic text-brand-pink-dark">Corner</span>
            </span>
            <h1 className="mt-2 font-serif text-2xl text-ink">Admin Sign In</h1>
            <p className="mt-1 text-xs text-ink-muted">
              Manage catalog books, tags, and customer orders.
            </p>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-semibold text-ink-secondary mb-1.5"
              >
                Email Address
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@bookcorner.ng"
                className="w-full rounded-xl border border-border-subtle bg-background px-4 py-2.5 text-sm text-ink placeholder:text-ink-subtle focus:border-brand-pink-dark focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold text-ink-secondary mb-1.5"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-border-subtle bg-background px-4 py-2.5 text-sm text-ink placeholder:text-ink-subtle focus:border-brand-pink-dark focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-2 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-brand-pink-dark px-5 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-brand-pink-dark/90 disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" aria-hidden="true" />
                  <span>Sign In</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
