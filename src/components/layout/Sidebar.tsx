import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Box,
  Sparkles,
  Dna,
  FlaskConical,
  MessageCircle,
  Settings,
  X,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

export type NavRoute =
  | 'ai'
  | '3d-ai'
  | '3d-only'
  | 'learning-lab'
  | 'dashboard'
  | 'curriculum'
  | 'knowledge'
  | 'tutor'
  | 'anatomy'
  | 'assessment'
  | 'library'
  | 'progress'
  | 'otp'
  | 'settings';

interface SidebarProps {
  currentRoute: NavRoute;
  onNavigate: (route: NavRoute) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

interface NavItemConfig {
  id: NavRoute;
  label: string;
  shortLabel: string;
  description: string;
  icon: React.ReactNode;
  badge?: string;
}

interface NavSectionConfig {
  title: string;
  items: NavItemConfig[];
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentRoute,
  onNavigate,
  mobileOpen,
  onCloseMobile,
}) => {
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem('biosphere_sidebar_collapsed') === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const syncCollapsed = () => {
      try {
        setCollapsed(localStorage.getItem('biosphere_sidebar_collapsed') === 'true');
      } catch { }
    };
    window.addEventListener('biosphere:sidebar-preference-changed', syncCollapsed);
    window.addEventListener('storage', syncCollapsed);
    return () => {
      window.removeEventListener('biosphere:sidebar-preference-changed', syncCollapsed);
      window.removeEventListener('storage', syncCollapsed);
    };
  }, []);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('biosphere_sidebar_collapsed', String(next));
        window.dispatchEvent(new Event('biosphere:sidebar-preference-changed'));
      } catch { }
      return next;
    });
  };

  const navSections: NavSectionConfig[] = [
    {
      title: 'Visualisation',
      items: [
        {
          id: 'dashboard',
          label: 'Dashboard',
          shortLabel: 'Home',
          description: 'Biology Hub & Overview',
          icon: <LayoutDashboard className="w-4 h-4" />,
        },
        {
          id: '3d-ai',
          label: '3D + AI Workspace',
          shortLabel: '3D + AI',
          description: 'Integrated Anatomy & Tutor',
          icon: <Sparkles className="w-4 h-4" />,
          badge: '75 / 25',
        },
        {
          id: '3d-only',
          label: '3D Anatomy Explorer',
          shortLabel: 'Anatomy',
          description: 'Full-Viewport Anatomy',
          icon: <Box className="w-4 h-4" />,
          badge: 'Dedicated',
        },
        {
          id: 'learning-lab',
          label: '3D Model Library',
          shortLabel: 'Library',
          description: 'Organs, Tissues & Cells',
          icon: <FlaskConical className="w-4 h-4" />,
          badge: '7 Models',
        },
      ],
    },
    {
      title: '',
      items: [
        {
          id: 'ai',
          label: 'AI Chat',
          shortLabel: 'AI Chat',
          description: 'Gemini Biology Conversation',
          icon: <MessageCircle className="w-4 h-4" />,
          badge: 'Gemini',
        },
      ],
    },
    {
      title: 'Workspace & Setup',
      items: [
        {
          id: 'settings',
          label: 'Settings',
          shortLabel: 'Settings',
          description: 'Account & Preferences',
          icon: <Settings className="w-4 h-4" />,
        },
      ],
    },
  ];

  const isRouteActive = (itemId: NavRoute): boolean => {
    if (currentRoute === itemId) return true;
    if (itemId === '3d-ai' && currentRoute === 'anatomy') return true;
    if (itemId === 'ai' && currentRoute === 'tutor') return true;
    if (itemId === 'curriculum' && currentRoute === 'library') return true;
    return false;
  };

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {mobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-[#070B14]/80 backdrop-blur-sm z-40 lg:hidden"
        />
      )}

      {/* Sidebar Rail / Drawer */}
      <aside
        className={`fixed lg:static top-0 left-0 bottom-0 z-50 bg-[#070B14] border-r border-white/[0.08] flex flex-col justify-between transition-all duration-300 select-none ${mobileOpen ? 'translate-x-0 w-72' : '-translate-x-full lg:translate-x-0'
          } ${collapsed ? 'lg:w-[72px]' : 'lg:w-64'}`}
      >
        <div className="flex flex-col h-full overflow-hidden">
          {/* Brand Identity Header */}
          <div className="h-16 px-4 border-b border-white/[0.08] flex items-center justify-between shrink-0 bg-[#070B14]">
            <div
              onClick={() => onNavigate('dashboard')}
              className="flex items-center gap-3 cursor-pointer group min-w-0"
              title="BioSphere AI — Understand Biology. Visualise Life."
            >
              <div className="w-9 h-9 rounded-xl bg-[#101B2B] border border-white/[0.12] flex items-center justify-center text-[#20D5C2] shrink-0 group-hover:border-[#20D5C2]/40 transition">
                <Dna className="w-4.5 h-4.5 text-[#20D5C2]" />
              </div>
              {!collapsed && (
                <div className="truncate">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-bold text-white tracking-tight">
                      BioSphere <span className="text-[#20D5C2]">AI</span>
                    </span>
                  </div>
                  <p className="text-[10.5px] text-[#71839A] font-medium tracking-tight truncate">
                    Understand Biology. Visualise Life.
                  </p>
                </div>
              )}
            </div>

            {/* Mobile Close Button */}
            <button
              onClick={onCloseMobile}
              className="lg:hidden p-1.5 text-[#71839A] hover:text-white rounded-lg transition"
              aria-label="Close Navigation"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Sections */}
          <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-4">
            {navSections.map((section, idx) => (
              <div
                key={section.title || `section-${idx}`}
                className={`space-y-0.5 ${!section.title ? 'pt-2 border-t border-white/[0.06]' : ''}`}
              >
                {!collapsed && section.title && (
                  <div className="px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider text-[#71839A] font-semibold">
                    {section.title}
                  </div>
                )}
                {section.items.map((item) => {
                  const active = isRouteActive(item.id);
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        onNavigate(item.id);
                        onCloseMobile();
                      }}
                      title={`${item.label} — ${item.description}`}
                      className={`w-full rounded-xl text-left transition-all duration-150 group relative flex items-center ${collapsed
                        ? 'p-2.5 justify-center'
                        : 'px-2.5 py-2 gap-2.5'
                        } ${active
                          ? 'bg-[#101B2B] text-white border border-white/[0.10]'
                          : 'text-[#A5B4C7] hover:text-white hover:bg-[#0A1220] border border-transparent'
                        }`}
                    >
                      {/* Active Left Indicator Bar */}
                      {active && (
                        <span className="absolute left-0 top-2 bottom-2 w-0.5 bg-[#20D5C2] rounded-r-full" />
                      )}

                      <div
                        className={`p-1 rounded-lg shrink-0 transition ${active
                          ? 'text-[#20D5C2]'
                          : 'text-[#71839A] group-hover:text-slate-200'
                          }`}
                      >
                        {item.icon}
                      </div>

                      {!collapsed && (
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xs font-medium tracking-tight truncate">
                              {item.label}
                            </span>
                            {item.badge && (
                              <span
                                className={`text-[9.5px] font-mono px-1.5 py-0.2 rounded border shrink-0 ${active
                                  ? 'bg-[#20D5C2]/10 text-[#20D5C2] border-[#20D5C2]/25'
                                  : 'bg-[#101B2B] text-[#71839A] border-white/[0.06]'
                                  }`}
                              >
                                {item.badge}
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </nav>

          {/* Sidebar Footer with Collapse Toggle */}
          <div className="h-12 px-3 border-t border-white/[0.08] bg-[#070B14] flex items-center justify-between shrink-0">
            {!collapsed ? (
              <span className="text-[10px] text-[#71839A] font-mono truncate">
                BioSphere AI v2.5
              </span>
            ) : null}

            <button
              onClick={toggleCollapsed}
              className="hidden lg:flex items-center justify-center p-1.5 rounded-lg text-[#71839A] hover:text-white hover:bg-[#101B2B] transition border border-transparent hover:border-white/[0.08]"
              title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar to Rail'}
              aria-label="Toggle Sidebar"
            >
              {collapsed ? (
                <ChevronRight className="w-4 h-4 text-[#20D5C2]" />
              ) : (
                <ChevronLeft className="w-4 h-4 text-[#71839A]" />
              )}
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
