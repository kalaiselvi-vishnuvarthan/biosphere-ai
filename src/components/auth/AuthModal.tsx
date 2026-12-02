import React, { useState, useEffect, useRef } from 'react';
import { authService, type AuthUser, type SavedAccount } from '../../services/authService';
import {
  X,
  Mail,
  Lock,
  User,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  Sparkles,
  ArrowRight,
  RefreshCw,
  KeyRound,
  ShieldCheck,
  Compass,
  UserPlus,
} from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (user: AuthUser) => void;
  initialMode?: 'login' | 'register' | 'forgot_password';
  initialEmail?: string;
}

type AuthMode = 'login' | 'register' | 'forgot_password';

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  initialMode = 'login',
  initialEmail = '',
}) => {
  const [mode, setMode] = useState<AuthMode>(() => {
    if (initialMode === 'register') return 'register';
    if (initialMode === 'forgot_password') return 'forgot_password';
    return 'login';
  });

  // Saved accounts for fast login
  const [savedAccounts, setSavedAccounts] = useState<SavedAccount[]>(() => authService.getSavedAccounts());
  const [addingNewAccount, setAddingNewAccount] = useState(false);

  // Login Form State
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Registration Form State (STRICT SINGLE-PAGE FLOW)
  // 1. Full name
  // 2. Email address + Send OTP button
  // 3. OTP input + Verify OTP button (revealed after OTP is sent)
  // 4. Password
  // 5. Re-enter password
  // 6. Create Account button
  const [regFullName, setRegFullName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regOtpCode, setRegOtpCode] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');

  const [sendingRegOtp, setSendingRegOtp] = useState(false);
  const [regOtpSent, setRegOtpSent] = useState(false);
  const [regOtpSentEmail, setRegOtpSentEmail] = useState('');
  const [verifyingRegOtp, setVerifyingRegOtp] = useState(false);
  const [isRegOtpVerified, setIsRegOtpVerified] = useState(false);
  const [regCooldown, setRegCooldown] = useState(0);

  const [creatingAccount, setCreatingAccount] = useState(false);
  const [regError, setRegError] = useState<string | null>(null);
  const [regSuccess, setRegSuccess] = useState<string | null>(null);

  // Forgot Password Form State (STRICT SINGLE-PAGE FLOW)
  // 1. Email address + Send OTP button
  // 2. OTP input + Verify OTP button (revealed after OTP is sent)
  // 3. New password (revealed after OTP verified)
  // 4. Re-enter new password (revealed after OTP verified)
  // 5. Reset Password button
  const [resetEmail, setResetEmail] = useState('');
  const [resetOtpCode, setResetOtpCode] = useState('');
  const [resetNewPassword, setResetNewPassword] = useState('');
  const [resetConfirmPassword, setResetConfirmPassword] = useState('');

  const [sendingResetOtp, setSendingResetOtp] = useState(false);
  const [resetOtpSent, setResetOtpSent] = useState(false);
  const [resetOtpSentEmail, setResetOtpSentEmail] = useState('');
  const [verifyingResetOtp, setVerifyingResetOtp] = useState(false);
  const [isResetOtpVerified, setIsResetOtpVerified] = useState(false);
  const [resetCooldown, setResetCooldown] = useState(0);

  const [resettingPassword, setResettingPassword] = useState(false);
  const [resetCompleted, setResetCompleted] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);
  const [resetSuccess, setResetSuccess] = useState<string | null>(null);

  // Visibility toggle for password fields
  const [showPassword, setShowPassword] = useState(false);

  // Track previous open state to initialize ONLY on freshly opened modal
  const prevIsOpenRef = useRef(false);

  useEffect(() => {
    // Only run initialization when modal transitions from closed to open
    if (isOpen && !prevIsOpenRef.current) {
      setLoginError(null);
      setRegError(null);
      setRegSuccess(null);
      setResetError(null);
      setResetSuccess(null);
      setResetCompleted(false);

      setRegOtpSent(false);
      setRegOtpSentEmail('');
      setIsRegOtpVerified(false);
      setRegOtpCode('');
      setRegCooldown(0);
      setRegFullName('');
      setRegPassword('');
      setRegConfirmPassword('');

      setResetOtpSent(false);
      setResetOtpSentEmail('');
      setIsResetOtpVerified(false);
      setResetOtpCode('');
      setResetCooldown(0);
      setResetNewPassword('');
      setResetConfirmPassword('');
      setLoginPassword('');

      const accounts = authService.getSavedAccounts();
      setSavedAccounts(accounts);

      const effectiveEmail = initialEmail || '';
      if (effectiveEmail) {
        setRegEmail(effectiveEmail);
        setResetEmail(effectiveEmail);
        setLoginEmail(effectiveEmail);
      } else {
        setRegEmail('');
        setResetEmail('');
      }

      if (initialMode === 'register') {
        setMode('register');
      } else if (initialMode === 'forgot_password') {
        setMode('forgot_password');
      } else {
        setMode('login');
        if (accounts.length > 0 && !effectiveEmail) {
          setLoginEmail(accounts[0].user.email);
          setAddingNewAccount(false);
        }
      }
    }
    prevIsOpenRef.current = isOpen;
  }, [isOpen, initialMode, initialEmail]);

  // Cooldown countdown timers
  useEffect(() => {
    if (regCooldown <= 0) return;
    const timer = setInterval(() => {
      setRegCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [regCooldown]);

  useEffect(() => {
    if (resetCooldown <= 0) return;
    const timer = setInterval(() => {
      setResetCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resetCooldown]);

  if (!isOpen) return null;

  // =========================================================================
  // LOGIN HANDLERS
  // =========================================================================
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoginLoading(true);

    try {
      const res = await authService.login(loginEmail, loginPassword);
      if (res.success && res.user) {
        setSavedAccounts(authService.getSavedAccounts());
        setTimeout(() => {
          onSuccess?.(res.user!);
          onClose();
        }, 300);
      } else {
        setLoginError(res.error || 'Login failed. Please verify your credentials.');
      }
    } finally {
      setLoginLoading(false);
    }
  };

  const handleGuestSubmit = async () => {
    setLoginLoading(true);
    try {
      const res = await authService.continueAsGuest();
      setTimeout(() => {
        onSuccess?.(res.user);
        onClose();
      }, 300);
    } finally {
      setLoginLoading(false);
    }
  };

  // =========================================================================
  // REGISTRATION HANDLERS (Everything on one single page)
  // =========================================================================
  const handleSendRegisterOtp = async (e?: React.SyntheticEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (regCooldown > 0 || sendingRegOtp) return;
    setRegError(null);
    setRegSuccess(null);

    const cleanEmail = regEmail.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!cleanEmail || !emailRegex.test(cleanEmail)) {
      setRegError('Please enter a valid email address.');
      return;
    }

    // Safe diagnostic logging (Section 7)
    const maskedEmail = cleanEmail.replace(/(.{2})(.*)(@.*)/, '$1***$3');
    console.log(`[BioSphere AI Diagnostic] 🚀 OTP request started for: ${maskedEmail}`);
    console.log(`[BioSphere AI Diagnostic] Auth state before request: ${authService.getState().isAuthenticated ? 'Authenticated' : 'Unauthenticated'}`);

    setRegEmail(cleanEmail);
    setSendingRegOtp(true);
    try {
      const res = await authService.requestRegistrationCode({
        fullName: regFullName.trim() || 'Student',
        email: cleanEmail,
        password: regPassword,
        confirmPassword: regConfirmPassword,
      });

      console.log(`[BioSphere AI Diagnostic] 📩 Backend response received: success=${res.success}`);
      console.log(`[BioSphere AI Diagnostic] Auth state after request: ${authService.getState().isAuthenticated ? 'Authenticated' : 'Unauthenticated'}`);

      if (res.success) {
        setRegOtpSentEmail(cleanEmail);
        setRegOtpSent(true);
        setIsRegOtpVerified(false);
        setRegCooldown(60);
        setRegSuccess('OTP sent to your email. Please check your inbox.');
        console.log(`[BioSphere AI Diagnostic] 👁️ OTP input visibility state updated: regOtpSent=true on registration page`);
      } else {
        setRegError(res.error || 'Failed to dispatch verification code.');
      }
    } catch (err: any) {
      console.error(`[BioSphere AI Diagnostic] ❌ Exception during registration OTP request:`, err.message);
      setRegError(err.message || 'Failed to send OTP code.');
    } finally {
      setSendingRegOtp(false);
    }
  };

  const handleVerifyRegisterOtp = async (e?: React.SyntheticEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (verifyingRegOtp) return;
    setRegError(null);
    setRegSuccess(null);

    const cleanEmail = regEmail.trim().toLowerCase();
    const cleanCode = regOtpCode.trim();

    if (!cleanCode || cleanCode.length !== 6) {
      setRegError('Please enter the complete 6-digit verification code.');
      return;
    }

    setVerifyingRegOtp(true);
    try {
      const res = await authService.verifyRegistrationOtp(cleanEmail, cleanCode);
      if (res.success) {
        setIsRegOtpVerified(true);
        setRegSuccess('✓ Email verified successfully! You can now create your account.');
        console.log(`[BioSphere AI Diagnostic] ✓ OTP verified successfully for registration`);
      } else {
        setRegError(res.error || 'Invalid verification code. Please check and try again.');
      }
    } catch (err: any) {
      console.error(`[BioSphere AI Diagnostic] ❌ Exception during registration OTP verification:`, err.message);
      setRegError(err.message || 'Failed to verify verification code.');
    } finally {
      setVerifyingRegOtp(false);
    }
  };

  const handleCreateAccountSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError(null);
    setRegSuccess(null);

    const cleanName = regFullName.trim();
    const cleanEmail = regEmail.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    // Field Validations
    if (!cleanName || cleanName.length < 2) {
      setRegError('Please enter your full name (at least 2 characters).');
      return;
    }

    if (!cleanEmail || !emailRegex.test(cleanEmail)) {
      setRegError('Please enter a valid email address.');
      return;
    }

    // Require OTP verification prior to account creation
    if (!regOtpSent) {
      setRegError('Please click "Send OTP" to verify your email address.');
      return;
    }

    if (!isRegOtpVerified) {
      setRegError('Please verify your email address by entering the OTP and clicking "Verify OTP".');
      return;
    }

    if (!regPassword || regPassword.length < 8) {
      setRegError('Password must be at least 8 characters long.');
      return;
    }

    if (regPassword !== regConfirmPassword) {
      setRegError('Passwords do not match. Please re-enter matching passwords.');
      return;
    }

    setCreatingAccount(true);
    try {
      const res = await authService.verifyRegistrationCode({
        email: cleanEmail,
        code: regOtpCode.trim(),
        fullName: cleanName,
        password: regPassword,
        confirmPassword: regConfirmPassword,
      });

      if (res.success) {
        setRegSuccess('Account created and verified successfully! Logging you in...');
        setSavedAccounts(authService.getSavedAccounts());
        setTimeout(() => {
          if (res.user) {
            onSuccess?.(res.user);
          }
          onClose();
        }, 800);
      } else {
        setRegError(res.error || 'Registration failed. Please try again.');
      }
    } catch (err: any) {
      setRegError(err.message || 'Account registration failed.');
    } finally {
      setCreatingAccount(false);
    }
  };

  // =========================================================================
  // FORGOT PASSWORD HANDLERS (Inline OTP on the same page)
  // =========================================================================
  const handleSendResetOtp = async (e?: React.SyntheticEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (resetCooldown > 0 || sendingResetOtp) return;
    setResetError(null);
    setResetSuccess(null);

    const cleanEmail = resetEmail.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!cleanEmail || !emailRegex.test(cleanEmail)) {
      setResetError('Please enter a valid email address.');
      return;
    }

    const maskedEmail = cleanEmail.replace(/(.{2})(.*)(@.*)/, '$1***$3');
    console.log(`[BioSphere AI Diagnostic] 🚀 Forgot password OTP request started for: ${maskedEmail}`);
    console.log(`[BioSphere AI Diagnostic] Auth state before reset request: ${authService.getState().isAuthenticated ? 'Authenticated' : 'Unauthenticated'}`);

    setResetEmail(cleanEmail);
    setSendingResetOtp(true);
    try {
      const res = await authService.requestPasswordReset(cleanEmail);
      console.log(`[BioSphere AI Diagnostic] 📩 Reset backend response received: success=${res.success}`);
      console.log(`[BioSphere AI Diagnostic] Auth state after reset request: ${authService.getState().isAuthenticated ? 'Authenticated' : 'Unauthenticated'}`);

      if (res.success) {
        setResetOtpSentEmail(cleanEmail);
        setResetOtpSent(true);
        setIsResetOtpVerified(false);
        setResetCooldown(60);
        setResetSuccess(res.message || 'OTP sent to your email. Please check your inbox.');
        console.log(`[BioSphere AI Diagnostic] 👁️ OTP input visibility state updated: resetOtpSent=true on forgot password page`);
      } else {
        setResetError(res.error || 'Failed to request reset OTP.');
      }
    } catch (err: any) {
      console.error(`[BioSphere AI Diagnostic] ❌ Exception during reset OTP request:`, err.message);
      setResetError(err.message || 'Failed to dispatch reset OTP.');
    } finally {
      setSendingResetOtp(false);
    }
  };

  const handleVerifyResetOtp = async (e?: React.SyntheticEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (verifyingResetOtp) return;
    setResetError(null);
    setResetSuccess(null);

    const cleanEmail = resetEmail.trim().toLowerCase();
    const cleanCode = resetOtpCode.trim();

    if (!cleanCode || cleanCode.length !== 6) {
      setResetError('Please enter the 6-digit recovery code.');
      return;
    }

    setVerifyingResetOtp(true);
    try {
      const res = await authService.verifyPasswordResetOtp(cleanEmail, cleanCode);
      if (res.success) {
        setIsResetOtpVerified(true);
        setResetSuccess('✓ OTP verified! Please enter your new password below.');
        console.log(`[BioSphere AI Diagnostic] ✓ Reset OTP verified successfully`);
      } else {
        setResetError(res.error || 'Invalid or expired OTP code.');
      }
    } catch (err: any) {
      console.error(`[BioSphere AI Diagnostic] ❌ Exception during reset OTP verification:`, err.message);
      setResetError(err.message || 'Failed to verify reset OTP.');
    } finally {
      setVerifyingResetOtp(false);
    }
  };

  const handleResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetError(null);
    setResetSuccess(null);

    const cleanEmail = resetEmail.trim().toLowerCase();

    if (!isResetOtpVerified) {
      setResetError('Please verify the recovery OTP first.');
      return;
    }

    if (!resetNewPassword || resetNewPassword.length < 8) {
      setResetError('New password must be at least 8 characters long.');
      return;
    }

    if (resetNewPassword !== resetConfirmPassword) {
      setResetError('Passwords do not match.');
      return;
    }

    setResettingPassword(true);
    try {
      const res = await authService.verifyAndResetPassword({
        email: cleanEmail,
        code: resetOtpCode.trim(),
        newPassword: resetNewPassword,
        confirmNewPassword: resetConfirmPassword,
      });

      if (res.success) {
        setResetCompleted(true);
        setResetSuccess('Password reset successfully! You can now log in with your new password.');
      } else {
        setResetError(res.error || 'Password reset failed.');
      }
    } catch (err: any) {
      setResetError(err.message || 'Password reset failed.');
    } finally {
      setResettingPassword(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-fade-in overflow-y-auto select-none">
      {/* Modal Container */}
      <div className="relative w-full max-w-[460px] liquid-glass-elevated border border-teal-500/30 rounded-3xl shadow-2xl shadow-teal-950/80 overflow-hidden text-slate-100 flex flex-col max-h-[92vh] my-auto">
        {/* Modal Header */}
        <div className="relative px-4 py-3 sm:px-5 sm:py-3.5 border-b border-slate-800 bg-gradient-to-r from-cyan-950/60 via-[#0c1222] to-teal-950/40 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-cyan-600 to-teal-400 p-0.5 shadow-md shadow-cyan-950 shrink-0">
              <div className="w-full h-full bg-[#0c1222] rounded-[10px] flex items-center justify-center text-cyan-300 font-bold text-sm">
                🧬
              </div>
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-tight flex items-center gap-1.5 leading-tight">
                BioSphere <span className="text-cyan-400">AI</span>
              </h2>
              <p className="text-[10px] text-slate-400 leading-none">
                Human Biology & 3D Interactive Platform
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800/80 rounded-lg transition"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Tabs (Log In vs Create Account) */}
        {(mode === 'login' || mode === 'register') && (
          <div className="grid grid-cols-2 p-1.5 bg-slate-950/80 border-b border-slate-800 text-xs font-semibold shrink-0">
            <button
              type="button"
              id="tab-login"
              onClick={() => {
                setMode('login');
                setLoginError(null);
                setRegError(null);
                setRegSuccess(null);
              }}
              className={`py-1.5 rounded-lg transition flex items-center justify-center gap-1.5 ${
                mode === 'login'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <User className="w-3.5 h-3.5" /> Log In
            </button>
            <button
              type="button"
              id="tab-register"
              onClick={() => {
                setMode('register');
                setLoginError(null);
                setRegError(null);
                setRegSuccess(null);
              }}
              className={`py-1.5 rounded-lg transition flex items-center justify-center gap-1.5 ${
                mode === 'register'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" /> Create Account
            </button>
          </div>
        )}

        {/* Modal Scrollable Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-3 flex-1 text-xs">
          {/* ================================================================= */}
          {/* VIEW 1: LOG IN                                                   */}
          {/* ================================================================= */}
          {mode === 'login' && (
            <form onSubmit={handleLoginSubmit} className="space-y-3">
              {loginError && (
                <div className="p-2.5 rounded-xl bg-rose-950/50 border border-rose-500/40 text-[11px] text-rose-300 flex items-start gap-2">
                  <AlertCircle className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                  <span>{loginError}</span>
                </div>
              )}

              {/* Saved Accounts Picker */}
              {savedAccounts.length > 0 && (
                <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      Accounts on this device
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setAddingNewAccount(true);
                        setLoginEmail('');
                        setLoginPassword('');
                        setLoginError(null);
                      }}
                      className="text-[10px] text-cyan-400 hover:underline flex items-center gap-1"
                    >
                      <UserPlus className="w-3 h-3" /> + Add Account
                    </button>
                  </div>

                  <div className="space-y-1.5">
                    {savedAccounts.map((acc) => {
                      const isSelected = loginEmail.toLowerCase() === acc.user.email.toLowerCase() && !addingNewAccount;
                      return (
                        <div
                          key={acc.user.email}
                          className={`flex items-center justify-between p-2 rounded-xl transition ${
                            isSelected
                              ? 'bg-cyan-950/70 border border-cyan-500/50 text-cyan-300'
                              : 'hover:bg-slate-800/60 text-slate-300 border border-slate-800/60'
                          }`}
                        >
                          <div
                            onClick={() => {
                              setLoginEmail(acc.user.email);
                              setAddingNewAccount(false);
                              setLoginError(null);
                            }}
                            className="flex items-center gap-2 truncate cursor-pointer flex-1"
                          >
                            <div className="w-6 h-6 rounded-lg bg-gradient-to-tr from-cyan-600 to-teal-400 text-white flex items-center justify-center font-bold text-[10px] shrink-0">
                              {acc.user.fullName?.charAt(0).toUpperCase() || 'U'}
                            </div>
                            <div className="truncate text-left leading-tight">
                              <div className="font-semibold text-xs text-white truncate">{acc.user.fullName}</div>
                              <div className="text-[10px] text-slate-400 truncate">{acc.user.email}</div>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0 ml-2">
                            <button
                              type="button"
                              onClick={async () => {
                                setLoginLoading(true);
                                const switched = await authService.switchAccount(acc);
                                setLoginLoading(false);
                                if (switched) {
                                  onSuccess?.(acc.user);
                                  onClose();
                                } else {
                                  setLoginEmail(acc.user.email);
                                  setLoginError('Saved session expired. Please enter password to log in.');
                                }
                              }}
                              className="px-2.5 py-1 rounded-lg bg-cyan-600/30 hover:bg-cyan-600 text-cyan-200 hover:text-white border border-cyan-500/40 text-[10px] font-bold transition flex items-center gap-1"
                            >
                              <ArrowRight className="w-3 h-3" /> Switch
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                authService.removeSavedAccount(acc.user.email);
                                setSavedAccounts(authService.getSavedAccounts());
                              }}
                              className="p-1 rounded-md text-slate-500 hover:text-rose-400 hover:bg-rose-950/30 transition"
                              title="Remove account"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
                  <input
                    type="email"
                    id="login-email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="student@example.com"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500 transition"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-semibold text-slate-300">Password</label>
                  <button
                    type="button"
                    id="login-forgot-password-link"
                    onClick={() => {
                      setMode('forgot_password');
                      setResetEmail(loginEmail);
                      setResetError(null);
                      setResetSuccess(null);
                      setResetCompleted(false);
                    }}
                    className="text-[10px] text-cyan-400 hover:underline"
                  >
                    Forgot Password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="login-password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-9 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500 transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-300"
                  >
                    {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                id="login-submit-btn"
                disabled={loginLoading}
                className="w-full py-2.5 bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 text-white font-bold text-xs rounded-xl transition shadow-md shadow-cyan-950 flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                {loginLoading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <ArrowRight className="w-3.5 h-3.5" />}
                Log In
              </button>

              <div className="pt-2 border-t border-slate-800/80">
                <button
                  type="button"
                  id="guest-access-btn"
                  onClick={handleGuestSubmit}
                  disabled={loginLoading}
                  className="w-full py-2 bg-slate-900/80 hover:bg-slate-900 border border-slate-800 hover:border-cyan-500/40 rounded-xl text-[11px] font-semibold text-slate-300 hover:text-cyan-300 transition flex items-center justify-center gap-1.5"
                >
                  <Compass className="w-3.5 h-3.5 text-cyan-400" /> Continue as Guest (No Account Required)
                </button>
              </div>
            </form>
          )}

          {/* ================================================================= */}
          {/* VIEW 2: REGISTRATION — EVERYTHING ON ONE PAGE                     */}
          {/* Strict Order:                                                     */}
          {/* 1. Full name                                                      */}
          {/* 2. Email address + Send OTP button beside email                   */}
          {/*    (OTP input displayed directly below email after OTP sent)       */}
          {/* 3. Password                                                       */}
          {/* 4. Re-enter password                                              */}
          {/* 5. Create Account button                                          */}
          {/* ================================================================= */}
          {mode === 'register' && (
            <form
              method="dialog"
              action="#"
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleCreateAccountSubmit(e);
              }}
              className="space-y-3"
            >
              <div className="space-y-0.5">
                <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-cyan-400" /> Create your BioSphere AI account
                </h3>
                <p className="text-[10px] text-slate-400">
                  Complete the fields below and verify your email via OTP to create your account.
                </p>
              </div>

              {/* Inline Feedback Alerts */}
              {regError && (
                <div className="p-2.5 rounded-xl bg-rose-950/50 border border-rose-500/40 text-[11px] text-rose-300 flex items-start gap-2 animate-shake">
                  <AlertCircle className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                  <span>{regError}</span>
                </div>
              )}

              {regSuccess && (
                <div className="p-2.5 rounded-xl bg-emerald-950/50 border border-emerald-500/40 text-[11px] text-emerald-300 flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{regSuccess}</span>
                </div>
              )}

              {/* 1. Full Name */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Full name
                </label>
                <div className="relative">
                  <User className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    id="reg-full-name"
                    required
                    value={regFullName}
                    onChange={(e) => setRegFullName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                      }
                    }}
                    placeholder="e.g. Dr. Rosalind Franklin"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500 transition"
                  />
                </div>
              </div>

              {/* 2. Email Address + Send OTP Button Beside Email */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-semibold text-slate-300">
                    Email address
                  </label>
                  {isRegOtpVerified ? (
                    <span className="text-[10px] text-emerald-400 font-medium flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 text-emerald-400" /> Email Verified
                    </span>
                  ) : regOtpSent ? (
                    <span className="text-[10px] text-cyan-400 font-medium flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3 text-cyan-400" /> OTP Sent
                    </span>
                  ) : null}
                </div>

                <div className="flex items-center gap-1.5">
                  <div className="relative flex-1">
                    <Mail className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
                    <input
                      type="email"
                      id="reg-email"
                      required
                      value={regEmail}
                      onChange={(e) => {
                        const val = e.target.value;
                        setRegEmail(val);
                        // Only reset OTP status if user modifies email away from what was sent
                        if (regOtpSentEmail && val.trim().toLowerCase() !== regOtpSentEmail) {
                          setRegOtpSent(false);
                          setIsRegOtpVerified(false);
                          setRegOtpCode('');
                          setRegOtpSentEmail('');
                        }
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          if (!regOtpSent && !sendingRegOtp) {
                            handleSendRegisterOtp(e);
                          }
                        }
                      }}
                      placeholder="student@gmail.com"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500 transition"
                    />
                  </div>

                  <button
                    type="button"
                    id="reg-send-otp-btn"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleSendRegisterOtp(e);
                    }}
                    disabled={sendingRegOtp || regCooldown > 0 || !regEmail.trim() || isRegOtpVerified}
                    className={`shrink-0 px-3 py-2 rounded-xl font-bold text-[11px] transition flex items-center gap-1 shadow-sm ${
                      isRegOtpVerified
                        ? 'bg-emerald-950/70 text-emerald-300 border border-emerald-500/50 cursor-default'
                        : regCooldown > 0
                        ? 'bg-slate-800 text-slate-400 border border-slate-700 cursor-not-allowed'
                        : 'bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 text-white shadow-cyan-950 disabled:opacity-50'
                    }`}
                  >
                    {sendingRegOtp ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : isRegOtpVerified ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <KeyRound className="w-3.5 h-3.5" />
                    )}
                    {isRegOtpVerified
                      ? 'Verified'
                      : regCooldown > 0
                      ? `Resend in ${regCooldown}s`
                      : regOtpSent
                      ? 'Resend OTP'
                      : 'Send OTP'}
                  </button>
                </div>
              </div>

              {/* 3. OTP Input Displayed DIRECTLY BELOW the Email Field After OTP is Sent */}
              {regOtpSent && (
                <div className="p-2.5 rounded-xl bg-slate-950/90 border border-cyan-500/40 space-y-2 animate-fade-in">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-semibold text-cyan-300 flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" /> Enter 6-digit OTP
                    </label>
                    {isRegOtpVerified && (
                      <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Verified
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <div className="relative flex-1">
                      <KeyRound className="w-3.5 h-3.5 text-cyan-400 absolute left-3 top-2.5" />
                      <input
                        type="text"
                        id="reg-otp-input"
                        maxLength={6}
                        disabled={isRegOtpVerified}
                        value={regOtpCode}
                        onChange={(e) => setRegOtpCode(e.target.value.replace(/\D/g, ''))}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            if (!isRegOtpVerified && regOtpCode.trim().length === 6) {
                              handleVerifyRegisterOtp(e);
                            }
                          }
                        }}
                        placeholder="6-digit code"
                        className="w-full bg-[#0a0f1d] border border-cyan-500/50 focus:border-cyan-400 rounded-xl pl-9 pr-3 py-2 text-xs text-cyan-200 placeholder-slate-600 font-mono tracking-widest font-bold focus:outline-none transition disabled:opacity-60"
                      />
                    </div>

                    <button
                      type="button"
                      id="reg-verify-otp-btn"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleVerifyRegisterOtp(e);
                      }}
                      disabled={verifyingRegOtp || isRegOtpVerified || regOtpCode.trim().length !== 6}
                      className={`shrink-0 px-3 py-2 rounded-xl font-bold text-[11px] transition flex items-center gap-1 shadow-sm ${
                        isRegOtpVerified
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/60 cursor-default'
                          : 'bg-cyan-600 hover:bg-cyan-500 text-white shadow-cyan-950 disabled:opacity-50'
                      }`}
                    >
                      {verifyingRegOtp ? (
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      ) : isRegOtpVerified ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <ShieldCheck className="w-3.5 h-3.5" />
                      )}
                      {isRegOtpVerified ? 'Verified' : 'Verify OTP'}
                    </button>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-tight">
                    Enter the verification code sent to your email address and click <strong>Verify OTP</strong>.
                  </p>
                </div>
              )}

              {/* 4. Password */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="reg-password"
                    required
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-9 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500 transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-300"
                  >
                    {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              {/* 5. Re-enter Password */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Re-enter password
                </label>
                <div className="relative">
                  <Lock className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="reg-confirm-password"
                    required
                    value={regConfirmPassword}
                    onChange={(e) => setRegConfirmPassword(e.target.value)}
                    placeholder="Re-type password"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500 transition"
                  />
                </div>
              </div>

              {/* 6. Create Account Button */}
              <button
                type="submit"
                id="reg-create-account-btn"
                disabled={creatingAccount}
                className="w-full py-2.5 bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 text-white font-bold text-xs rounded-xl transition shadow-md shadow-cyan-950 flex items-center justify-center gap-1.5 disabled:opacity-50 mt-1"
              >
                {creatingAccount ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
                Create Account
              </button>

              <div className="text-center pt-1">
                <button
                  type="button"
                  id="reg-back-to-login"
                  onClick={() => {
                    setMode('login');
                    setLoginEmail(regEmail);
                    setRegError(null);
                    setRegSuccess(null);
                  }}
                  className="text-[11px] text-slate-400 hover:text-white transition"
                >
                  Already have an account? Log In
                </button>
              </div>
            </form>
          )}

          {/* ================================================================= */}
          {/* VIEW 3: FORGOT PASSWORD — OTP ON THE SAME PAGE                    */}
          {/* Strict Order:                                                     */}
          {/* 1. Email address field + Send OTP button beside email             */}
          {/* 2. OTP input revealed on same page + Verify OTP button            */}
          {/* 3. New password field (revealed after OTP verified)               */}
          {/* 4. Re-enter new password field (revealed after OTP verified)       */}
          {/* 5. Reset Password button (revealed after OTP verified)            */}
          {/* ================================================================= */}
          {mode === 'forgot_password' && (
            <div className="space-y-3">
              <div className="space-y-0.5">
                <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-cyan-400" /> Reset your password
                </h3>
                <p className="text-[10px] text-slate-400">
                  Request a recovery OTP to your registered email, verify it inline, and enter your new password.
                </p>
              </div>

              {/* Inline Feedback Alerts */}
              {resetError && (
                <div className="p-2.5 rounded-xl bg-rose-950/50 border border-rose-500/40 text-[11px] text-rose-300 flex items-start gap-2 animate-shake">
                  <AlertCircle className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                  <span>{resetError}</span>
                </div>
              )}

              {resetSuccess && (
                <div className="p-2.5 rounded-xl bg-emerald-950/50 border border-emerald-500/40 text-[11px] text-emerald-300 flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{resetSuccess}</span>
                </div>
              )}

              {resetCompleted ? (
                /* Success Screen with Link to Login */
                <div className="p-4 rounded-xl bg-slate-900/90 border border-emerald-500/50 text-center space-y-3">
                  <div className="w-10 h-10 rounded-full bg-emerald-500/20 text-emerald-400 mx-auto flex items-center justify-center">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">Password Reset Complete</h4>
                    <p className="text-[10px] text-slate-400 mt-1">
                      Your password has been securely updated. You can now log in with your new credentials.
                    </p>
                  </div>
                  <button
                    type="button"
                    id="reset-success-login-btn"
                    onClick={() => {
                      setMode('login');
                      setLoginEmail(resetEmail);
                      setLoginPassword('');
                      setResetCompleted(false);
                      setResetSuccess(null);
                    }}
                    className="w-full py-2 bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-1.5"
                  >
                    <ArrowRight className="w-3.5 h-3.5" /> Proceed to Log In
                  </button>
                </div>
              ) : (
                <form
                  method="dialog"
                  action="#"
                  noValidate
                  onSubmit={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleResetPasswordSubmit(e);
                  }}
                  className="space-y-3"
                >
                  {/* 1. Email address + Send OTP button beside email */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[11px] font-semibold text-slate-300">
                        Email address
                      </label>
                      {isResetOtpVerified ? (
                        <span className="text-[10px] text-emerald-400 font-medium flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 text-emerald-400" /> OTP Verified
                        </span>
                      ) : resetOtpSent ? (
                        <span className="text-[10px] text-cyan-400 font-medium flex items-center gap-1">
                          <ShieldCheck className="w-3 h-3 text-cyan-400" /> OTP Sent
                        </span>
                      ) : null}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <div className="relative flex-1">
                        <Mail className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
                        <input
                          type="email"
                          id="reset-email"
                          required
                          value={resetEmail}
                          onChange={(e) => {
                            const val = e.target.value;
                            setResetEmail(val);
                            // Only reset state if user modifies email away from what was sent
                            if (resetOtpSentEmail && val.trim().toLowerCase() !== resetOtpSentEmail) {
                              setResetOtpSent(false);
                              setIsResetOtpVerified(false);
                              setResetOtpCode('');
                              setResetOtpSentEmail('');
                            }
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              if (!resetOtpSent && !sendingResetOtp) {
                                handleSendResetOtp(e);
                              }
                            }
                          }}
                          placeholder="student@example.com"
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500 transition"
                        />
                      </div>

                      <button
                        type="button"
                        id="reset-send-otp-btn"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleSendResetOtp(e);
                        }}
                        disabled={sendingResetOtp || resetCooldown > 0 || !resetEmail.trim() || isResetOtpVerified}
                        className={`shrink-0 px-3 py-2 rounded-xl font-bold text-[11px] transition flex items-center gap-1 shadow-sm ${
                          isResetOtpVerified
                            ? 'bg-emerald-950/70 text-emerald-300 border border-emerald-500/50 cursor-default'
                            : resetCooldown > 0
                            ? 'bg-slate-800 text-slate-400 border border-slate-700 cursor-not-allowed'
                            : 'bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 text-white shadow-cyan-950 disabled:opacity-50'
                        }`}
                      >
                        {sendingResetOtp ? (
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        ) : isResetOtpVerified ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <KeyRound className="w-3.5 h-3.5" />
                        )}
                        {isResetOtpVerified
                          ? 'Verified'
                          : resetCooldown > 0
                          ? `Resend in ${resetCooldown}s`
                          : resetOtpSent
                          ? 'Resend OTP'
                          : 'Send OTP'}
                      </button>
                    </div>
                  </div>

                  {/* 2. OTP Input revealed on the SAME PAGE after Send OTP succeeds */}
                  {resetOtpSent && (
                    <div className="p-2.5 rounded-xl bg-slate-950/90 border border-cyan-500/40 space-y-2 animate-fade-in">
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] font-semibold text-cyan-300 flex items-center gap-1">
                          <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" /> Enter 6-digit recovery OTP
                        </label>
                        {isResetOtpVerified && (
                          <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" /> Verified
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <div className="relative flex-1">
                          <KeyRound className="w-3.5 h-3.5 text-cyan-400 absolute left-3 top-2.5" />
                          <input
                            type="text"
                            id="reset-otp-input"
                            maxLength={6}
                            disabled={isResetOtpVerified}
                            value={resetOtpCode}
                            onChange={(e) => setResetOtpCode(e.target.value.replace(/\D/g, ''))}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                if (!isResetOtpVerified && resetOtpCode.trim().length === 6) {
                                  handleVerifyResetOtp(e);
                                }
                              }
                            }}
                            placeholder="6-digit OTP"
                            className="w-full bg-[#0a0f1d] border border-cyan-500/50 focus:border-cyan-400 rounded-xl pl-9 pr-3 py-2 text-xs text-cyan-200 placeholder-slate-600 font-mono tracking-widest font-bold focus:outline-none transition disabled:opacity-60"
                          />
                        </div>

                        <button
                          type="button"
                          id="reset-verify-otp-btn"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleVerifyResetOtp(e);
                          }}
                          disabled={verifyingResetOtp || isResetOtpVerified || resetOtpCode.trim().length !== 6}
                          className={`shrink-0 px-3 py-2 rounded-xl font-bold text-[11px] transition flex items-center gap-1 shadow-sm ${
                            isResetOtpVerified
                              ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/60 cursor-default'
                              : 'bg-cyan-600 hover:bg-cyan-500 text-white shadow-cyan-950 disabled:opacity-50'
                          }`}
                        >
                          {verifyingResetOtp ? (
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          ) : isResetOtpVerified ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <ShieldCheck className="w-3.5 h-3.5" />
                          )}
                          {isResetOtpVerified ? 'Verified' : 'Verify OTP'}
                        </button>
                      </div>
                      <p className="text-[10px] text-slate-400 leading-tight">
                        Enter the recovery OTP sent to your email, then click <strong>Verify OTP</strong> to set your new password.
                      </p>
                    </div>
                  )}

                  {/* 3, 4, 5. New Password, Re-enter Password & Reset Button (REVEALED AFTER OTP VERIFIED) */}
                  {isResetOtpVerified && (
                    <div className="space-y-3 pt-1 border-t border-slate-800/80 animate-fade-in">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                          New password
                        </label>
                        <div className="relative">
                          <Lock className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
                          <input
                            type={showPassword ? 'text' : 'password'}
                            id="reset-new-password"
                            required
                            value={resetNewPassword}
                            onChange={(e) => setResetNewPassword(e.target.value)}
                            placeholder="At least 8 characters"
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-9 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500 transition"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-300"
                          >
                            {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                          Re-enter new password
                        </label>
                        <div className="relative">
                          <Lock className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
                          <input
                            type={showPassword ? 'text' : 'password'}
                            id="reset-confirm-password"
                            required
                            value={resetConfirmPassword}
                            onChange={(e) => setResetConfirmPassword(e.target.value)}
                            placeholder="Re-type new password"
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500 transition"
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        id="reset-submit-btn"
                        disabled={resettingPassword}
                        className="w-full py-2.5 bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 text-white font-bold text-xs rounded-xl transition shadow-md shadow-cyan-950 flex items-center justify-center gap-1.5 disabled:opacity-50 mt-1"
                      >
                        {resettingPassword ? (
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        )}
                        Reset Password
                      </button>
                    </div>
                  )}

                  <div className="text-center pt-1">
                    <button
                      type="button"
                      id="reset-back-to-login"
                      onClick={() => {
                        setMode('login');
                        setLoginEmail(resetEmail);
                        setResetError(null);
                        setResetSuccess(null);
                      }}
                      className="text-[11px] text-slate-400 hover:text-white transition"
                    >
                      ← Back to Log In
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
