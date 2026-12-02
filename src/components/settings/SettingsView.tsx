import React, { useState, useEffect } from 'react';
import {
  User,
  Mail,
  ShieldCheck,
  LogOut,
  LogIn,
  UserPlus,
  KeyRound,
  PanelLeftClose,
  PanelLeftOpen,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Box,
  LayoutDashboard,
  BarChart3,
  Sparkles,
  RefreshCw,
} from 'lucide-react';
import { authService, type AuthState, type SavedAccount } from '../../services/authService';
import type { NavRoute } from '../layout/Sidebar';

interface SettingsViewProps {
  onOpenAuth?: (mode?: 'login' | 'register' | 'forgot_password') => void;
  onNavigate?: (route: NavRoute) => void;
}

const getLocalDataSummary = () => {
  const hasProgress = Boolean(localStorage.getItem('biosphere_user_progress_v1'));
  let customLabelCount = 0;
  for (let i = 0; i < localStorage.length; i += 1) {
    const key = localStorage.key(i);
    if (
      key &&
      (key === 'biosphere_bio002_labels_v1' || key.startsWith('biosphere_model_labels_'))
    ) {
      customLabelCount += 1;
    }
  }
  return { hasProgress, customLabelCount };
};

export const SettingsView: React.FC<SettingsViewProps> = ({ onOpenAuth, onNavigate }) => {
  const [authState, setAuthState] = useState<AuthState>(() => authService.getState());
  const [savedAccounts, setSavedAccounts] = useState<SavedAccount[]>(() => authService.getSavedAccounts());
  const [sidebarCompact, setSidebarCompact] = useState<boolean>(() => {
    return localStorage.getItem('biosphere_sidebar_collapsed') === 'true';
  });
  const [localSummary, setLocalSummary] = useState(() => getLocalDataSummary());
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [switchingEmail, setSwitchingEmail] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    const unsubscribe = authService.subscribe((nextState) => {
      setAuthState(nextState);
      setSavedAccounts(authService.getSavedAccounts());
    });

    const handleSidebarSync = () => {
      setSidebarCompact(localStorage.getItem('biosphere_sidebar_collapsed') === 'true');
    };

    window.addEventListener('biosphere:sidebar-preference-changed', handleSidebarSync);
    window.addEventListener('storage', handleSidebarSync);

    return () => {
      unsubscribe();
      window.removeEventListener('biosphere:sidebar-preference-changed', handleSidebarSync);
      window.removeEventListener('storage', handleSidebarSync);
    };
  }, []);

  const handleToggleSidebarMode = () => {
    const next = !sidebarCompact;
    setSidebarCompact(next);
    localStorage.setItem('biosphere_sidebar_collapsed', String(next));
    window.dispatchEvent(new Event('biosphere:sidebar-preference-changed'));
    setStatusMessage(`Sidebar layout set to ${next ? 'Compact' : 'Expanded'}.`);
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await authService.logout();
      setSavedAccounts(authService.getSavedAccounts());
      setStatusMessage('Signed out of your account.');
    } finally {
      setSigningOut(false);
    }
  };

  const handleSwitchAccount = async (account: SavedAccount) => {
    setSwitchingEmail(account.user.email);
    setStatusMessage(null);
    try {
      const switched = await authService.switchAccount(account);
      if (switched) {
        setStatusMessage(`Switched active account to ${account.user.fullName}.`);
      } else {
        setStatusMessage('Saved session expired. Please sign in again.');
        onOpenAuth?.('login');
      }
    } finally {
      setSwitchingEmail(null);
    }
  };

  const handleRemoveSavedAccount = (email: string) => {
    authService.removeSavedAccount(email);
    setSavedAccounts(authService.getSavedAccounts());
    setStatusMessage(`Removed ${email} from saved accounts on this device.`);
  };

  const handleResetLocalData = () => {
    const keysToRemove: string[] = [
      'biosphere_user_progress_v1',
      'biosphere_bio002_labels_v1',
      'biosphere_sidebar_collapsed',
    ];
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (key && key.startsWith('biosphere_model_labels_')) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach((key) => localStorage.removeItem(key));
    setSidebarCompact(false);
    window.dispatchEvent(new Event('biosphere:sidebar-preference-changed'));
    setLocalSummary(getLocalDataSummary());
    setConfirmingReset(false);
    setStatusMessage('Local learning progress, custom 3D labels, and sidebar layout were reset.');
  };

  const activeUser = authState.user;

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 text-slate-100 space-y-6 animate-fade-in">
      {/* Header */}
      <div className="bg-[#0A1220] border border-white/[0.08] rounded-2xl p-6 shadow-xl">
        <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">Settings</h1>
        <p className="text-xs sm:text-sm text-[#A5B4C7] mt-1">
          Manage your BioSphere AI account, saved device sessions, workspace layout, and local browser data.
        </p>
      </div>

      {statusMessage && (
        <div className="bg-[#0A1220] border border-[#20D5C2]/30 rounded-xl px-4 py-3 flex items-center justify-between gap-3 text-xs text-[#20D5C2]">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{statusMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setStatusMessage(null)}
            className="text-[11px] text-[#71839A] hover:text-white cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Account & Profile */}
      <section className="bg-[#0A1220] border border-white/[0.08] rounded-2xl p-6 space-y-5 shadow-xl">
        <div className="flex items-center justify-between gap-4 border-b border-white/[0.06] pb-3.5">
          <div className="flex items-center gap-2.5">
            <User className="w-4 h-4 text-[#20D5C2]" />
            <h2 className="text-sm font-semibold text-white">Account & Profile</h2>
          </div>
          {authState.isAuthenticated && activeUser ? (
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/25">
              <ShieldCheck className="w-3.5 h-3.5" />
              Signed In
            </span>
          ) : authState.isGuest ? (
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/25">
              Guest Mode
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-full bg-white/[0.04] text-[#71839A] border border-white/[0.08]">
              Not Signed In
            </span>
          )}
        </div>

        {authState.isAuthenticated && activeUser ? (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-[#070B14] border border-white/[0.06]">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-11 h-11 rounded-xl bg-[#20D5C2] text-[#070B14] flex items-center justify-center font-bold text-base shrink-0">
                  {activeUser.fullName.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-white truncate">{activeUser.fullName}</div>
                  <div className="text-xs text-[#A5B4C7] flex items-center gap-1.5 truncate mt-0.5">
                    <Mail className="w-3.5 h-3.5 text-[#71839A] shrink-0" />
                    <span className="truncate">{activeUser.email}</span>
                  </div>
                  <div className="text-[11px] text-[#71839A] mt-1">
                    Role: {activeUser.roles?.[0] || 'Scholar'}
                    {typeof activeUser.streakDays === 'number' ? ` · ${activeUser.streakDays} day streak` : ''}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {onOpenAuth && (
                  <button
                    type="button"
                    onClick={() => onOpenAuth('forgot_password')}
                    className="px-3.5 py-2 rounded-lg bg-[#101B2B] hover:bg-[#152337] text-slate-200 border border-white/[0.08] text-xs font-medium flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <KeyRound className="w-3.5 h-3.5 text-[#20D5C2]" />
                    Reset Password
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={signingOut}
                  className="px-3.5 py-2 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/25 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  {signingOut ? 'Signing Out...' : 'Sign Out'}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-[#070B14] border border-white/[0.06]">
            <div>
              <div className="text-sm font-semibold text-white">
                {authState.isGuest ? 'Guest Session Active' : 'Sign in to BioSphere AI'}
              </div>
              <p className="text-xs text-[#A5B4C7] mt-1">
                Sign in with a verified account to save your AI tutor conversations and study progress across sessions.
              </p>
            </div>
            {onOpenAuth && (
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onOpenAuth('login')}
                  className="px-4 py-2 rounded-lg bg-[#20D5C2] hover:bg-[#1bbba9] text-[#070B14] text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAuth('register')}
                  className="px-3.5 py-2 rounded-lg bg-[#101B2B] hover:bg-[#152337] text-slate-200 border border-white/[0.08] text-xs font-medium flex items-center gap-1.5 transition cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5 text-[#20D5C2]" />
                  Create Account
                </button>
              </div>
            )}
          </div>
        )}

        {/* Saved Accounts on This Device */}
        {savedAccounts.length > 0 && (
          <div className="pt-2 space-y-2.5">
            <div className="text-xs font-semibold text-[#A5B4C7]">Saved Accounts on This Device</div>
            <div className="space-y-2">
              {savedAccounts.map((account) => {
                const isCurrent = activeUser?.userId === account.user.userId;
                const isSwitching = switchingEmail === account.user.email;
                return (
                  <div
                    key={account.user.email}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl bg-[#070B14] border border-white/[0.06]"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-[#101B2B] border border-white/[0.08] flex items-center justify-center text-xs font-semibold text-[#20D5C2] shrink-0">
                        {account.user.fullName.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-white truncate">
                          {account.user.fullName}
                          {isCurrent && (
                            <span className="ml-2 text-[10px] font-semibold text-[#20D5C2]">(Active)</span>
                          )}
                        </div>
                        <div className="text-[11px] text-[#71839A] truncate">{account.user.email}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {!isCurrent && (
                        <button
                          type="button"
                          onClick={() => handleSwitchAccount(account)}
                          disabled={isSwitching}
                          className="px-3 py-1.5 rounded-lg bg-[#20D5C2]/15 hover:bg-[#20D5C2]/25 text-[#20D5C2] border border-[#20D5C2]/30 text-[11px] font-semibold flex items-center gap-1 transition cursor-pointer disabled:opacity-50"
                        >
                          {isSwitching ? (
                            <RefreshCw className="w-3 h-3 animate-spin" />
                          ) : (
                            <ArrowRight className="w-3 h-3" />
                          )}
                          Switch
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleRemoveSavedAccount(account.user.email)}
                        className="px-2.5 py-1.5 rounded-lg bg-white/[0.03] hover:bg-rose-500/15 text-[#71839A] hover:text-rose-300 border border-white/[0.06] text-[11px] transition cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Workspace Preferences */}
      <section className="bg-[#0A1220] border border-white/[0.08] rounded-2xl p-6 space-y-4 shadow-xl">
        <div className="flex items-center gap-2.5 border-b border-white/[0.06] pb-3.5">
          {sidebarCompact ? (
            <PanelLeftClose className="w-4 h-4 text-[#20D5C2]" />
          ) : (
            <PanelLeftOpen className="w-4 h-4 text-[#20D5C2]" />
          )}
          <h2 className="text-sm font-semibold text-white">Workspace & Navigation</h2>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-[#070B14] border border-white/[0.06]">
          <div>
            <div className="text-xs font-semibold text-white">Compact Sidebar Mode</div>
            <p className="text-xs text-[#A5B4C7] mt-0.5">
              Collapse the desktop navigation sidebar to an icon rail for extra 3D canvas space.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={sidebarCompact}
            onClick={handleToggleSidebarMode}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition cursor-pointer shrink-0 ${
              sidebarCompact
                ? 'bg-[#20D5C2]/15 text-[#20D5C2] border-[#20D5C2]/40'
                : 'bg-[#101B2B] text-slate-200 border-white/[0.08] hover:bg-[#152337]'
            }`}
          >
            {sidebarCompact ? 'Compact Enabled' : 'Expanded (Default)'}
          </button>
        </div>

        {onNavigate && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="p-3 rounded-xl bg-[#070B14] hover:bg-[#101B2B] border border-white/[0.06] text-left flex items-center justify-between transition cursor-pointer"
            >
              <span className="flex items-center gap-2 text-xs font-medium text-slate-200">
                <LayoutDashboard className="w-3.5 h-3.5 text-[#20D5C2]" />
                Dashboard
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-[#71839A]" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('3d-ai')}
              className="p-3 rounded-xl bg-[#070B14] hover:bg-[#101B2B] border border-white/[0.06] text-left flex items-center justify-between transition cursor-pointer"
            >
              <span className="flex items-center gap-2 text-xs font-medium text-slate-200">
                <Sparkles className="w-3.5 h-3.5 text-[#20D5C2]" />
                3D + AI Workspace
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-[#71839A]" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('3d-only')}
              className="p-3 rounded-xl bg-[#070B14] hover:bg-[#101B2B] border border-white/[0.06] text-left flex items-center justify-between transition cursor-pointer"
            >
              <span className="flex items-center gap-2 text-xs font-medium text-slate-200">
                <Box className="w-3.5 h-3.5 text-[#20D5C2]" />
                3D Anatomy Explorer
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-[#71839A]" />
            </button>
          </div>
        )}
      </section>

      {/* Local Browser Data */}
      <section className="bg-[#0A1220] border border-white/[0.08] rounded-2xl p-6 space-y-4 shadow-xl">
        <div className="flex items-center gap-2.5 border-b border-white/[0.06] pb-3.5">
          <BarChart3 className="w-4 h-4 text-[#20D5C2]" />
          <h2 className="text-sm font-semibold text-white">Local Browser Storage</h2>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-[#070B14] border border-white/[0.06]">
          <div className="space-y-1">
            <div className="text-xs font-semibold text-white">Reset Local Learning Data</div>
            <p className="text-xs text-[#A5B4C7]">
              Clears browser-stored study progress, custom 3D model labels, and sidebar layout preferences on this device. Your signed-in account stays active.
            </p>
            <div className="text-[11px] text-[#71839A]">
              Local progress: {localSummary.hasProgress ? 'Saved on device' : 'Empty'} · Custom 3D label sets: {localSummary.customLabelCount}
            </div>
          </div>

          {!confirmingReset ? (
            <button
              type="button"
              onClick={() => setConfirmingReset(true)}
              className="px-4 py-2 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/25 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Reset Local Data
            </button>
          ) : (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleResetLocalData}
                className="px-3.5 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmingReset(false)}
                className="px-3 py-2 rounded-lg bg-[#101B2B] hover:bg-[#152337] text-slate-300 border border-white/[0.08] text-xs font-medium transition cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
