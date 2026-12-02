import React, { useState, useEffect, useRef } from 'react';
import {
  ShieldCheck,
  Mail,
  Lock,
  ArrowRight,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  KeyRound,
  Eye,
  EyeOff,
  Sparkles,
  ArrowLeft,
  Info,
  Check
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { authService } from '../../services/authService';
import type { NavRoute } from '../layout/Sidebar';

interface OtpVerificationViewProps {
  onNavigate: (route: NavRoute, payload?: any) => void;
  onOpenAuthModal: (mode?: 'login' | 'register') => void;
  initialEmail?: string;
  initialMode?: 'register' | 'reset';
  initialDevOtp?: string;
}

export const OtpVerificationView: React.FC<OtpVerificationViewProps> = ({
  onNavigate,
  onOpenAuthModal,
  initialEmail = '',
  initialMode = 'register',
  initialDevOtp,
}) => {
  // Verification Purpose: 'register' = Activate Account, 'reset' = Reset Password
  const [purpose, setPurpose] = useState<'register' | 'reset'>(initialMode);

  // Email State
  const [email, setEmail] = useState(() => {
    if (initialEmail) return initialEmail;
    // Check URL parameters
    const params = new URLSearchParams(window.location.search);
    const urlEmail = params.get('email');
    if (urlEmail) return urlEmail;
    // Check local storage for last pending registration
    return localStorage.getItem('biosphere_pending_otp_email') || '';
  });

  // 6-digit pin array
  const [digits, setDigits] = useState<string[]>(['', '', '', '', '', '']);
  const digitInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Password reset fields
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Status & feedback
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [isVerified, setIsVerified] = useState(false);
  const [devOtp, setDevOtp] = useState<string | null>(() => {
    if (initialDevOtp) return initialDevOtp;
    if (typeof window !== 'undefined') {
      return localStorage.getItem('biosphere_pending_dev_otp') || null;
    }
    return null;
  });

  // Auto-focus first digit on mount
  useEffect(() => {
    if (digitInputRefs.current[0]) {
      digitInputRefs.current[0].focus();
    }
  }, [purpose]);

  // Handle URL query parameters and prop updates
  useEffect(() => {
    if (initialEmail) {
      setEmail(initialEmail);
    }
    if (initialMode) {
      setPurpose(initialMode);
    }
    if (initialDevOtp) {
      setDevOtp(initialDevOtp);
    } else {
      const storedDevOtp = localStorage.getItem('biosphere_pending_dev_otp');
      if (storedDevOtp) setDevOtp(storedDevOtp);
    }
    const params = new URLSearchParams(window.location.search);
    const urlEmail = params.get('email');
    if (urlEmail && !initialEmail) {
      setEmail(urlEmail);
    }
    const urlMode = params.get('mode') || params.get('type');
    if (urlMode === 'reset' || urlMode === 'password_reset') {
      setPurpose('reset');
    } else if (urlMode === 'register' || urlMode === 'verify') {
      setPurpose('register');
    }
  }, [initialEmail, initialMode, initialDevOtp]);

  // Live countdown timer for resend cooldown
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const interval = setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [resendCooldown]);

  // Combined code string
  const otpCode = digits.join('');

  // Handle individual digit change
  const handleDigitChange = (index: number, value: string) => {
    // Only accept numeric characters
    const cleanValue = value.replace(/\D/g, '');

    if (!cleanValue) {
      const nextDigits = [...digits];
      nextDigits[index] = '';
      setDigits(nextDigits);
      return;
    }

    // If user pasted multiple digits (6 digits or more)
    if (cleanValue.length >= 6) {
      handlePastedCode(cleanValue);
      return;
    }

    // If user typed into an already filled box, take the newest typed character
    const charToSet = cleanValue.length > 1 ? cleanValue.slice(-1) : cleanValue;

    const nextDigits = [...digits];
    nextDigits[index] = charToSet;
    setDigits(nextDigits);

    // Auto-advance focus to next input
    if (index < 5 && charToSet) {
      digitInputRefs.current[index + 1]?.focus();
    }
  };

  // Handle Backspace and Arrow navigation
  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      if (!digits[index] && index > 0) {
        // Move focus backward and clear previous box
        const nextDigits = [...digits];
        nextDigits[index - 1] = '';
        setDigits(nextDigits);
        digitInputRefs.current[index - 1]?.focus();
      } else {
        const nextDigits = [...digits];
        nextDigits[index] = '';
        setDigits(nextDigits);
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      digitInputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      digitInputRefs.current[index + 1]?.focus();
    }
  };

  // Handle pasting full 6-digit OTP
  const handlePastedCode = (pastedText: string) => {
    const numericOnly = pastedText.replace(/\D/g, '').slice(0, 6);
    if (!numericOnly) return;

    const nextDigits = ['', '', '', '', '', ''];
    for (let i = 0; i < numericOnly.length; i++) {
      nextDigits[i] = numericOnly[i];
    }
    setDigits(nextDigits);

    // Focus last filled box or 6th box
    const targetIdx = Math.min(numericOnly.length, 5);
    digitInputRefs.current[targetIdx]?.focus();
  };

  const handlePasteEvent = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedText = e.clipboardData.getData('text');
    handlePastedCode(pastedText);
  };

  // Submit OTP Verification
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      setError('Please provide your Gmail address to verify.');
      return;
    }

    if (otpCode.length !== 6) {
      setError('Please enter the complete 6-digit OTP code.');
      return;
    }

    setLoading(true);

    try {
      if (purpose === 'register') {
        // Verify Registration Code & Activate Account
        const res = await authService.verifyRegistrationCode(cleanEmail, otpCode);
        if (res.success) {
          setIsVerified(true);
          setSuccessMessage(res.message || 'Account activated successfully!');
          localStorage.removeItem('biosphere_pending_otp_email');
          localStorage.removeItem('biosphere_pending_dev_otp');

          // Trigger festive confetti celebration
          try {
            confetti({
              particleCount: 80,
              spread: 70,
              origin: { y: 0.6 },
              colors: ['#06b6d4', '#14b8a6', '#3b82f6', '#10b981'],
            });
          } catch (e) {
            // Ignore if canvas isn't supported
          }
        } else {
          setError(res.error || 'Verification failed. Please check the code.');
        }
      } else {
        // Reset Password with OTP
        if (!newPassword || newPassword.length < 8) {
          setError('New password must be at least 8 characters long.');
          setLoading(false);
          return;
        }

        if (newPassword !== confirmPassword) {
          setError('Passwords do not match. Please re-type your new password.');
          setLoading(false);
          return;
        }

        const res = await authService.verifyAndResetPassword({
          email: cleanEmail,
          code: otpCode,
          newPassword,
          confirmNewPassword: confirmPassword,
        });

        if (res.success) {
          setIsVerified(true);
          setSuccessMessage(res.message || 'Password successfully updated! You can now log in.');
          localStorage.removeItem('biosphere_pending_otp_email');
          localStorage.removeItem('biosphere_pending_dev_otp');

          try {
            confetti({
              particleCount: 60,
              spread: 60,
              origin: { y: 0.6 },
              colors: ['#06b6d4', '#10b981', '#f59e0b'],
            });
          } catch (e) {
            // ignore
          }
        } else {
          setError(res.error || 'Password reset failed. Please check your code.');
        }
      }
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred during OTP verification.');
    } finally {
      setLoading(false);
    }
  };

  // Resend OTP Code
  const handleResend = async () => {
    if (resendCooldown > 0 || resending) return;

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      setError('Please enter your email address to request a new code.');
      return;
    }

    setError(null);
    setResending(true);

    try {
      const type = purpose === 'reset' ? 'password_reset' : 'register';
      const res = await authService.resendCode(cleanEmail, type);

      if (res.success) {
        setResendCooldown(60);
        if (res.devOtp) setDevOtp(res.devOtp);
        setSuccessMessage('A fresh 6-digit OTP code has been dispatched to your Gmail inbox.');
        // Clear digits for re-entry
        setDigits(['', '', '', '', '', '']);
        digitInputRefs.current[0]?.focus();
      } else {
        setError(res.error || 'Failed to resend code. Please wait a minute and try again.');
      }
    } catch (err: any) {
      setError(err.message || 'Network error while requesting a new code.');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#07111F] text-slate-100 p-4 sm:p-6 lg:p-8 flex items-center justify-center animate-fade-in select-none">
      <div className="w-full max-w-xl">
        {/* Navigation Breadcrumb / Back button */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => onNavigate('dashboard')}
            className="flex items-center gap-2 text-xs font-semibold text-slate-300 hover:text-[#65E6F2] transition py-1.5 px-3 rounded-xl hover:bg-[#0B1728]"
          >
            <ArrowLeft className="w-4 h-4 text-[#19D3C5]" /> Back to Dashboard
          </button>

          <span className="text-[11px] font-mono px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/30 text-[#65E6F2] flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#19D3C5] animate-pulse" />
            OTP Verification Gateway
          </span>
        </div>

        {/* Main Glassmorphic Card */}
        <div className="liquid-glass-elevated border border-teal-500/25 rounded-3xl shadow-2xl p-6 sm:p-8 overflow-hidden relative">
          {/* Subtle Cyberpunk Gradient Glow in background */}
          <div className="absolute -top-24 -right-24 w-60 h-60 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-60 h-60 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

          {/* Header */}
          <div className="text-center space-y-2 mb-6">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-cyan-600 via-teal-500 to-cyan-400 p-0.5 shadow-lg shadow-cyan-950/80 mb-1">
              <div className="w-full h-full bg-[#0a0f1d] rounded-[14px] flex items-center justify-center">
                <ShieldCheck className="w-7 h-7 text-cyan-400" />
              </div>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
              One-Time Password (OTP) Verification
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-md mx-auto leading-relaxed">
              Enter the 6-digit numeric passcode sent to your verified Gmail inbox to activate your account or authorize credentials.
            </p>
          </div>

          {/* Mode Switcher Tabs */}
          {!isVerified && (
            <div className="grid grid-cols-2 p-1.5 bg-slate-950/80 border border-slate-800/80 rounded-2xl mb-6 text-xs font-semibold">
              <button
                type="button"
                onClick={() => {
                  setPurpose('register');
                  setError(null);
                  setSuccessMessage(null);
                }}
                className={`py-2 rounded-xl transition flex items-center justify-center gap-2 ${
                  purpose === 'register'
                    ? 'bg-gradient-to-r from-cyan-600 to-teal-500 text-white shadow-md shadow-cyan-950'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" /> Activate Account
              </button>

              <button
                type="button"
                onClick={() => {
                  setPurpose('reset');
                  setError(null);
                  setSuccessMessage(null);
                }}
                className={`py-2 rounded-xl transition flex items-center justify-center gap-2 ${
                  purpose === 'reset'
                    ? 'bg-gradient-to-r from-cyan-600 to-teal-500 text-white shadow-md shadow-cyan-950'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <KeyRound className="w-3.5 h-3.5" /> Reset Password
              </button>
            </div>
          )}

          {/* Feedback Banners */}
          {error && (
            <div className="mb-5 p-3.5 rounded-2xl bg-rose-950/50 border border-rose-500/40 text-xs text-rose-300 flex items-start gap-2.5 animate-shake shadow-lg">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <div className="leading-relaxed">{error}</div>
            </div>
          )}

          {successMessage && (
            <div className="mb-5 p-3.5 rounded-2xl bg-emerald-950/50 border border-emerald-500/40 text-xs text-emerald-300 flex items-start gap-2.5 shadow-lg">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <div className="leading-relaxed">{successMessage}</div>
            </div>
          )}

          {/* VERIFIED SUCCESS CARD */}
          {isVerified ? (
            <div className="text-center py-6 space-y-5 animate-scale-up">
              <div className="w-16 h-16 rounded-full bg-emerald-500/20 border-2 border-emerald-400 text-emerald-400 flex items-center justify-center mx-auto shadow-xl shadow-emerald-950">
                <Check className="w-8 h-8 stroke-[3]" />
              </div>

              <div className="space-y-1">
                <h3 className="text-lg font-bold text-white">
                  {purpose === 'register' ? 'Account Activated Successfully!' : 'Password Reset Complete!'}
                </h3>
                <p className="text-xs text-slate-300">
                  {purpose === 'register'
                    ? `Welcome aboard! Your identity (${email}) is now verified with full platform access.`
                    : 'Your password has been securely updated. You can now log in with your new credentials.'}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <button
                  onClick={() => onOpenAuthModal('login')}
                  className="w-full sm:w-auto px-6 py-2.5 bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 text-white font-bold text-xs rounded-xl transition shadow-lg shadow-cyan-950 flex items-center justify-center gap-2"
                >
                  <KeyRound className="w-4 h-4" /> Log In to Your Account
                </button>

                <button
                  onClick={() => onNavigate('3d-only')}
                  className="w-full sm:w-auto px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-slate-200 hover:text-white font-bold text-xs rounded-xl transition border border-slate-700 flex items-center justify-center gap-2"
                >
                  Explore 3D Anatomy <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            /* VERIFICATION FORM */
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Email Address Input */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center justify-between">
                  <span>Registered Gmail Address</span>
                  <span className="text-[10px] text-cyan-400 font-normal">Must match destination inbox</span>
                </label>
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="student@gmail.com"
                      className="w-full bg-slate-950/80 border border-slate-700 focus:border-cyan-400 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none transition shadow-inner"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleResend}
                    disabled={resendCooldown > 0 || resending || !email.trim()}
                    className={`shrink-0 px-4 py-2.5 rounded-xl font-bold text-xs transition flex items-center gap-1.5 shadow ${
                      resendCooldown > 0
                        ? 'bg-slate-800 text-slate-400 border border-slate-700 cursor-not-allowed'
                        : 'bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 text-white shadow-cyan-950 disabled:opacity-50'
                    }`}
                  >
                    {resending ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <KeyRound className="w-3.5 h-3.5" />
                    )}
                    {resendCooldown > 0 ? `${resendCooldown}s` : 'Send OTP'}
                  </button>
                </div>
              </div>

              {/* Dev Quick Fill Banner */}
              {devOtp && (
                <div className="p-3 rounded-2xl bg-cyan-950/80 border border-cyan-500/50 text-xs text-cyan-300 flex items-center justify-between shadow-lg animate-fade-in">
                  <span className="flex items-center gap-1.5 font-medium">
                    <KeyRound className="w-4 h-4 text-cyan-400" />
                    Quick Fill Code: <strong className="font-mono text-white text-sm">{devOtp}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => handlePastedCode(devOtp)}
                    className="px-3 py-1 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg text-xs font-bold transition shadow"
                  >
                    Auto-Fill
                  </button>
                </div>
              )}

              {/* 6-Digit OTP Box Grid */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                    <KeyRound className="w-3.5 h-3.5 text-cyan-400" /> 6-Digit Verification Code
                  </label>
                  <span className="text-[11px] text-slate-400">
                    {6 - digits.filter(Boolean).length === 0 ? (
                      <span className="text-emerald-400 font-semibold flex items-center gap-1">
                        <Check className="w-3 h-3" /> Complete
                      </span>
                    ) : (
                      `${6 - digits.filter(Boolean).length} digits remaining`
                    )}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-1.5 sm:gap-2.5">
                  {digits.map((digit, idx) => (
                    <React.Fragment key={idx}>
                      {idx === 3 && (
                        <div className="text-slate-600 font-bold select-none text-base hidden sm:block">
                          —
                        </div>
                      )}
                      <input
                        ref={(el) => {
                          digitInputRefs.current[idx] = el;
                        }}
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        maxLength={2}
                        value={digit}
                        onChange={(e) => handleDigitChange(idx, e.target.value)}
                        onKeyDown={(e) => handleKeyDown(idx, e)}
                        onPaste={handlePasteEvent}
                        className={`w-11 h-13 sm:w-13 sm:h-15 text-center font-mono text-xl sm:text-2xl font-extrabold rounded-2xl bg-slate-950 border transition-all duration-150 focus:outline-none ${
                          digit
                            ? 'border-cyan-400 text-cyan-300 bg-cyan-950/30 shadow-lg shadow-cyan-950/50 scale-[1.02]'
                            : 'border-slate-800 text-white focus:border-cyan-500 focus:bg-slate-900'
                        }`}
                      />
                    </React.Fragment>
                  ))}
                </div>
              </div>

              {/* Password Reset Extra Fields */}
              {purpose === 'reset' && (
                <div className="space-y-3 pt-2 border-t border-slate-800/80 animate-fade-in">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      New Password (Min 8 characters)
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full bg-slate-950/80 border border-slate-700 focus:border-cyan-400 rounded-xl pl-10 pr-10 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none transition shadow-inner"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-2.5 text-slate-400 hover:text-white"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Confirm New Password
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full bg-slate-950/80 border border-slate-700 focus:border-cyan-400 rounded-xl pl-10 pr-10 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none transition shadow-inner"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading || otpCode.length !== 6 || !email.trim()}
                className="w-full py-3 px-4 bg-gradient-to-r from-cyan-600 via-teal-500 to-cyan-500 hover:from-cyan-500 hover:to-teal-400 text-white font-bold text-xs sm:text-sm rounded-xl transition shadow-lg shadow-cyan-950/80 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed group"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" /> Verifying Code with DynamoDB...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4 group-hover:scale-110 transition" />
                    {purpose === 'register' ? 'Verify OTP & Activate Account' : 'Confirm OTP & Reset Password'}
                  </>
                )}
              </button>

              {/* Resend OTP & Help options */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 text-xs border-t border-slate-800/80">
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={resendCooldown > 0 || resending || !email.trim()}
                  className={`font-semibold flex items-center gap-1.5 transition ${
                    resendCooldown > 0 || !email.trim()
                      ? 'text-slate-500 cursor-not-allowed'
                      : 'text-cyan-400 hover:text-cyan-300 hover:underline'
                  }`}
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${resending ? 'animate-spin' : ''}`} />
                  {resendCooldown > 0
                    ? `Resend available in ${resendCooldown}s`
                    : resending
                    ? 'Dispatching email...'
                    : 'Resend Verification Code'}
                </button>

                <div className="flex items-center gap-3 text-slate-400">
                  <button
                    type="button"
                    onClick={() => onOpenAuthModal('login')}
                    className="hover:text-cyan-300 transition"
                  >
                    Back to Log In
                  </button>
                  <span>•</span>
                  <button
                    type="button"
                    onClick={() => onOpenAuthModal('register')}
                    className="hover:text-cyan-300 transition"
                  >
                    Create New Account
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>

        {/* Security & Helpful Tips Card */}
        <div className="mt-6 bg-[#0a0f1d]/70 border border-slate-800/80 rounded-2xl p-4 sm:p-5 text-xs text-slate-400 space-y-2">
          <div className="flex items-center gap-2 font-bold text-slate-200">
            <Info className="w-4 h-4 text-cyan-400" />
            <span>Help & Troubleshooting Tips</span>
          </div>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-slate-400">
            <li className="flex items-start gap-1.5">
              <span className="text-cyan-400">•</span>
              <span>
                <strong>Gmail Sender:</strong> Official codes are sent from our verified address.
              </span>
            </li>
            <li className="flex items-start gap-1.5">
              <span className="text-cyan-400">•</span>
              <span>
                <strong>Check Spam:</strong> Check your Spam, Junk, or Promotions category if not received in 1 minute.
              </span>
            </li>
            <li className="flex items-start gap-1.5">
              <span className="text-cyan-400">•</span>
              <span>
                <strong>Expiration:</strong> Each code is cryptographically salted and valid for 10 minutes.
              </span>
            </li>
            <li className="flex items-start gap-1.5">
              <span className="text-cyan-400">•</span>
              <span>
                <strong>Safety:</strong> After 5 incorrect attempts, the code is invalidated for account security.
              </span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};
