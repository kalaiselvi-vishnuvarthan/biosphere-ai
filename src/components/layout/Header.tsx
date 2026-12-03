import React, { useState, useEffect, useRef } from 'react';
import type { NavRoute } from './Sidebar';
import {
  Search,
  Menu,
  Sparkles,
  LogIn,
  ChevronDown,
  UserCheck,
  LogOut,
  Settings,
  LayoutDashboard
} from 'lucide-react';
import { aiTutorService, type AiStatusInfo } from '../../services/aiTutor';
import { authService, type AuthUser } from '../../services/authService';

interface HeaderProps {
  currentRoute: NavRoute;
  onNavigate?: (route: NavRoute) => void;
  onOpenSearch: () => void;
  onOpenMobileMenu: () => void;
  onOpenAuth: (mode?: 'login' | 'register' | 'forgot_password') => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentRoute,
  onNavigate,
  onOpenSearch,
  onOpenMobileMenu,
  onOpenAuth,
}) => {
  const [user, setUser] = useState<AuthUser | null>(() => authService.getState().user);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const routeContextTitles: Record<string, { title: string; subtitle: string }> = {
    dashboard: { title: 'Dashboard', subtitle: 'Biology Hub & Learning Overview' },
    '3d-ai': { title: '3D + AI Workspace', subtitle: 'Interactive 3D Anatomy & Gemini Synchronized Tutor' },
    '3d-only': { title: '3D Anatomy Explorer', subtitle: 'Full-Body High-Fidelity Anatomical Viewer' },
    anatomy: { title: '3D Anatomy Explorer', subtitle: 'Full-Body Anatomical Exploration' },
    'learning-lab': { title: '3D Model Library', subtitle: 'Interactive Multi-Scale Organ & Cellular Models' },
    ai: { title: 'AI Chat', subtitle: 'Gemini Conversational Biology Assistant' },
    tutor: { title: 'AI Chat', subtitle: 'Gemini Conversational Biology Assistant' },
    curriculum: { title: 'Basic Learning', subtitle: '18 Comprehensive Human Biology Disciplines' },
    knowledge: { title: 'Knowledge Graph', subtitle: 'Cross-Disciplinary Biological Networks' },
    assessment: { title: 'Exam Preparation', subtitle: 'NEET Practice & Assessment Drills' },
    library: { title: 'Lessons & Modules', subtitle: 'Structured Biological Topics' },
    progress: { title: 'Learning Progress', subtitle: 'Study Activity & Milestones' },
    settings: { title: 'Settings', subtitle: 'Account & Workspace Preferences' },
    otp: { title: 'Verification', subtitle: 'One-Time Passcode Security Verification' },
  };

  const currentContext = routeContextTitles[currentRoute] || {
    title: 'BioSphere AI',
    subtitle: 'Understand Biology. Visualise Life.'
  };

  const [aiStatus, setAiStatus] = useState<AiStatusInfo>(() => aiTutorService.getStatusInfo());

  useEffect(() => {
    const unsubscribeStatus = aiTutorService.subscribeStatus((next) => {
      setAiStatus(next);
    });
    const unsubscribeAuth = authService.subscribe((state) => {
      setUser(state.user);
    });
    return () => {
      unsubscribeStatus();
      unsubscribeAuth();
    };
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await authService.logout();
    setDropdownOpen(false);
  };

  return (
    <header className="h-16 bg-[#070B14] border-b border-white/[0.08] px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-30 select-none">
      {/* Left: Mobile Menu Trigger & Context Heading */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 text-[#71839A] hover:text-white bg-[#0A1220] border border-white/[0.08] rounded-xl transition"
          aria-label="Open Mobile Menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-sm font-semibold text-white tracking-tight truncate">
              {currentContext.title}
            </h1>
            <span className="hidden md:inline-block text-[#71839A] text-xs font-normal">
              · {currentContext.subtitle}
            </span>
          </div>
        </div>
      </div>

      {/* Center: Sleek Global Biology Search Trigger */}
      <button
        onClick={onOpenSearch}
        className="flex-1 max-w-sm bg-[#0A1220] hover:bg-[#101B2B] border border-white/[0.08] hover:border-white/[0.14] rounded-xl px-3 py-1.5 text-xs text-[#71839A] hover:text-[#A5B4C7] flex items-center justify-between transition"
        aria-label="Open Global Search"
      >
        <div className="flex items-center gap-2 truncate">
          <Search className="w-3.5 h-3.5 text-[#20D5C2] shrink-0" />
          <span className="truncate">Search anatomy, organs & physiology...</span>
        </div>
        <kbd className="hidden sm:inline-block font-mono text-[10px] bg-[#101B2B] border border-white/[0.08] text-[#71839A] px-1.5 py-0.5 rounded shrink-0">
          ⌘K
        </kbd>
      </button>

      {/* Right Controls: AI Indicator & Auth Profile */}
      <div className="flex items-center gap-3 shrink-0">
        {/* Gemini AI Status Indicator (unified across all routes) */}
        <div
          title={aiStatus.detail || `${aiStatus.label} (${aiStatus.model})`}
          className="hidden sm:flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#0A1220] border border-white/[0.08] text-xs text-[#A5B4C7]"
        >
          <span
            className={`w-2 h-2 rounded-full ${aiStatus.status === 'active'
                ? 'bg-[#20D5C2]'
                : aiStatus.status === 'checking'
                  ? 'bg-sky-400 animate-pulse'
                  : aiStatus.status === 'offline'
                    ? 'bg-slate-500'
                    : 'bg-amber-400'
              }`}
          />
          <span className="font-mono text-[11px]">
            {aiStatus.label}
          </span>
        </div>

        {/* User Account / Profile */}
        {user ? (
          user.isGuest ? (
            /* Guest Mode */
            <div className="flex items-center gap-2">
              <button
                onClick={() => onOpenAuth('login')}
                className="px-2.5 py-1.5 bg-[#0A1220] hover:bg-[#101B2B] text-slate-200 hover:text-white font-medium text-xs rounded-lg transition border border-white/[0.08] flex items-center gap-1.5"
              >
                <LogIn className="w-3.5 h-3.5" /> Sign In
              </button>
              <button
                onClick={() => onOpenAuth('register')}
                className="px-3 py-1.5 bg-[#20D5C2] hover:bg-[#1bbba9] text-[#070B14] font-semibold text-xs rounded-lg transition flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" /> Register
              </button>
            </div>
          ) : (
            /* Authenticated User Menu */
            <div className="relative" ref={dropdownRef}>
              <button
                id="user-profile-menu-btn"
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2 p-1.5 rounded-xl bg-[#0A1220] border border-white/[0.08] hover:border-white/[0.14] text-slate-200 transition"
                aria-expanded={dropdownOpen}
                aria-haspopup="true"
              >
                <div className="w-7 h-7 rounded-lg bg-[#101B2B] border border-white/[0.12] text-[#20D5C2] flex items-center justify-center font-bold text-xs">
                  {user.fullName ? user.fullName.charAt(0).toUpperCase() : 'U'}
                </div>
                <div className="hidden sm:block text-left text-xs pr-1">
                  <div className="font-medium text-white truncate max-w-[120px]">{user.fullName || user.email}</div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-[#71839A]" />
              </button>

              {/* User Dropdown */}
              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-64 surface-solid-elevated rounded-2xl p-2 z-50 text-xs shadow-2xl animate-scale-up">
                  <div className="px-3 py-2 border-b border-white/[0.08] mb-1">
                    <div className="font-semibold text-white flex items-center gap-1.5">
                      <UserCheck className="w-3.5 h-3.5 text-[#20D5C2]" /> {user.fullName || 'BioSphere Scholar'}
                    </div>
                    <div className="text-[11px] text-[#A5B4C7] font-mono truncate">{user.email}</div>
                    <div className="mt-1 text-[10px] text-[#71839A] font-mono">
                      Role: {user.roles?.[0] || 'Scholar'}
                    </div>
                  </div>

                  <div className="py-1 space-y-0.5">
                    {onNavigate && (
                      <>
                        <button
                          onClick={() => {
                            onNavigate('dashboard');
                            setDropdownOpen(false);
                          }}
                          className="w-full px-3 py-1.5 rounded-lg text-left text-slate-300 hover:text-white hover:bg-white/[0.05] flex items-center gap-2 transition"
                        >
                          <LayoutDashboard className="w-3.5 h-3.5 text-[#71839A]" />
                          <span>Dashboard</span>
                        </button>
                        <button
                          onClick={() => {
                            onNavigate('settings');
                            setDropdownOpen(false);
                          }}
                          className="w-full px-3 py-1.5 rounded-lg text-left text-slate-300 hover:text-white hover:bg-white/[0.05] flex items-center gap-2 transition"
                        >
                          <Settings className="w-3.5 h-3.5 text-[#71839A]" />
                          <span>Settings</span>
                        </button>
                      </>
                    )}

                    <button
                      onClick={handleLogout}
                      className="w-full px-3 py-1.5 rounded-lg text-left text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 flex items-center gap-2 transition border-t border-white/[0.08] mt-1 pt-1.5"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )
        ) : (
          <div className="flex items-center gap-2">
            <button
              onClick={() => onOpenAuth('login')}
              className="px-2.5 py-1.5 bg-[#0A1220] hover:bg-[#101B2B] text-slate-200 hover:text-white font-medium text-xs rounded-lg transition border border-white/[0.08] flex items-center gap-1.5"
            >
              <LogIn className="w-3.5 h-3.5" /> Sign In
            </button>
            <button
              onClick={() => onOpenAuth('register')}
              className="px-3 py-1.5 bg-[#20D5C2] hover:bg-[#1bbba9] text-[#070B14] font-semibold text-xs rounded-lg transition flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" /> Register
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
