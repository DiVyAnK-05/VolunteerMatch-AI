import React, { useState } from 'react';
import {
  Heart,
  Sparkles,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Calendar,
  Award,
  Building2,
  UserCheck,
  Sun,
  Moon,
  AlertCircle,
  Loader2,
  TrendingUp,
  Phone,
  FileText,
  Upload,
  X,
  Briefcase
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { InteractiveNetworkCanvas } from './InteractiveNetworkCanvas';
import { ALL_CAUSES_LIST } from '../data/seedData';

const NGO_WORKING_FIELDS = [
  'Medical & Healthcare',
  'Social Work & Community',
  'Education & Youth',
  'Hunger Relief & Food Rescue',
  'Environment & Clean Air',
  'Women Empowerment & Skills',
  'Animal Welfare & Stray Care',
  'Disaster Relief & Aid',
  'Senior Citizens Care',
  'Child Welfare',
  'Tech for Social Good',
  'Other',
];

const MAX_RESUME_BYTES = 1.5 * 1024 * 1024;

export const LoginPage: React.FC = () => {
  const { login, register, loginWithDemo, theme, toggleTheme, backendConnected, opportunities } = useApp();

  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'volunteer' | 'ngo'>('volunteer');
  const [phone, setPhone] = useState('');
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [resumeFileName, setResumeFileName] = useState<string>('');
  const [resumeFileSize, setResumeFileSize] = useState<number>(0);
  const [resumeDataUrl, setResumeDataUrl] = useState<string>('');
  const [ngoField, setNgoField] = useState<string>('');
  const [ngoCustomField, setNgoCustomField] = useState<string>('');
  const [darpanId, setDarpanId] = useState<string>('');
  const [fcraRegistrationNo, setFcraRegistrationNo] = useState<string>('');
  const [registration12A, setRegistration12A] = useState<string>('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [spotlight, setSpotlight] = useState<{ x: number; y: number; active: boolean }>({
    x: 50,
    y: 50,
    active: false,
  });

  const toggleInterest = (cause: string) => {
    setSelectedInterests(prev =>
      prev.includes(cause) ? prev.filter(c => c !== cause) : [...prev, cause]
    );
  };

  const handleResumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_RESUME_BYTES) {
      setError('Resume file must be under 1.5 MB (PDF, DOC, or DOCX).');
      e.target.value = '';
      return;
    }
    setResumeFileName(file.name);
    setResumeFileSize(file.size);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setResumeDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const clearResume = () => {
    setResumeFileName('');
    setResumeFileSize(0);
    setResumeDataUrl('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === 'signup' && role === 'ngo') {
      const resolvedField = ngoField === 'Other' ? ngoCustomField.trim() : ngoField;
      if (!resolvedField) {
        setError('Please select or enter your NGO working field.');
        return;
      }
      const cleanDarpan = darpanId.trim().toUpperCase();
      if (!/^[A-Z]{2}\/\d{4}\/\d{5,9}$/.test(cleanDarpan)) {
        setError('Please enter a valid NGO Darpan ID (example: DL/2020/0254819).');
        return;
      }
      const cleanFcra = fcraRegistrationNo.trim();
      if (cleanFcra && !/^\d{9}$/.test(cleanFcra)) {
        setError('FCRA Registration No. must be 9 digits (leave blank if your NGO does not have FCRA).');
        return;
      }
      if (registration12A.trim().length < 8) {
        setError('Please enter a valid 12A Registration Number (at least 8 characters).');
        return;
      }
    }

    setIsSubmitting(true);

    try {
      const resolvedNgoField = ngoField === 'Other' ? ngoCustomField.trim() : ngoField;
      const result =
        mode === 'signin'
          ? await login(email, password)
          : await register({
              name,
              email,
              password,
              role,
              ...(role === 'volunteer'
                ? {
                    phone: phone.trim(),
                    interests: selectedInterests,
                    resumeFileName: resumeFileName || undefined,
                    resumeFileSize: resumeFileSize || undefined,
                    resumeDataUrl: resumeDataUrl || undefined,
                  }
                : {
                    phone: phone.trim() || undefined,
                    ngoFocusArea: resolvedNgoField,
                    darpanId: darpanId.trim().toUpperCase(),
                    fcraRegistrationNo: fcraRegistrationNo.trim() || undefined,
                    registration12A: registration12A.trim().toUpperCase(),
                  }),
            });

      if (!result.ok && result.error) {
        setError(result.error);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDemoFill = async (demoRole: 'volunteer' | 'ngo' | 'admin') => {
    setError(null);
    setIsSubmitting(true);
    try {
      await loginWithDemo(demoRole);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCardMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setSpotlight({ x, y, active: true });
  };

  const featureCards = [
    {
      icon: Sparkles,
      title: 'AI Match Scoring',
      desc: 'Multi-factor skill, cause & schedule compatibility rankings.',
      delay: '0.08s',
    },
    {
      icon: Calendar,
      title: 'Shift & iCal Sync',
      desc: 'Overlap detection, on-site check-in & calendar export.',
      delay: '0.16s',
    },
    {
      icon: Award,
      title: 'Service Passport',
      desc: 'QR-verified certificates & dynamic milestone badges.',
      delay: '0.24s',
    },
    {
      icon: ShieldCheck,
      title: 'NGO Hub Portal',
      desc: 'Post opportunities with AI and review ranked candidates.',
      delay: '0.32s',
    },
  ];

  return (
    <div className="relative min-h-screen flex flex-col bg-[#fff0f5] dark:bg-slate-950 text-slate-800 dark:text-slate-100 transition-colors duration-200 overflow-x-hidden">
      {/* Interactive Constellation Network + Ambient Orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-28 -left-24 w-80 sm:w-[28rem] h-80 sm:h-[28rem] rounded-full bg-pink-300/25 dark:bg-pink-500/10 blur-3xl animate-float-alt" />
        <div className="absolute -bottom-32 -right-20 w-80 sm:w-[28rem] h-80 sm:h-[28rem] rounded-full bg-rose-300/25 dark:bg-rose-500/10 blur-3xl animate-float-slow" />
        <InteractiveNetworkCanvas dark={theme === 'dark'} />
      </div>

      {/* Top Bar */}
      <header className="relative z-10 w-full border-b border-pink-200/80 dark:border-slate-800 bg-[#fff9fb]/85 dark:bg-slate-900/80 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-md shadow-emerald-500/20">
              <Heart className="w-4 h-4 sm:w-5 sm:h-5 fill-white" />
            </div>
            <div className="leading-none">
              <div className="flex items-center gap-1.5">
                <span className="text-lg sm:text-xl font-extrabold tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
                  VolunteerMatch
                </span>
                <span className="bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 text-[10px] sm:text-[11px] font-black px-1.5 py-0.5 rounded-md border border-emerald-300 dark:border-emerald-700/60">
                  AI
                </span>
              </div>
              <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400 mt-0.5 hidden sm:block">
                Smart Volunteer &amp; NGO Matching
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-emerald-200 dark:border-slate-700 bg-white/90 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-emerald-50 dark:hover:bg-slate-700 text-xs font-semibold transition-all cursor-pointer shadow-xs shrink-0 whitespace-nowrap"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="w-4 h-4 text-amber-400" />
                <span className="hidden sm:inline">Light Mode</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-teal-600" />
                <span className="hidden sm:inline">Dark Mode</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Main Auth Grid */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 sm:px-6 py-6 sm:py-10">
        <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
          {/* Left Hero Info Panel (appears below form on mobile for fast sign-in) */}
          <div className="lg:col-span-6 space-y-5 order-2 lg:order-1">
            <div className="hidden lg:block space-y-4 animate-fade-up">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/90 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-bold shadow-xs">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Live AI Community Platform
              </div>

              <h1 className="text-4xl font-black tracking-tight text-slate-900 dark:text-white leading-[1.12]">
                Connect Your Skills to{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500 dark:from-emerald-400 dark:to-teal-300">
                  Meaningful Impact
                </span>
              </h1>

              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-lg">
                Sign in to unlock personalized AI opportunity rankings, live shift scheduling, Kanban task boards, and QR-verifiable service certificates. Move your cursor to explore the network.
              </p>

              {/* Floating Live Metric Chip */}
              <div className="inline-flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-white/85 dark:bg-slate-900/80 border border-emerald-200/80 dark:border-slate-800 shadow-sm backdrop-blur-sm animate-float-slow">
                <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 flex items-center justify-center">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <div className="text-xs leading-tight">
                  <div className="font-extrabold text-slate-900 dark:text-white">
                    {opportunities.length}+ Verified Causes Ready
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    Real-time multi-factor compatibility scoring
                  </div>
                </div>
              </div>
            </div>

            {/* Feature Highlights (compact 2x2 on mobile and desktop) */}
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3 pt-1">
              {featureCards.map((card, i) => {
                const Icon = card.icon;
                return (
                  <div
                    key={i}
                    style={{ animationDelay: card.delay }}
                    className="group animate-fade-up bg-white/85 dark:bg-slate-900/85 backdrop-blur-sm p-3.5 sm:p-4 rounded-2xl border border-emerald-200/80 dark:border-slate-800 shadow-xs hover:shadow-md hover:-translate-y-1 hover:border-emerald-400 dark:hover:border-emerald-700 transition-all duration-300"
                  >
                    <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 flex items-center justify-center mb-2 group-hover:scale-110 group-hover:rotate-3 transition-transform">
                      <Icon className="w-4 h-4" />
                    </div>
                    <h3 className="text-xs font-bold text-slate-900 dark:text-white">{card.title}</h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                      {card.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Auth Card (shown first on mobile for quick access) */}
          <div className="lg:col-span-6 order-1 lg:order-2 w-full">
            {/* Compact Mobile Headline */}
            <div className="lg:hidden text-center mb-4 space-y-1.5 animate-fade-up">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/90 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live AI Community Platform
              </div>
              <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white leading-tight">
                Connect Skills to{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500">
                  Impact
                </span>
              </h1>
            </div>

            <div
              onMouseMove={handleCardMouseMove}
              onMouseLeave={() => setSpotlight(prev => ({ ...prev, active: false }))}
              className="relative animate-fade-up overflow-hidden bg-white/95 dark:bg-slate-900/95 backdrop-blur-md rounded-3xl shadow-xl shadow-emerald-900/5 border border-emerald-200 dark:border-slate-800 p-5 sm:p-8 space-y-5"
            >
              {/* Cursor-following subtle radial spotlight */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                style={{
                  opacity: spotlight.active ? 1 : 0,
                  background: `radial-gradient(360px circle at ${spotlight.x}% ${spotlight.y}%, rgba(244, 114, 182, ${theme === 'dark' ? '0.14' : '0.10'}), transparent 60%)`,
                }}
              />

              {/* Animated Mode Switch Tabs */}
              <div className="relative flex bg-[#fff0f5] dark:bg-slate-800 p-1 rounded-2xl border border-pink-200/80 dark:border-slate-700">
                <div
                  aria-hidden="true"
                  className={`absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-xl bg-white dark:bg-slate-700 shadow-xs transition-transform duration-300 ease-out ${
                    mode === 'signup' ? 'translate-x-full' : 'translate-x-0'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => {
                    setMode('signin');
                    setError(null);
                  }}
                  className={`relative z-10 flex-1 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                    mode === 'signin'
                      ? 'text-slate-900 dark:text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup');
                    setError(null);
                  }}
                  className={`relative z-10 flex-1 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                    mode === 'signup'
                      ? 'text-slate-900 dark:text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Create Account
                </button>
              </div>

              <div className="relative">
                <h2 className="text-xl font-black text-slate-900 dark:text-white">
                  {mode === 'signin' ? 'Welcome back' : 'Join VolunteerMatch AI'}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {mode === 'signin'
                    ? 'Enter your credentials or use an instant demo account below.'
                    : 'Create your free account to unlock AI volunteer matching.'}
                </p>
              </div>

              {/* Error Banner */}
              {error && (
                <div className="relative flex items-start gap-2.5 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="relative space-y-3.5">
                {mode === 'signup' && (
                  <>
                    {/* Role Selector */}
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                        Account Role
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setRole('volunteer')}
                          className={`p-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                            role === 'volunteer'
                              ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-700 dark:text-emerald-300 ring-2 ring-emerald-500/20'
                              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          <UserCheck className="w-4 h-4" />
                          Volunteer
                        </button>
                        <button
                          type="button"
                          onClick={() => setRole('ngo')}
                          className={`p-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                            role === 'ngo'
                              ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-700 dark:text-emerald-300 ring-2 ring-emerald-500/20'
                              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          <Building2 className="w-4 h-4" />
                          NGO Hub
                        </button>
                      </div>
                    </div>

                    {/* Full Name / Organization Name */}
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1">
                        {role === 'ngo' ? 'Organization / NGO Name' : 'Full Name'}
                      </label>
                      <div className="relative">
                        {role === 'ngo' ? (
                          <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        ) : (
                          <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        )}
                        <input
                          type="text"
                          required
                          value={name}
                          onChange={e => setName(e.target.value)}
                          placeholder={role === 'ngo' ? 'e.g. Seva Care Foundation' : 'e.g. Aarav Sharma'}
                          className="w-full text-xs pl-9 pr-3 py-2.5 rounded-xl border border-emerald-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-400 focus:outline-hidden transition-all"
                        />
                      </div>
                    </div>

                    {/* NGO Working Field */}
                    {role === 'ngo' && (
                      <div className="space-y-2">
                        <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                          NGO Working Field / Area
                        </label>
                        <div className="relative">
                          <Briefcase className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <select
                            required
                            value={ngoField}
                            onChange={e => setNgoField(e.target.value)}
                            className="w-full text-xs pl-9 pr-3 py-2.5 rounded-xl border border-emerald-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-400 focus:outline-hidden transition-all"
                          >
                            <option value="">Select field (Medical, Social Work, etc.)</option>
                            {NGO_WORKING_FIELDS.map(field => (
                              <option key={field} value={field}>
                                {field}
                              </option>
                            ))}
                          </select>
                        </div>
                        {ngoField === 'Other' && (
                          <input
                            type="text"
                            required
                            value={ngoCustomField}
                            onChange={e => setNgoCustomField(e.target.value)}
                            placeholder="Enter your NGO working field..."
                            className="w-full text-xs px-3 py-2.5 rounded-xl border border-emerald-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                          />
                        )}

                        {/* NGO Verification Credentials */}
                        <div className="p-3 rounded-2xl border border-emerald-200 dark:border-slate-700 bg-emerald-50/60 dark:bg-slate-800/60 space-y-2.5">
                          <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider">
                            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                            NGO Verification Details
                          </div>

                          <div>
                            <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1">
                              NGO Darpan ID *
                            </label>
                            <input
                              type="text"
                              required
                              value={darpanId}
                              onChange={e => setDarpanId(e.target.value)}
                              placeholder="e.g. DL/2020/0254819"
                              className="w-full text-xs font-mono px-3 py-2 rounded-xl border border-emerald-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden uppercase"
                            />
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <div>
                              <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1">
                                12A Registration No. *
                              </label>
                              <input
                                type="text"
                                required
                                value={registration12A}
                                onChange={e => setRegistration12A(e.target.value)}
                                placeholder="e.g. AABCP1234CE20214"
                                className="w-full text-xs font-mono px-3 py-2 rounded-xl border border-emerald-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden uppercase"
                              />
                            </div>

                            <div>
                              <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1">
                                FCRA Reg. No. (optional)
                              </label>
                              <input
                                type="text"
                                inputMode="numeric"
                                maxLength={9}
                                value={fcraRegistrationNo}
                                onChange={e => setFcraRegistrationNo(e.target.value.replace(/\D/g, ''))}
                                placeholder="9-digit number"
                                className="w-full text-xs font-mono px-3 py-2 rounded-xl border border-emerald-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                              />
                            </div>
                          </div>

                          <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-snug">
                            New NGO accounts start as <strong>Pending Verification</strong> until checked against the official NITI Aayog NGO Darpan, Income Tax 12A, and MHA FCRA registries.
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Volunteer Phone Number */}
                    {role === 'volunteer' && (
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1">
                          Phone Number
                        </label>
                        <div className="relative">
                          <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="tel"
                            required
                            value={phone}
                            onChange={e => setPhone(e.target.value)}
                            placeholder="e.g. +91 98765 43210"
                            className="w-full text-xs pl-9 pr-3 py-2.5 rounded-xl border border-emerald-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-400 focus:outline-hidden transition-all"
                          />
                        </div>
                      </div>
                    )}
                  </>
                )}

                {/* Email */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full text-xs pl-9 pr-3 py-2.5 rounded-xl border border-emerald-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-400 focus:outline-hidden transition-all"
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder={mode === 'signup' ? 'At least 6 characters' : 'Enter your password'}
                      className="w-full text-xs pl-9 pr-10 py-2.5 rounded-xl border border-emerald-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-400 focus:outline-hidden transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(prev => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Volunteer-only Interests & Resume */}
                {mode === 'signup' && role === 'volunteer' && (
                  <>
                    {/* Interests */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                          Interests ({selectedInterests.length} selected)
                        </label>
                        <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">
                          Used for AI matching
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto p-2 rounded-xl border border-emerald-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/60">
                        {ALL_CAUSES_LIST.map(cause => {
                          const active = selectedInterests.includes(cause);
                          return (
                            <button
                              key={cause}
                              type="button"
                              onClick={() => toggleInterest(cause)}
                              className={`px-2.5 py-1 rounded-full text-[10px] font-semibold border transition-all cursor-pointer ${
                                active
                                  ? 'bg-emerald-500 text-white border-emerald-500 shadow-xs'
                                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-300'
                              }`}
                            >
                              {active ? '✓ ' : '+ '}
                              {cause}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Resume Upload */}
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1">
                        Resume (PDF / DOC / DOCX, optional)
                      </label>
                      {resumeFileName ? (
                        <div className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border border-emerald-300 dark:border-emerald-700 bg-emerald-50/70 dark:bg-emerald-950/40 text-xs">
                          <div className="flex items-center gap-2 min-w-0">
                            <FileText className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                            <div className="min-w-0">
                              <div className="font-semibold text-slate-800 dark:text-slate-100 truncate">
                                {resumeFileName}
                              </div>
                              <div className="text-[10px] text-slate-500 dark:text-slate-400">
                                {(resumeFileSize / 1024).toFixed(1)} KB • Ready to attach
                              </div>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={clearResume}
                            aria-label="Remove resume"
                            className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer shrink-0"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <label className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-dashed border-emerald-300 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/50 hover:bg-emerald-50/60 dark:hover:bg-slate-800 text-xs text-slate-600 dark:text-slate-300 font-medium cursor-pointer transition-colors">
                          <Upload className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          <span>Upload your resume (max 1.5 MB)</span>
                          <input
                            type="file"
                            accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                            onChange={handleResumeChange}
                            className="hidden"
                          />
                        </label>
                      )}
                    </div>
                  </>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="shimmer-btn w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white rounded-xl text-xs font-extrabold shadow-md shadow-emerald-600/20 hover:shadow-lg transition-all active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>{mode === 'signin' ? 'Signing in...' : 'Creating account...'}</span>
                    </>
                  ) : (
                    <>
                      <span>{mode === 'signin' ? 'Sign In to Dashboard' : 'Create Account & Continue'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>

              {/* Quick Demo Access */}
              <div className="relative pt-4 border-t border-emerald-100 dark:border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400">
                  <span className="font-bold uppercase tracking-wider whitespace-nowrap">Instant Demo Access</span>
                  <span className="text-[10px] font-semibold flex items-center gap-1 whitespace-nowrap text-emerald-600 dark:text-emerald-400">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    {backendConnected ? 'API Live' : 'Ready (Browser Mode)'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => handleDemoFill('volunteer')}
                    className="p-2.5 rounded-xl border border-emerald-200 dark:border-slate-700 bg-[#fff5f8] dark:bg-slate-800/80 hover:bg-pink-100/70 dark:hover:bg-slate-800 hover:-translate-y-0.5 text-left transition-all cursor-pointer group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <UserCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        Aarav Sharma
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:translate-x-0.5 transition-transform shrink-0" />
                    </div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                      aarav.sharma@example.in
                    </div>
                  </button>

                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => handleDemoFill('ngo')}
                    className="p-2.5 rounded-xl border border-emerald-200 dark:border-slate-700 bg-[#fff5f8] dark:bg-slate-800/80 hover:bg-pink-100/70 dark:hover:bg-slate-800 hover:-translate-y-0.5 text-left transition-all cursor-pointer group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        NGO Coordinator
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:translate-x-0.5 transition-transform shrink-0" />
                    </div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                      coordinator@pehchaanstreetschool.org
                    </div>
                  </button>

                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => handleDemoFill('admin')}
                    className="sm:col-span-2 p-2.5 rounded-xl border border-emerald-300 dark:border-emerald-800 bg-gradient-to-r from-[#fff5f8] to-[#ffe4ee] dark:from-slate-800/90 dark:to-emerald-950/50 hover:brightness-97 hover:-translate-y-0.5 text-left transition-all cursor-pointer group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        Admin Portal (Oversee NGOs, Volunteers &amp; Complaints)
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 group-hover:translate-x-0.5 transition-transform shrink-0" />
                    </div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                      admin@volunteermatch.ai • admin123
                    </div>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
