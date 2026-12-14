"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Shield,
  GraduationCap,
  Users,
  KeyRound,
  Smartphone,
  Sparkles,
  X,
  CheckCircle2,
  ArrowRight,
  Eye,
  EyeOff,
} from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { RubberSegment } from "@/components/ui/RubberSegment";
import { supabase } from "@/lib/supabase";

type RoleTab = "principal" | "student" | "parent";

export default function LoginPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<RoleTab>("parent");

  // Principal form (Real Supabase Auth)
  const [pUser, setPUser] = useState("");
  const [pPass, setPPass] = useState("");
  const [showPPass, setShowPPass] = useState(false);
  const [pLoading, setPLoading] = useState(false);

  // Student form (UI placeholder for Step 3)
  const [sRoll, setSRoll] = useState("NS-2026-101");
  const [sPass, setSPass] = useState("student123");
  const [showSPass, setShowSPass] = useState(false);

  // Parent OTP form (UI placeholder for Step 3)
  const [parentPhone, setParentPhone] = useState("9848011223");
  const [otpSent, setOtpSent] = useState(false);
  const [otpDigits, setOtpDigits] = useState(["", "", "", ""]);
  const [authError, setAuthError] = useState<string | null>(null);

  // Modals
  const [forgotModalOpen, setForgotModalOpen] = useState(false);
  const [forgotContact, setForgotContact] = useState("");
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotError, setForgotError] = useState<string | null>(null);
  const [forgotDone, setForgotDone] = useState(false);

  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [resetRoll, setResetRoll] = useState("NS-2026-101");
  const [resetOtp, setResetOtp] = useState("");
  const [resetStep, setResetStep] = useState<"request" | "verify" | "done">("request");

  const resolveEmailFromIdentifier = async (identifier: string): Promise<string | null> => {
    const trimmed = identifier.trim();
    if (!trimmed) return null;
    if (trimmed.includes("@")) return trimmed;

    const { data, error } = await supabase
      .from("profiles")
      .select("email")
      .ilike("username", trimmed)
      .maybeSingle();

    if (error || !data?.email) return null;
    return String(data.email);
  };

  const handlePrincipalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (!pUser.trim() || !pPass.trim()) {
      setAuthError("Please enter your email/username and password.");
      return;
    }

    setPLoading(true);
    try {
      const email = await resolveEmailFromIdentifier(pUser);
      if (!email) {
        setAuthError("Account not found. Please check your email or username.");
        setPLoading(false);
        return;
      }

      const { data: authData, error: signInError } =
        await supabase.auth.signInWithPassword({
          email,
          password: pPass,
        });

      if (signInError || !authData.user) {
        setAuthError(signInError?.message || "Invalid email or password.");
        setPLoading(false);
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", authData.user.id)
        .maybeSingle();

      const role = String(profile?.role || "").toLowerCase();
      if (profileError || (role !== "correspondent" && role !== "principal")) {
        await supabase.auth.signOut();
        setAuthError(
          "Access denied. This portal is restricted to Principal or Correspondent accounts."
        );
        setPLoading(false);
        return;
      }

      router.push("/principal");
    } catch {
      setAuthError("Unable to sign in right now. Please try again.");
      setPLoading(false);
    }
  };

  const handleForgotPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotError(null);
    setForgotLoading(true);
    try {
      const email = await resolveEmailFromIdentifier(forgotContact);
      if (!email) {
        setForgotError("Please enter a valid registered email or username.");
        setForgotLoading(false);
        return;
      }
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/login`,
      });
      if (error) {
        setForgotError(error.message);
        setForgotLoading(false);
        return;
      }
      setForgotDone(true);
    } catch {
      setForgotError("Could not send recovery email. Please try again.");
    } finally {
      setForgotLoading(false);
    }
  };

  const handleStudentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (!sRoll.trim() || !sPass.trim()) {
      setAuthError("Please enter your admission/roll number and password.");
      return;
    }
    router.push("/kids");
  };

  const handleOtpChange = (index: number, value: string) => {
    const clean = value.replace(/\D/g, "").slice(-1);
    const next = [...otpDigits];
    next[index] = clean;
    setOtpDigits(next);
    if (clean && index < 3) {
      const nextInput = document.getElementById(`otp-box-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleParentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (!otpSent) {
      if (parentPhone.replace(/\D/g, "").length < 10) {
        setAuthError("Please enter a valid 10-digit mobile number.");
        return;
      }
      setOtpSent(true);
      return;
    }
    const code = otpDigits.join("");
    if (code !== "1234") {
      setAuthError("Demo OTP is 1234. Please enter 1234 or click Quick Enter.");
      return;
    }
    router.push("/parent");
  };

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#011638]">
      <SiteHeader />

      <main className="mx-auto max-w-xl px-4 py-10 sm:px-6">
        {/* Subtle Non-Intrusive Demo Mode Banner for Student / Parent preview */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#ED6A5A]/40 bg-white px-4 py-3 text-xs">
          <div className="flex items-center gap-2 text-[#4A5B75]">
            <Sparkles className="h-4 w-4 shrink-0 text-[#ED6A5A]" />
            <span>
              <strong className="text-[#011638]">Parent/Student Preview:</strong> Use OTP{" "}
              <code className="rounded bg-[#FFFFFF] px-1.5 py-0.5 font-semibold text-[#011638]">
                1234
              </code>{" "}
              or quick preview links.
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => router.push("/staff")}
              className="rounded-full border border-[#00A5CF]/35 bg-[#FFFFFF] px-2.5 py-1 font-semibold text-[#011638] hover:border-[#ED6A5A]"
            >
              Staff
            </button>
            <button
              type="button"
              onClick={() => router.push("/parent")}
              className="rounded-full border border-[#00A5CF]/35 bg-[#FFFFFF] px-2.5 py-1 font-semibold text-[#011638] hover:border-[#ED6A5A]"
            >
              Parent
            </button>
            <button
              type="button"
              onClick={() => router.push("/kids")}
              className="rounded-full border border-[#38BDF8]/40 bg-[#F0F9FF] px-2.5 py-1 font-semibold text-[#0369A1]"
            >
              Kids
            </button>
          </div>
        </div>

        {/* Auth Card */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="glass-light rounded-3xl p-6 sm:p-8"
        >
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#ED6A5A]">
              Nissi School Portal
            </p>
            <h1 className="font-heading mt-1.5 text-2xl font-bold text-[#011638] sm:text-3xl">
              Welcome Back
            </h1>
            <p className="mt-1 text-sm text-[#4A5B75]">
              Choose your role below to open your dashboard.
            </p>
          </div>

          {/* 3-Role Tab Switcher */}
          <div className="mt-6 flex justify-center">
            <RubberSegment
              value={activeTab}
              onChange={(val) => {
                setActiveTab(val as RoleTab);
                setAuthError(null);
              }}
              options={[
                { value: "principal", label: "Principal" },
                { value: "student", label: "Student" },
                { value: "parent", label: "Parent" },
              ]}
              trackColor="#FFD5C2"
              thumbColor="#ED6A5A"
              textColor="#011638"
              activeTextColor="#FFFFFF"
            />
          </div>

          {authError && (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
              {authError}
            </div>
          )}

          {/* PRINCIPAL TAB */}
          {activeTab === "principal" && (
            <form onSubmit={handlePrincipalSubmit} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#011638]">
                  Email or Username
                </label>
                <input
                  type="text"
                  value={pUser}
                  onChange={(e) => setPUser(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#00A5CF]/35 bg-[#FFFFFF] px-4 py-3 text-sm outline-none focus:border-[#ED6A5A]"
                  placeholder="e.g. nissi.kids@gmail.com or principal"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#011638]">
                  Password
                </label>
                <div className="relative mt-1.5">
                  <input
                    type={showPPass ? "text" : "password"}
                    value={pPass}
                    onChange={(e) => setPPass(e.target.value)}
                    className="w-full rounded-xl border border-[#00A5CF]/35 bg-[#FFFFFF] py-3 pl-4 pr-11 text-sm outline-none focus:border-[#ED6A5A]"
                    placeholder="Enter password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPPass((v) => !v)}
                    aria-label={showPPass ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[#4A5B75] hover:bg-[#00A5CF]/10 hover:text-[#011638]"
                  >
                    {showPPass ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setForgotDone(false);
                    setForgotError(null);
                    setForgotModalOpen(true);
                  }}
                  className="font-semibold text-[#ED6A5A] hover:underline"
                >
                  Forgot Password?
                </button>
                <button
                  type="button"
                  onClick={() => router.push("/staff")}
                  className="font-medium text-[#4A5B75] hover:text-[#011638]"
                >
                  Go to Teacher Workspace →
                </button>
              </div>

              <button
                type="submit"
                disabled={pLoading}
                data-cursor="pointer"
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#011638] py-3 text-sm font-semibold text-[#FFFFFF] transition-transform hover:scale-[1.01] disabled:opacity-65"
              >
                <KeyRound className="h-4 w-4 text-[#ED6A5A]" />
                {pLoading ? "Signing In..." : "Sign In to Principal Command Center"}
              </button>
            </form>
          )}

          {/* STUDENT TAB */}
          {activeTab === "student" && (
            <form onSubmit={handleStudentSubmit} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#011638]">
                  Admission / Roll Number
                </label>
                <input
                  type="text"
                  value={sRoll}
                  onChange={(e) => setSRoll(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#00A5CF]/35 bg-[#FFFFFF] px-4 py-3 text-sm outline-none focus:border-[#ED6A5A]"
                  placeholder="e.g. NS-2026-101"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#011638]">
                  Password
                </label>
                <div className="relative mt-1.5">
                  <input
                    type={showSPass ? "text" : "password"}
                    value={sPass}
                    onChange={(e) => setSPass(e.target.value)}
                    className="w-full rounded-xl border border-[#00A5CF]/35 bg-[#FFFFFF] py-3 pl-4 pr-11 text-sm outline-none focus:border-[#ED6A5A]"
                    placeholder="Enter student password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowSPass((v) => !v)}
                    aria-label={showSPass ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[#4A5B75] hover:bg-[#00A5CF]/10 hover:text-[#011638]"
                  >
                    {showSPass ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setResetStep("request");
                    setResetOtp("");
                    setResetModalOpen(true);
                  }}
                  className="font-semibold text-[#ED6A5A] hover:underline"
                >
                  Reset Password (Parent Phone OTP)
                </button>
              </div>

              <button
                type="submit"
                data-cursor="pointer"
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#011638] py-3 text-sm font-semibold text-[#FFFFFF] transition-transform hover:scale-[1.01]"
              >
                Enter Student & Kids Hub
                <ArrowRight className="h-4 w-4 text-[#ED6A5A]" />
              </button>
            </form>
          )}

          {/* PARENT TAB (OTP DIRECT LOGIN) */}
          {activeTab === "parent" && (
            <form onSubmit={handleParentSubmit} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#011638]">
                  Registered Parent Mobile Number
                </label>
                <div className="mt-1.5 flex items-center rounded-xl border border-[#00A5CF]/35 bg-[#FFFFFF] px-3">
                  <span className="border-r border-[#00A5CF]/35 pr-3 text-sm font-semibold text-[#4A5B75]">
                    +91
                  </span>
                  <input
                    type="tel"
                    maxLength={10}
                    value={parentPhone}
                    onChange={(e) => setParentPhone(e.target.value.replace(/\D/g, ""))}
                    className="w-full bg-transparent px-3 py-3 text-sm outline-none"
                    placeholder="10-digit mobile number"
                  />
                </div>
              </div>

              {otpSent && (
                <div>
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-semibold text-[#011638]">
                      Enter 4-Digit OTP
                    </label>
                    <button
                      type="button"
                      onClick={() => setOtpDigits(["1", "2", "3", "4"])}
                      className="text-xs font-semibold text-[#ED6A5A] hover:underline"
                    >
                      Auto-fill 1234
                    </button>
                  </div>
                  <div className="mt-2 grid grid-cols-4 gap-3">
                    {otpDigits.map((digit, i) => (
                      <input
                        key={i}
                        id={`otp-box-${i}`}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleOtpChange(i, e.target.value)}
                        className="h-12 rounded-xl border border-[#00A5CF]/35 bg-[#FFFFFF] text-center text-lg font-bold text-[#011638] outline-none focus:border-[#ED6A5A]"
                      />
                    ))}
                  </div>
                </div>
              )}

              <button
                type="submit"
                data-cursor="pointer"
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#011638] py-3 text-sm font-semibold text-[#FFFFFF] transition-transform hover:scale-[1.01]"
              >
                <Smartphone className="h-4 w-4 text-[#ED6A5A]" />
                {otpSent ? "Verify OTP & Open Parent Portal" : "Send OTP"}
              </button>
            </form>
          )}
        </motion.div>
      </main>

      {/* Principal Forgot Password Modal */}
      {forgotModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#011638]/50 p-4 backdrop-blur-xs">
          <div className="glass-light w-full max-w-md rounded-3xl p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-lg font-bold text-[#011638]">
                Principal Account Recovery
              </h2>
              <button
                type="button"
                onClick={() => setForgotModalOpen(false)}
                className="rounded-lg p-1 text-[#4A5B75] hover:bg-[#FFFFFF]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {forgotDone ? (
              <div className="mt-4 space-y-4">
                <div className="flex items-start gap-3 rounded-2xl bg-emerald-50 p-4 text-xs text-emerald-800">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                  <p>
                    Password reset email sent to{" "}
                    <strong>{forgotContact}</strong>. Please check your inbox.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setForgotModalOpen(false)}
                  className="w-full rounded-full bg-[#011638] py-2.5 text-sm font-semibold text-white"
                >
                  Back to Login
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleForgotPasswordSubmit}
                className="mt-4 space-y-4"
              >
                <p className="text-xs leading-relaxed text-[#4A5B75]">
                  Enter your registered Principal/Correspondent email or username
                  to receive a Supabase password reset link.
                </p>
                {forgotError && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                    {forgotError}
                  </div>
                )}
                <input
                  type="text"
                  required
                  value={forgotContact}
                  onChange={(e) => setForgotContact(e.target.value)}
                  placeholder="nissi.kids@gmail.com or principal"
                  className="w-full rounded-xl border border-[#00A5CF]/35 bg-[#FFFFFF] px-4 py-2.5 text-sm outline-none focus:border-[#ED6A5A]"
                />
                <button
                  type="submit"
                  disabled={forgotLoading}
                  className="w-full rounded-full bg-[#011638] py-2.5 text-sm font-semibold text-white disabled:opacity-65"
                >
                  {forgotLoading ? "Sending..." : "Send Recovery Link"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Student Reset Password Modal (Simulated OTP to Parent Phone) */}
      {resetModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#011638]/50 p-4 backdrop-blur-xs">
          <div className="glass-light w-full max-w-md rounded-3xl p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-lg font-bold text-[#011638]">
                Reset Student Password
              </h2>
              <button
                type="button"
                onClick={() => setResetModalOpen(false)}
                className="rounded-lg p-1 text-[#4A5B75] hover:bg-[#FFFFFF]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {resetStep === "request" && (
              <div className="mt-4 space-y-4">
                <p className="text-xs leading-relaxed text-[#4A5B75]">
                  We will send a simulated verification OTP to the parent&apos;s
                  registered mobile number for this roll number.
                </p>
                <input
                  type="text"
                  value={resetRoll}
                  onChange={(e) => setResetRoll(e.target.value)}
                  className="w-full rounded-xl border border-[#00A5CF]/35 bg-[#FFFFFF] px-4 py-2.5 text-sm outline-none focus:border-[#ED6A5A]"
                  placeholder="Student Roll Number"
                />
                <button
                  type="button"
                  onClick={() => setResetStep("verify")}
                  className="w-full rounded-full bg-[#011638] py-2.5 text-sm font-semibold text-white"
                >
                  Send OTP to Parent&apos;s Phone
                </button>
              </div>
            )}

            {resetStep === "verify" && (
              <div className="mt-4 space-y-4">
                <p className="text-xs text-[#4A5B75]">
                  Simulated OTP sent to parent&apos;s phone (use{" "}
                  <strong>1234</strong>).
                </p>
                <input
                  type="text"
                  value={resetOtp}
                  onChange={(e) => setResetOtp(e.target.value)}
                  placeholder="Enter 4-digit OTP (1234)"
                  className="w-full rounded-xl border border-[#00A5CF]/35 bg-[#FFFFFF] px-4 py-2.5 text-sm outline-none focus:border-[#ED6A5A]"
                />
                <button
                  type="button"
                  onClick={() => setResetStep("done")}
                  className="w-full rounded-full bg-[#011638] py-2.5 text-sm font-semibold text-white"
                >
                  Verify & Reset Password
                </button>
              </div>
            )}

            {resetStep === "done" && (
              <div className="mt-4 space-y-4">
                <div className="flex items-start gap-3 rounded-2xl bg-emerald-50 p-4 text-xs text-emerald-800">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                  <p>
                    Password reset complete for <strong>{resetRoll}</strong>. You
                    can now sign in.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setResetModalOpen(false)}
                  className="w-full rounded-full bg-[#011638] py-2.5 text-sm font-semibold text-white"
                >
                  Done
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
