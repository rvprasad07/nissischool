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
} from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { RubberSegment } from "@/components/ui/RubberSegment";

type RoleTab = "principal" | "student" | "parent";

export default function LoginPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<RoleTab>("parent");

  // Principal form
  const [pUser, setPUser] = useState("shyba.mathew");
  const [pPass, setPPass] = useState("nissi@2026");

  // Student form
  const [sRoll, setSRoll] = useState("NS-2026-101");
  const [sPass, setSPass] = useState("student123");

  // Parent OTP form
  const [parentPhone, setParentPhone] = useState("9848011223");
  const [otpSent, setOtpSent] = useState(false);
  const [otpDigits, setOtpDigits] = useState(["", "", "", ""]);
  const [authError, setAuthError] = useState<string | null>(null);

  // Modals
  const [forgotModalOpen, setForgotModalOpen] = useState(false);
  const [forgotContact, setForgotContact] = useState("");
  const [forgotDone, setForgotDone] = useState(false);

  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [resetRoll, setResetRoll] = useState("NS-2026-101");
  const [resetOtp, setResetOtp] = useState("");
  const [resetStep, setResetStep] = useState<"request" | "verify" | "done">("request");

  const handlePrincipalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (!pUser.trim() || !pPass.trim()) {
      setAuthError("Please enter your username and password.");
      return;
    }
    router.push("/principal");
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
    <div className="min-h-screen bg-[#FAF6EE] text-[#2B1D12]">
      <SiteHeader />

      <main className="mx-auto max-w-xl px-4 py-10 sm:px-6">
        {/* Subtle Non-Intrusive Demo Mode Banner */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#B92B27]/40 bg-white px-4 py-3 text-xs">
          <div className="flex items-center gap-2 text-[#6B5847]">
            <Sparkles className="h-4 w-4 shrink-0 text-[#B92B27]" />
            <span>
              <strong className="text-[#2B1D12]">Demo Mode:</strong> Use OTP{" "}
              <code className="rounded bg-[#FAF6EE] px-1.5 py-0.5 font-semibold text-[#2B1D12]">
                1234
              </code>{" "}
              or click Quick Enter.
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => router.push("/principal")}
              className="rounded-full border border-[#D4A83C]/35 bg-[#FAF6EE] px-2.5 py-1 font-semibold text-[#2B1D12] hover:border-[#B92B27]"
            >
              Principal
            </button>
            <button
              type="button"
              onClick={() => router.push("/staff")}
              className="rounded-full border border-[#D4A83C]/35 bg-[#FAF6EE] px-2.5 py-1 font-semibold text-[#2B1D12] hover:border-[#B92B27]"
            >
              Staff
            </button>
            <button
              type="button"
              onClick={() => router.push("/parent")}
              className="rounded-full border border-[#D4A83C]/35 bg-[#FAF6EE] px-2.5 py-1 font-semibold text-[#2B1D12] hover:border-[#B92B27]"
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
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B92B27]">
              Nissi School Portal
            </p>
            <h1 className="font-heading mt-1.5 text-2xl font-bold text-[#2B1D12] sm:text-3xl">
              Welcome Back
            </h1>
            <p className="mt-1 text-sm text-[#6B5847]">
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
              trackColor="#EFE7D8"
              thumbColor="#B92B27"
              textColor="#2B1D12"
              activeTextColor="#FAF6EE"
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
                <label className="block text-xs font-semibold text-[#2B1D12]">
                  Username
                </label>
                <input
                  type="text"
                  value={pUser}
                  onChange={(e) => setPUser(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#D4A83C]/35 bg-[#FAF6EE] px-4 py-3 text-sm outline-none focus:border-[#B92B27]"
                  placeholder="Enter Principal username"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#2B1D12]">
                  Password
                </label>
                <input
                  type="password"
                  value={pPass}
                  onChange={(e) => setPPass(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#D4A83C]/35 bg-[#FAF6EE] px-4 py-3 text-sm outline-none focus:border-[#B92B27]"
                  placeholder="Enter password"
                />
              </div>

              <div className="flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setForgotDone(false);
                    setForgotModalOpen(true);
                  }}
                  className="font-semibold text-[#B92B27] hover:underline"
                >
                  Forgot Password?
                </button>
                <button
                  type="button"
                  onClick={() => router.push("/staff")}
                  className="font-medium text-[#6B5847] hover:text-[#2B1D12]"
                >
                  Go to Teacher Workspace →
                </button>
              </div>

              <button
                type="submit"
                data-cursor="pointer"
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#2B1D12] py-3 text-sm font-semibold text-[#FAF6EE] transition-transform hover:scale-[1.01]"
              >
                <KeyRound className="h-4 w-4 text-[#B92B27]" />
                Sign In to Principal Command Center
              </button>
            </form>
          )}

          {/* STUDENT TAB */}
          {activeTab === "student" && (
            <form onSubmit={handleStudentSubmit} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#2B1D12]">
                  Admission / Roll Number
                </label>
                <input
                  type="text"
                  value={sRoll}
                  onChange={(e) => setSRoll(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#D4A83C]/35 bg-[#FAF6EE] px-4 py-3 text-sm outline-none focus:border-[#B92B27]"
                  placeholder="e.g. NS-2026-101"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#2B1D12]">
                  Password
                </label>
                <input
                  type="password"
                  value={sPass}
                  onChange={(e) => setSPass(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#D4A83C]/35 bg-[#FAF6EE] px-4 py-3 text-sm outline-none focus:border-[#B92B27]"
                  placeholder="Enter student password"
                />
              </div>

              <div className="flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setResetStep("request");
                    setResetOtp("");
                    setResetModalOpen(true);
                  }}
                  className="font-semibold text-[#B92B27] hover:underline"
                >
                  Reset Password (Parent Phone OTP)
                </button>
              </div>

              <button
                type="submit"
                data-cursor="pointer"
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#2B1D12] py-3 text-sm font-semibold text-[#FAF6EE] transition-transform hover:scale-[1.01]"
              >
                Enter Student & Kids Hub
                <ArrowRight className="h-4 w-4 text-[#B92B27]" />
              </button>
            </form>
          )}

          {/* PARENT TAB (OTP DIRECT LOGIN) */}
          {activeTab === "parent" && (
            <form onSubmit={handleParentSubmit} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#2B1D12]">
                  Registered Parent Mobile Number
                </label>
                <div className="mt-1.5 flex items-center rounded-xl border border-[#D4A83C]/35 bg-[#FAF6EE] px-3">
                  <span className="border-r border-[#D4A83C]/35 pr-3 text-sm font-semibold text-[#6B5847]">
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
                    <label className="block text-xs font-semibold text-[#2B1D12]">
                      Enter 4-Digit OTP
                    </label>
                    <button
                      type="button"
                      onClick={() => setOtpDigits(["1", "2", "3", "4"])}
                      className="text-xs font-semibold text-[#B92B27] hover:underline"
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
                        className="h-12 rounded-xl border border-[#D4A83C]/35 bg-[#FAF6EE] text-center text-lg font-bold text-[#2B1D12] outline-none focus:border-[#B92B27]"
                      />
                    ))}
                  </div>
                </div>
              )}

              <button
                type="submit"
                data-cursor="pointer"
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#2B1D12] py-3 text-sm font-semibold text-[#FAF6EE] transition-transform hover:scale-[1.01]"
              >
                <Smartphone className="h-4 w-4 text-[#B92B27]" />
                {otpSent ? "Verify OTP & Open Parent Portal" : "Send OTP"}
              </button>
            </form>
          )}
        </motion.div>
      </main>

      {/* Principal Forgot Password Modal */}
      {forgotModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B1D12]/50 p-4 backdrop-blur-xs">
          <div className="glass-light w-full max-w-md rounded-3xl p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-lg font-bold text-[#2B1D12]">
                Principal Account Recovery
              </h2>
              <button
                type="button"
                onClick={() => setForgotModalOpen(false)}
                className="rounded-lg p-1 text-[#6B5847] hover:bg-[#FAF6EE]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {forgotDone ? (
              <div className="mt-4 space-y-4">
                <div className="flex items-start gap-3 rounded-2xl bg-emerald-50 p-4 text-xs text-emerald-800">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                  <p>
                    Simulated recovery link and temporary code sent to{" "}
                    <strong>{forgotContact || "registered school contact"}</strong>.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setForgotModalOpen(false)}
                  className="w-full rounded-full bg-[#2B1D12] py-2.5 text-sm font-semibold text-white"
                >
                  Back to Login
                </button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setForgotDone(true);
                }}
                className="mt-4 space-y-4"
              >
                <p className="text-xs leading-relaxed text-[#6B5847]">
                  Enter your registered school email or mobile number to receive a
                  recovery link.
                </p>
                <input
                  type="text"
                  required
                  value={forgotContact}
                  onChange={(e) => setForgotContact(e.target.value)}
                  placeholder="Email or 10-digit mobile number"
                  className="w-full rounded-xl border border-[#D4A83C]/35 bg-[#FAF6EE] px-4 py-2.5 text-sm outline-none focus:border-[#B92B27]"
                />
                <button
                  type="submit"
                  className="w-full rounded-full bg-[#2B1D12] py-2.5 text-sm font-semibold text-white"
                >
                  Send Recovery Link
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Student Reset Password Modal (Simulated OTP to Parent Phone) */}
      {resetModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B1D12]/50 p-4 backdrop-blur-xs">
          <div className="glass-light w-full max-w-md rounded-3xl p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-lg font-bold text-[#2B1D12]">
                Reset Student Password
              </h2>
              <button
                type="button"
                onClick={() => setResetModalOpen(false)}
                className="rounded-lg p-1 text-[#6B5847] hover:bg-[#FAF6EE]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {resetStep === "request" && (
              <div className="mt-4 space-y-4">
                <p className="text-xs leading-relaxed text-[#6B5847]">
                  We will send a simulated verification OTP to the parent&apos;s
                  registered mobile number for this roll number.
                </p>
                <input
                  type="text"
                  value={resetRoll}
                  onChange={(e) => setResetRoll(e.target.value)}
                  className="w-full rounded-xl border border-[#D4A83C]/35 bg-[#FAF6EE] px-4 py-2.5 text-sm outline-none focus:border-[#B92B27]"
                  placeholder="Student Roll Number"
                />
                <button
                  type="button"
                  onClick={() => setResetStep("verify")}
                  className="w-full rounded-full bg-[#2B1D12] py-2.5 text-sm font-semibold text-white"
                >
                  Send OTP to Parent&apos;s Phone
                </button>
              </div>
            )}

            {resetStep === "verify" && (
              <div className="mt-4 space-y-4">
                <p className="text-xs text-[#6B5847]">
                  Simulated OTP sent to parent&apos;s phone (use{" "}
                  <strong>1234</strong>).
                </p>
                <input
                  type="text"
                  value={resetOtp}
                  onChange={(e) => setResetOtp(e.target.value)}
                  placeholder="Enter 4-digit OTP (1234)"
                  className="w-full rounded-xl border border-[#D4A83C]/35 bg-[#FAF6EE] px-4 py-2.5 text-sm outline-none focus:border-[#B92B27]"
                />
                <button
                  type="button"
                  onClick={() => setResetStep("done")}
                  className="w-full rounded-full bg-[#2B1D12] py-2.5 text-sm font-semibold text-white"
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
                  className="w-full rounded-full bg-[#2B1D12] py-2.5 text-sm font-semibold text-white"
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
