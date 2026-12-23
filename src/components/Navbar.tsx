import React, { useState } from 'react';
import {
  Heart,
  Sparkles,
  Calendar,
  CheckSquare,
  Award,
  Building2,
  UserCheck,
  Bot,
  RotateCcw,
  Sliders,
  Sun,
  Moon,
  LogOut,
  Menu,
  X,
  ShieldCheck,
  Flag
} from 'lucide-react';
import { useApp } from '../context/AppContext';

interface Props {
  onOpenProfile: () => void;
}

export const Navbar: React.FC<Props> = ({ onOpenProfile }) => {
  const {
    userRole,
    setUserRole,
    activeTab,
    setActiveTab,
    volunteerProfile,
    aiAssistantOpen,
    setAiAssistantOpen,
    resetToDemoData,
    ngos,
    selectedNGOId,
    setReportIssueOpen,
    theme,
    toggleTheme,
    currentUser,
    logout
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { id: 'opportunities', label: 'Discover', icon: Sparkles },
    { id: 'schedule', label: 'Schedule', icon: Calendar },
    { id: 'tasks', label: 'Tasks', icon: CheckSquare },
    { id: 'passport', label: 'Passport', icon: Award },
    { id: 'ngo-hub', label: 'NGO Hub', icon: Building2 },
    { id: 'admin', label: 'Admin', icon: ShieldCheck },
  ];

  const activeNGO = ngos.find(n => n.id === selectedNGOId) || ngos[0];
  const displayName =
    userRole === 'admin'
      ? 'Platform Admin'
      : userRole === 'ngo'
      ? activeNGO?.name || currentUser?.name || 'NGO Coordinator'
      : currentUser?.name || volunteerProfile.name;
  const displayAvatar =
    userRole === 'admin'
      ? currentUser?.avatar || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=250&auto=format&fit=crop&q=80'
      : userRole === 'ngo'
      ? activeNGO?.logo || currentUser?.avatar || volunteerProfile.avatar
      : currentUser?.avatar || volunteerProfile.avatar;
  const firstName = displayName.split(' ')[0];

  const handleSelectTab = (tabId: string) => {
    setActiveTab(tabId);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#fff9fb]/95 dark:bg-slate-900/90 backdrop-blur-md border-b border-pink-200 dark:border-slate-800 shadow-xs transition-colors duration-200">
      {/* Top Banner Bar for Role & AI notice */}
      <div className="bg-gradient-to-r from-[#ffd6e7] via-[#ffe4ee] to-[#ffd1e3] dark:from-slate-900 dark:via-pink-950/30 dark:to-slate-900 border-b border-pink-200 dark:border-slate-800 text-pink-950 dark:text-slate-200 text-xs px-3 sm:px-6 lg:px-8 py-1.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="hidden md:inline text-pink-900/80 dark:text-slate-300 truncate">
              Matching volunteer skills, causes, and availability with verified community impact.
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Persona Switcher */}
            <div className="flex items-center bg-white/70 dark:bg-slate-800 border border-emerald-200/90 dark:border-slate-700 rounded-lg p-0.5 text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => {
                  setUserRole('volunteer');
                  if (activeTab === 'ngo-hub' || activeTab === 'admin') setActiveTab('opportunities');
                }}
                className={`px-2 py-0.5 rounded-md transition-all flex items-center gap-1 whitespace-nowrap cursor-pointer ${
                  userRole === 'volunteer'
                    ? 'bg-white dark:bg-slate-700 text-emerald-700 dark:text-emerald-300 shadow-xs font-bold'
                    : 'text-pink-900/75 dark:text-slate-300 hover:text-pink-950 dark:hover:text-white'
                }`}
              >
                <UserCheck className="w-3 h-3 shrink-0" />
                <span>Volunteer</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setUserRole('ngo');
                  setActiveTab('ngo-hub');
                }}
                className={`px-2 py-0.5 rounded-md transition-all flex items-center gap-1 whitespace-nowrap cursor-pointer ${
                  userRole === 'ngo'
                    ? 'bg-white dark:bg-slate-700 text-teal-700 dark:text-teal-300 shadow-xs font-bold'
                    : 'text-pink-900/75 dark:text-slate-300 hover:text-pink-950 dark:hover:text-white'
                }`}
              >
                <Building2 className="w-3 h-3 shrink-0" />
                <span>NGO Hub</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setUserRole('admin');
                  setActiveTab('admin');
                }}
                className={`px-2 py-0.5 rounded-md transition-all flex items-center gap-1 whitespace-nowrap cursor-pointer ${
                  userRole === 'admin'
                    ? 'bg-white dark:bg-slate-700 text-emerald-700 dark:text-emerald-300 shadow-xs font-bold'
                    : 'text-pink-900/75 dark:text-slate-300 hover:text-pink-950 dark:hover:text-white'
                }`}
              >
                <ShieldCheck className="w-3 h-3 shrink-0" />
                <span>Admin</span>
              </button>
            </div>

            <button
              type="button"
              onClick={resetToDemoData}
              title="Reset to fresh demo seed data"
              className="hidden sm:flex text-pink-900/70 dark:text-slate-400 hover:text-pink-950 dark:hover:text-white items-center gap-1 text-[11px] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span className="hidden lg:inline">Reset Demo</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-2 sm:gap-4">
          {/* Brand Logo */}
          <button
            type="button"
            onClick={() => handleSelectTab('opportunities')}
            className="flex items-center gap-2.5 cursor-pointer group shrink-0 text-left"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-md shadow-emerald-500/20 group-hover:scale-105 transition-transform shrink-0">
              <Heart className="w-4 h-4 fill-white" />
            </div>
            <div className="leading-none">
              <div className="flex items-center gap-1.5">
                <span className="text-base sm:text-lg font-extrabold tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
                  VolunteerMatch
                </span>
                <span className="bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 text-[10px] font-black px-1.5 py-0.5 rounded-md border border-emerald-300 dark:border-emerald-700/60 shrink-0">
                  AI
                </span>
              </div>
              <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400 mt-0.5 hidden sm:block whitespace-nowrap">
                Smart Volunteer &amp; NGO Matching
              </p>
            </div>
          </button>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1 bg-white/70 dark:bg-slate-800/50 border border-emerald-100 dark:border-slate-700/60 rounded-2xl p-1 shrink-0">
            {navItems.map(item => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectTab(item.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                    isActive
                      ? 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 font-bold shadow-xs border border-emerald-200 dark:border-emerald-800/70'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-slate-800 border border-transparent'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 dark:text-slate-500'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Action Buttons */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Light / Dark Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="w-9 h-9 flex items-center justify-center rounded-xl border border-emerald-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-emerald-50 dark:hover:bg-slate-700 transition-all cursor-pointer shadow-xs shrink-0"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-teal-600" />
              )}
            </button>

            {/* Report Issue Button (Volunteer / NGO) */}
            {userRole !== 'admin' && (
              <button
                type="button"
                onClick={() => setReportIssueOpen(true)}
                aria-label="Report an issue"
                title="Report an issue or complaint to Admin"
                className="hidden sm:flex w-9 h-9 items-center justify-center rounded-xl border border-emerald-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-all cursor-pointer shadow-xs shrink-0"
              >
                <Flag className="w-4 h-4" />
              </button>
            )}

            {/* AI Assistant Button */}
            <button
              type="button"
              onClick={() => setAiAssistantOpen(!aiAssistantOpen)}
              className="h-9 flex items-center gap-1.5 px-2.5 sm:px-3.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl text-xs font-bold shadow-xs hover:shadow-md hover:brightness-105 active:scale-95 transition-all cursor-pointer whitespace-nowrap shrink-0"
            >
              <Bot className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">Ask AI</span>
            </button>

            {/* Compact Single-Line Profile Pill */}
            <button
              type="button"
              onClick={onOpenProfile}
              className="h-9 hidden sm:flex items-center gap-2 pl-1 pr-2.5 rounded-full border border-emerald-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-slate-700/80 cursor-pointer transition-colors shadow-xs whitespace-nowrap shrink-0"
              title={userRole === 'ngo' ? 'View NGO Coordinator Profile' : 'Edit Skills, Availability & Preferences'}
            >
              <img
                src={displayAvatar}
                alt={displayName}
                className="w-7 h-7 rounded-full object-cover ring-2 ring-emerald-500/40 shrink-0"
              />
              <span className="text-xs font-bold text-slate-800 dark:text-slate-100 hidden md:inline">
                {firstName}
              </span>
              <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200 dark:border-emerald-800 px-1.5 py-0.5 rounded-full hidden xl:inline">
                {userRole === 'admin' ? 'Admin' : userRole === 'ngo' ? 'NGO' : `${volunteerProfile.verifiedHours}h`}
              </span>
              <Sliders className="w-3.5 h-3.5 text-slate-400 shrink-0 hidden md:inline" />
            </button>

            {/* Logout Button (Desktop) */}
            <button
              type="button"
              onClick={logout}
              title="Sign out"
              aria-label="Sign out"
              className="hidden sm:flex w-9 h-9 items-center justify-center rounded-xl border border-emerald-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-all cursor-pointer shadow-xs shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </button>

            {/* Mobile Hamburger Menu Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(prev => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="lg:hidden w-9 h-9 flex items-center justify-center rounded-xl border border-emerald-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-emerald-50 dark:hover:bg-slate-700 transition-all cursor-pointer shadow-xs shrink-0"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Tablet/Mobile Quick Tab Bar */}
        <div className="flex lg:hidden items-center gap-1.5 py-2 border-t border-emerald-100 dark:border-slate-800 overflow-x-auto scrollbar-none">
          {navItems.map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectTab(item.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-all ${
                  isActive
                    ? 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 font-bold'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-transparent'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Expandable Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-emerald-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-4 space-y-3 shadow-lg">
          <div className="flex items-center justify-between p-3 rounded-2xl bg-[#fff5f8] dark:bg-slate-800/80 border border-pink-200 dark:border-slate-700">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={displayAvatar}
                alt={displayName}
                className="w-10 h-10 rounded-full object-cover ring-2 ring-emerald-500/40 shrink-0"
              />
              <div className="min-w-0">
                <div className="text-sm font-bold text-slate-900 dark:text-white truncate">{displayName}</div>
                <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                  {userRole === 'admin' ? 'Platform Admin' : userRole === 'ngo' ? 'NGO Coordinator' : `${volunteerProfile.verifiedHours} verified hrs`}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenProfile();
              }}
              className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-700 border border-emerald-200 dark:border-slate-600 text-xs font-bold text-slate-800 dark:text-white cursor-pointer"
            >
              Profile
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {userRole !== 'admin' && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setReportIssueOpen(true);
                }}
                className="col-span-2 flex items-center justify-center gap-1.5 py-2.5 rounded-xl border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/40 text-xs font-bold text-amber-800 dark:text-amber-300 cursor-pointer"
              >
                <Flag className="w-3.5 h-3.5" />
                Report Issue to Admin
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                resetToDemoData();
                setMobileMenuOpen(false);
              }}
              className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl border border-emerald-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Demo
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                void logout();
              }}
              className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/50 text-xs font-bold text-rose-600 dark:text-rose-400 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
