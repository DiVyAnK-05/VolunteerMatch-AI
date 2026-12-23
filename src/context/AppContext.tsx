import React, { createContext, useContext, useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { 
  VolunteerProfile, 
  NGO, 
  Opportunity, 
  Application, 
  ScheduleShift, 
  Task, 
  ParticipationRecord, 
  FeedbackReview, 
  Certificate,
  TaskStatus,
  AuthUser,
  UserRole,
  ComplaintTicket,
  ComplaintStatus
} from '../types';
import { 
  initialVolunteerProfile, 
  initialNGOs, 
  initialOpportunities, 
  initialScheduleShifts, 
  initialTasks, 
  initialParticipationHistory, 
  initialReviews, 
  initialCertificates, 
  initialApplications,
  initialComplaints
} from '../data/seedData';
import { calculateCompatibilityScore } from '../utils/aiMatcher';
import { apiRequest, getAuthToken, setAuthToken } from '../utils/api';

interface ToastNotification {
  id: string;
  type: 'success' | 'info' | 'warning';
  title: string;
  message: string;
}

interface AppContextType {
  // Personas & Navigation
  userRole: UserRole;
  setUserRole: (role: UserRole) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  selectedNGOId: string;
  setSelectedNGOId: (id: string) => void;
  
  // Data
  volunteerProfile: VolunteerProfile;
  updateVolunteerProfile: (updates: Partial<VolunteerProfile>) => void;
  ngos: NGO[];
  opportunities: Opportunity[];
  addOpportunity: (opp: Omit<Opportunity, 'id' | 'createdAt' | 'spotsFilled' | 'status'>) => void;
  updateOpportunity: (id: string, updates: Partial<Opportunity>) => void;
  
  applications: Application[];
  applyToOpportunity: (oppId: string, notes: string, shiftId?: string) => boolean;
  updateApplicationStatus: (appId: string, newStatus: Application['status']) => void;

  scheduleShifts: ScheduleShift[];
  checkInToShift: (shiftId: string) => void;
  addShiftToCalendar: (opp: Opportunity, shiftId: string) => void;

  tasks: Task[];
  updateTaskStatus: (taskId: string, newStatus: TaskStatus) => void;
  addTask: (task: Omit<Task, 'id'>) => void;
  deleteTask: (taskId: string) => void;

  participationHistory: ParticipationRecord[];
  logVolunteerHours: (record: Omit<ParticipationRecord, 'id' | 'status'>) => void;
  verifyVolunteerHours: (recordId: string) => void;

  reviews: FeedbackReview[];
  addReview: (review: Omit<FeedbackReview, 'id' | 'date'>) => void;

  certificates: Certificate[];
  generateCertificate: (recordId: string) => Certificate | null;
  selectedCertificate: Certificate | null;
  setSelectedCertificate: (cert: Certificate | null) => void;

  // AI & Modals
  aiAssistantOpen: boolean;
  setAiAssistantOpen: (open: boolean) => void;
  selectedOpportunityForModal: Opportunity | null;
  setSelectedOpportunityForModal: (opp: Opportunity | null) => void;

  // Notifications & Celebrations
  toasts: ToastNotification[];
  addToast: (toast: Omit<ToastNotification, 'id'>) => void;
  removeToast: (id: string) => void;
  triggerConfettiCelebration: () => void;
  resetToDemoData: () => void;

  // Theme
  theme: 'light' | 'dark';
  setTheme: (theme: 'light' | 'dark') => void;
  toggleTheme: () => void;

  // Admin & Complaints
  complaints: ComplaintTicket[];
  submitComplaint: (ticket: Omit<ComplaintTicket, 'id' | 'status' | 'createdAt' | 'updatedAt'>) => void;
  updateComplaintStatus: (ticketId: string, status: ComplaintStatus, adminNote?: string) => void;
  toggleNGOVerification: (ngoId: string, verified?: boolean) => void;
  reportIssueOpen: boolean;
  setReportIssueOpen: (open: boolean) => void;

  // Authentication & Backend Status
  currentUser: AuthUser | null;
  backendConnected: boolean;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  register: (payload: {
    name: string;
    email: string;
    password: string;
    role: 'volunteer' | 'ngo';
    phone?: string;
    interests?: string[];
    resumeFileName?: string;
    resumeFileSize?: number;
    resumeDataUrl?: string;
    ngoFocusArea?: string;
    darpanId?: string;
    fcraRegistrationNo?: string;
    registration12A?: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  loginWithDemo: (role: UserRole) => Promise<void>;
  logout: () => Promise<void>;
}

const LOCAL_SESSION_KEY = 'vm_local_demo_session';
const LOCAL_ACCOUNTS_KEY = 'vm_local_demo_accounts';
const SEED_VERSION_KEY = 'vm_seed_version';
const CURRENT_SEED_VERSION = '2026-12-23-v3';

// Run once synchronously on module load so stale pre-upgrade localStorage data
// (duplicate Aarav Sharma test rows & old inflated profile) is cleanly replaced.
function ensureFreshLocalSeedVersion() {
  try {
    if (localStorage.getItem(SEED_VERSION_KEY) !== CURRENT_SEED_VERSION) {
      const keepTheme = localStorage.getItem('vm_theme');
      const keepSession = localStorage.getItem(LOCAL_SESSION_KEY);
      const keepAccounts = localStorage.getItem(LOCAL_ACCOUNTS_KEY);
      const keepRole = localStorage.getItem('vm_role');
      localStorage.removeItem('vm_applications');
      localStorage.removeItem('vm_volunteer');
      localStorage.removeItem('vm_opportunities');
      localStorage.removeItem('vm_schedule');
      localStorage.removeItem('vm_tasks');
      localStorage.removeItem('vm_history');
      localStorage.removeItem('vm_reviews');
      localStorage.removeItem('vm_certificates');
      localStorage.removeItem('vm_complaints');
      localStorage.removeItem('vm_ngos');
      if (keepTheme) localStorage.setItem('vm_theme', keepTheme);
      if (keepSession) localStorage.setItem(LOCAL_SESSION_KEY, keepSession);
      if (keepAccounts) localStorage.setItem(LOCAL_ACCOUNTS_KEY, keepAccounts);
      if (keepRole) localStorage.setItem('vm_role', keepRole);
      localStorage.setItem(SEED_VERSION_KEY, CURRENT_SEED_VERSION);
    }
  } catch {
    // ignore storage errors
  }
}

ensureFreshLocalSeedVersion();

interface LocalDemoAccount {
  user: AuthUser;
  passwordHash: string;
}

async function sha256Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

function getDemoUser(role: UserRole): AuthUser {
  if (role === 'admin') {
    return {
      id: 'admin-platform-01',
      name: 'Platform Admin',
      email: 'admin@volunteermatch.ai',
      role: 'admin',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=250&auto=format&fit=crop&q=80',
      lastLoginAt: new Date().toISOString(),
    };
  }
  const ngo = initialNGOs[1] || initialNGOs[0];
  if (role === 'ngo') {
    return {
      id: 'ngo-pehchaan-coord',
      name: `${ngo.name} Coordinator`,
      email: 'coordinator@pehchaanstreetschool.org',
      role: 'ngo',
      avatar: ngo.logo,
      lastLoginAt: new Date().toISOString(),
    };
  }
  return {
    id: initialVolunteerProfile.id,
    name: initialVolunteerProfile.name,
    email: initialVolunteerProfile.email,
    role: 'volunteer',
    avatar: initialVolunteerProfile.avatar,
    lastLoginAt: new Date().toISOString(),
  };
}

function readLocalAccounts(): LocalDemoAccount[] {
  try {
    const raw = localStorage.getItem(LOCAL_ACCOUNTS_KEY);
    return raw ? (JSON.parse(raw) as LocalDemoAccount[]) : [];
  } catch {
    return [];
  }
}

function saveLocalAccounts(accounts: LocalDemoAccount[]) {
  localStorage.setItem(LOCAL_ACCOUNTS_KEY, JSON.stringify(accounts));
}

function isBackendMissing(res: { ok: boolean; status: number; networkError?: boolean; error?: string }): boolean {
  if (res.ok) return false;
  return Boolean(
    res.networkError ||
      res.status === 0 ||
      res.status === 404 ||
      res.status === 405 ||
      res.error?.includes('invalid response')
  );
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Navigation & Role
  const [userRole, setUserRole] = useState<UserRole>(() => {
    const saved = localStorage.getItem('vm_role');
    return saved === 'ngo' || saved === 'admin' ? saved : 'volunteer';
  });
  const VALID_TABS = new Set(['opportunities', 'schedule', 'tasks', 'passport', 'ngo-hub', 'reviews', 'admin']);
  const [activeTab, setActiveTabState] = useState<string>(() => {
    const hash = window.location.hash.replace(/^#/, '');
    return VALID_TABS.has(hash) ? hash : 'opportunities';
  });

  const setActiveTab = (tab: string) => {
    setActiveTabState(tab);
    if (VALID_TABS.has(tab) && window.location.hash !== `#${tab}`) {
      window.history.pushState(null, '', `#${tab}`);
    }
  };

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace(/^#/, '');
      if (VALID_TABS.has(hash)) {
        setActiveTabState(hash);
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [selectedNGOId, setSelectedNGOId] = useState<string>(initialNGOs[1]?.id || initialNGOs[0]?.id);
  const [backendConnected, setBackendConnected] = useState<boolean>(false);

  // Data loaded from localStorage or seed
  const [volunteerProfile, setVolunteerProfile] = useState<VolunteerProfile>(() => {
    const saved = localStorage.getItem('vm_volunteer');
    return saved ? JSON.parse(saved) : initialVolunteerProfile;
  });

  const [ngos, setNgos] = useState<NGO[]>(() => {
    const saved = localStorage.getItem('vm_ngos');
    return saved ? JSON.parse(saved) : initialNGOs;
  });

  const [opportunities, setOpportunities] = useState<Opportunity[]>(() => {
    const saved = localStorage.getItem('vm_opportunities');
    return saved ? JSON.parse(saved) : initialOpportunities;
  });

  const [applications, setApplications] = useState<Application[]>(() => {
    const saved = localStorage.getItem('vm_applications');
    return saved ? JSON.parse(saved) : initialApplications;
  });

  const [scheduleShifts, setScheduleShifts] = useState<ScheduleShift[]>(() => {
    const saved = localStorage.getItem('vm_schedule');
    return saved ? JSON.parse(saved) : initialScheduleShifts;
  });

  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('vm_tasks');
    return saved ? JSON.parse(saved) : initialTasks;
  });

  const [participationHistory, setParticipationHistory] = useState<ParticipationRecord[]>(() => {
    const saved = localStorage.getItem('vm_history');
    return saved ? JSON.parse(saved) : initialParticipationHistory;
  });

  const [reviews, setReviews] = useState<FeedbackReview[]>(() => {
    const saved = localStorage.getItem('vm_reviews');
    return saved ? JSON.parse(saved) : initialReviews;
  });

  const [certificates, setCertificates] = useState<Certificate[]>(() => {
    const saved = localStorage.getItem('vm_certificates');
    return saved ? JSON.parse(saved) : initialCertificates;
  });

  const [complaints, setComplaints] = useState<ComplaintTicket[]>(() => {
    const saved = localStorage.getItem('vm_complaints');
    return saved ? JSON.parse(saved) : initialComplaints;
  });

  // UI state
  const [reportIssueOpen, setReportIssueOpen] = useState(false);
  const [aiAssistantOpen, setAiAssistantOpen] = useState(false);
  const [selectedOpportunityForModal, setSelectedOpportunityForModal] = useState<Opportunity | null>(null);
  const [selectedCertificate, setSelectedCertificate] = useState<Certificate | null>(null);
  const [toasts, setToasts] = useState<ToastNotification[]>([]);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('vm_theme');
    return saved === 'dark' ? 'dark' : 'light';
  });

  // Authentication state
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() => {
    return null;
  });

  useEffect(() => {
    // Remove credentials and cached sessions from the former browser-only auth flow.
    localStorage.removeItem('vm_registered_users');
    localStorage.removeItem('vm_auth_user');
  }, []);

  // Hydrate live state from backend on mount
  useEffect(() => {
    let active = true;
    async function hydrateFromBackend() {
      const bootRes = await apiRequest<{
        volunteerProfile: VolunteerProfile;
        ngos: NGO[];
        opportunities: Opportunity[];
        applications: Application[];
        scheduleShifts: ScheduleShift[];
        tasks: Task[];
        participationHistory: ParticipationRecord[];
        reviews: FeedbackReview[];
        certificates: Certificate[];
        complaints?: ComplaintTicket[];
      }>('/api/bootstrap');

      if (!active) return;

      if (bootRes.ok && bootRes.data) {
        setBackendConnected(true);
        setVolunteerProfile(bootRes.data.volunteerProfile);
        setNgos(bootRes.data.ngos);
        setOpportunities(bootRes.data.opportunities);
        setApplications(bootRes.data.applications);
        setScheduleShifts(bootRes.data.scheduleShifts);
        setTasks(bootRes.data.tasks);
        setParticipationHistory(bootRes.data.participationHistory);
        setReviews(bootRes.data.reviews);
        setCertificates(bootRes.data.certificates);
        if (Array.isArray(bootRes.data.complaints)) {
          setComplaints(bootRes.data.complaints);
        }

        if (getAuthToken()) {
          const meRes = await apiRequest<{ user: AuthUser }>('/api/auth/me');
          if (!active) return;
          if (meRes.ok && meRes.data?.user) {
            setCurrentUser(meRes.data.user);
            setUserRole(meRes.data.user.role);
            setActiveTabState(
              meRes.data.user.role === 'admin'
                ? 'admin'
                : meRes.data.user.role === 'ngo'
                ? 'ngo-hub'
                : 'opportunities'
            );
          } else if (meRes.status === 401) {
            setAuthToken(null);
            setCurrentUser(null);
          }
        }
      } else {
        setBackendConnected(false);
        try {
          const savedSession = localStorage.getItem(LOCAL_SESSION_KEY);
          if (savedSession) {
            const parsed = JSON.parse(savedSession) as AuthUser;
            if (parsed?.id && parsed?.role) {
              setCurrentUser(parsed);
              setUserRole(parsed.role);
              setActiveTabState(
                parsed.role === 'admin'
                  ? 'admin'
                  : parsed.role === 'ngo'
                  ? 'ngo-hub'
                  : 'opportunities'
              );
            }
          }
        } catch {
          localStorage.removeItem(LOCAL_SESSION_KEY);
        }
      }
    }

    void hydrateFromBackend();
    return () => {
      active = false;
    };
  }, []);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('vm_theme', theme);
  }, [theme]);

  // Synchronize storage
  useEffect(() => {
    localStorage.setItem('vm_role', userRole);
  }, [userRole]);

  useEffect(() => {
    localStorage.setItem('vm_ngos', JSON.stringify(ngos));
  }, [ngos]);

  useEffect(() => {
    localStorage.setItem('vm_volunteer', JSON.stringify(volunteerProfile));
  }, [volunteerProfile]);

  useEffect(() => {
    localStorage.setItem('vm_opportunities', JSON.stringify(opportunities));
  }, [opportunities]);

  useEffect(() => {
    localStorage.setItem('vm_applications', JSON.stringify(applications));
  }, [applications]);

  useEffect(() => {
    localStorage.setItem('vm_schedule', JSON.stringify(scheduleShifts));
  }, [scheduleShifts]);

  useEffect(() => {
    localStorage.setItem('vm_tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('vm_history', JSON.stringify(participationHistory));
  }, [participationHistory]);

  useEffect(() => {
    localStorage.setItem('vm_reviews', JSON.stringify(reviews));
  }, [reviews]);

  useEffect(() => {
    localStorage.setItem('vm_certificates', JSON.stringify(certificates));
  }, [certificates]);

  useEffect(() => {
    localStorage.setItem('vm_complaints', JSON.stringify(complaints));
  }, [complaints]);

  // Toast Helper
  const addToast = (toast: Omit<ToastNotification, 'id'>) => {
    const id = Date.now().toString();
    const newToast = { ...toast, id };
    setToasts(prev => [...prev, newToast]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4500);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const triggerConfettiCelebration = () => {
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#f472b6', '#fbcfe8', '#ec4899', '#fda4af', '#ffffff']
      });
    } catch {
      // fallback
    }
  };

  const updateVolunteerProfile = (updates: Partial<VolunteerProfile>) => {
    setVolunteerProfile(prev => {
      const updated = { ...prev, ...updates };
      return updated;
    });
    void apiRequest('/api/profile', {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
    addToast({
      type: 'success',
      title: 'Profile Updated',
      message: 'AI compatibility scores recalculated across all community opportunities!'
    });
  };

  const addOpportunity = (newOppData: Omit<Opportunity, 'id' | 'createdAt' | 'spotsFilled' | 'status'>) => {
    const newOpp: Opportunity = {
      ...newOppData,
      id: `opp-${Date.now()}`,
      spotsFilled: 0,
      status: 'open',
      createdAt: new Date().toISOString().split('T')[0]
    };
    setOpportunities(prev => [newOpp, ...prev]);
    void apiRequest('/api/opportunities', {
      method: 'POST',
      body: JSON.stringify(newOpp),
    });
    addToast({
      type: 'success',
      title: 'Opportunity Published',
      message: `"${newOpp.title}" is now open for AI volunteer matching!`
    });
    triggerConfettiCelebration();
  };

  const updateOpportunity = (id: string, updates: Partial<Opportunity>) => {
    setOpportunities(prev => prev.map(o => o.id === id ? { ...o, ...updates } : o));
    void apiRequest(`/api/opportunities/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  };

  const applyToOpportunity = (oppId: string, notes: string, shiftId?: string): boolean => {
    const opp = opportunities.find(o => o.id === oppId);
    if (!opp) return false;

    // Check if already applied
    const existing = applications.find(a => a.opportunityId === oppId && a.volunteerId === volunteerProfile.id);
    if (existing) {
      addToast({
        type: 'warning',
        title: 'Already Applied',
        message: 'You have already submitted an application for this opportunity.'
      });
      return false;
    }

    const breakdown = calculateCompatibilityScore(volunteerProfile, opp);
    const newApplication: Application = {
      id: `app-${Date.now()}`,
      opportunityId: opp.id,
      opportunityTitle: opp.title,
      volunteerId: volunteerProfile.id,
      volunteerName: volunteerProfile.name,
      volunteerAvatar: volunteerProfile.avatar,
      volunteerEmail: volunteerProfile.email,
      volunteerExperience: volunteerProfile.experienceLevel,
      appliedAt: new Date().toISOString().split('T')[0],
      status: 'accepted', // Auto-accepted for immediate interactive demo experience
      notes: notes || 'Enthusiastic to contribute and support your community mission!',
      matchScore: breakdown.overallScore,
      matchBreakdown: breakdown,
      assignedShiftId: shiftId || (opp.shifts[0]?.id)
    };

    setApplications(prev => [newApplication, ...prev]);

    // Update spots count
    setOpportunities(prev => prev.map(o => {
      if (o.id === oppId) {
        return { ...o, spotsFilled: Math.min(o.spotsTotal, o.spotsFilled + 1) };
      }
      return o;
    }));

    // If shift chosen, automatically add to volunteer schedule!
    const targetShift = opp.shifts.find(s => s.id === (shiftId || opp.shifts[0]?.id)) || opp.shifts[0];
    let newShift: ScheduleShift | undefined;
    if (targetShift) {
      newShift = {
        id: `sched-${Date.now()}`,
        opportunityId: opp.id,
        opportunityTitle: opp.title,
        ngoName: opp.ngoName,
        ngoLogo: opp.ngoLogo,
        date: targetShift.date,
        dayOfWeek: targetShift.dayOfWeek,
        startTime: targetShift.startTime,
        endTime: targetShift.endTime,
        location: opp.address || opp.location,
        locationType: opp.locationType,
        status: 'upcoming',
        supervisorNotes: targetShift.notes || `Coordinate with ${opp.ngoName} project manager.`
      };
      setScheduleShifts(prev => [newShift as ScheduleShift, ...prev]);
    }

    void apiRequest('/api/applications', {
      method: 'POST',
      body: JSON.stringify({ application: newApplication, newShift }),
    });

    // Add a corresponding task
    const newTask: Task = {
      id: `task-${Date.now()}`,
      opportunityId: opp.id,
      opportunityTitle: opp.title,
      title: `Attend volunteer onboarding & brief for ${opp.title}`,
      description: `Review prerequisites and check in with ${opp.ngoName} coordinator.`,
      assignedToVolunteerId: volunteerProfile.id,
      assignedToVolunteerName: volunteerProfile.name,
      assignedToVolunteerAvatar: volunteerProfile.avatar,
      status: 'todo',
      priority: 'high',
      dueDate: opp.dateRange.start,
      commentsCount: 0
    };
    setTasks(prev => [newTask, ...prev]);
    void apiRequest('/api/tasks', {
      method: 'POST',
      body: JSON.stringify(newTask),
    });

    triggerConfettiCelebration();
    addToast({
      type: 'success',
      title: 'Application Accepted! (AI Match: ' + breakdown.overallScore + '%)',
      message: `You're confirmed for "${opp.title}". Shift added to your schedule!`
    });

    return true;
  };

  const updateApplicationStatus = (appId: string, newStatus: Application['status']) => {
    setApplications(prev => prev.map(a => a.id === appId ? { ...a, status: newStatus } : a));
    void apiRequest(`/api/applications/${appId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: newStatus }),
    });
    addToast({
      type: 'info',
      title: 'Application Updated',
      message: `Application marked as ${newStatus}.`
    });
  };

  const checkInToShift = (shiftId: string) => {
    const shift = scheduleShifts.find(s => s.id === shiftId);
    if (!shift) return;

    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    void apiRequest('/api/schedule/checkin', {
      method: 'POST',
      body: JSON.stringify({ shiftId }),
    });
    
    // Mark checked in or complete
    if (shift.status === 'upcoming') {
      setScheduleShifts(prev => prev.map(s => {
        if (s.id === shiftId) {
          return {
            ...s,
            status: 'checked-in',
            checkInTime: timeStr,
            checkInAt: now.toISOString()
          };
        }
        return s;
      }));
      addToast({
        type: 'success',
        title: 'Checked In Successfully!',
        message: `Welcome to ${shift.opportunityTitle} at ${timeStr}. Service hours are now tracking.`
      });
    } else if (shift.status === 'checked-in') {
      // Complete and log hours based on real elapsed time (clamped 0.5h - 12h)
      const checkInMs = shift.checkInAt ? Date.parse(shift.checkInAt) : NaN;
      let loggedHours = 2.0;
      if (!Number.isNaN(checkInMs)) {
        const elapsedHours = (Date.now() - checkInMs) / (1000 * 60 * 60);
        loggedHours = Math.min(12, Math.max(0.5, Math.round(elapsedHours * 2) / 2));
      }
      setScheduleShifts(prev => prev.map(s => {
        if (s.id === shiftId) {
          return {
            ...s,
            status: 'completed',
            checkOutTime: timeStr,
            loggedHours
          };
        }
        return s;
      }));

      // Log into participation history
      const newHistory: ParticipationRecord = {
        id: `hist-${Date.now()}`,
        opportunityId: shift.opportunityId,
        opportunityTitle: shift.opportunityTitle,
        ngoName: shift.ngoName,
        ngoCategory: 'Community Impact',
        completedDate: shift.date,
        hoursLogged: loggedHours,
        status: 'verified',
        role: 'Active Volunteer',
        impactMetric: `Dedicated ${loggedHours} hours of direct community service`,
        supervisorName: 'NGO Operations Supervisor',
        certificateId: `cert-${Date.now().toString().slice(-4)}`
      };
      setParticipationHistory(prev => [newHistory, ...prev]);

      // Update volunteer total verified hours
      setVolunteerProfile(prev => ({
        ...prev,
        verifiedHours: Number((prev.verifiedHours + loggedHours).toFixed(1)),
        completedProjectsCount: prev.completedProjectsCount + 1
      }));

      triggerConfettiCelebration();
      addToast({
        type: 'success',
        title: 'Shift Completed & Hours Verified! 🎉',
        message: `Logged ${loggedHours} verified hours for ${shift.ngoName}. Added to your Service Passport!`
      });
    }
  };

  const addShiftToCalendar = (opp: Opportunity, shiftId: string) => {
    const targetShift = opp.shifts.find(s => s.id === shiftId) || opp.shifts[0];
    if (!targetShift) return;

    // Check if already in schedule
    const exists = scheduleShifts.some(s => s.opportunityId === opp.id && s.date === targetShift.date);
    if (exists) {
      addToast({
        type: 'warning',
        title: 'Shift Already Scheduled',
        message: 'This shift is already present in your active calendar.'
      });
      return;
    }

    const newShift: ScheduleShift = {
      id: `sched-${Date.now()}`,
      opportunityId: opp.id,
      opportunityTitle: opp.title,
      ngoName: opp.ngoName,
      ngoLogo: opp.ngoLogo,
      date: targetShift.date,
      dayOfWeek: targetShift.dayOfWeek,
      startTime: targetShift.startTime,
      endTime: targetShift.endTime,
      location: opp.address || opp.location,
      locationType: opp.locationType,
      status: 'upcoming',
      supervisorNotes: targetShift.notes
    };
    setScheduleShifts(prev => [newShift, ...prev]);
    void apiRequest('/api/schedule', {
      method: 'POST',
      body: JSON.stringify(newShift),
    });
    addToast({
      type: 'success',
      title: 'Shift Added to Calendar',
      message: `${targetShift.dayOfWeek} (${targetShift.startTime} - ${targetShift.endTime}) added!`
    });
  };

  const updateTaskStatus = (taskId: string, newStatus: TaskStatus) => {
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: newStatus } : t));
    void apiRequest(`/api/tasks/${taskId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: newStatus }),
    });
    if (newStatus === 'done') {
      triggerConfettiCelebration();
      addToast({
        type: 'success',
        title: 'Task Completed! 🚀',
        message: 'Great job completing your volunteer assignment milestone.'
      });
    }
  };

  const addTask = (taskData: Omit<Task, 'id'>) => {
    const newTask: Task = {
      ...taskData,
      id: `task-${Date.now()}`
    };
    setTasks(prev => [newTask, ...prev]);
    void apiRequest('/api/tasks', {
      method: 'POST',
      body: JSON.stringify(newTask),
    });
    addToast({
      type: 'success',
      title: 'Task Created',
      message: `"${newTask.title}" added to project board.`
    });
  };

  const deleteTask = (taskId: string) => {
    setTasks(prev => prev.filter(t => t.id !== taskId));
    void apiRequest(`/api/tasks/${taskId}`, { method: 'DELETE' });
    addToast({
      type: 'info',
      title: 'Task Removed',
      message: 'Task was deleted from the board.'
    });
  };

  const logVolunteerHours = (recordData: Omit<ParticipationRecord, 'id' | 'status'>) => {
    const newRecord: ParticipationRecord = {
      ...recordData,
      id: `hist-${Date.now()}`,
      status: 'pending_verification',
    };
    setParticipationHistory(prev => [newRecord, ...prev]);
    void apiRequest('/api/participation', {
      method: 'POST',
      body: JSON.stringify(newRecord),
    });
    addToast({
      type: 'info',
      title: 'Hours Submitted for Verification',
      message: `${recordData.hoursLogged} hours for ${recordData.opportunityTitle} are pending NGO coordinator sign-off.`
    });
  };

  const verifyVolunteerHours = (recordId: string) => {
    const target = participationHistory.find(r => r.id === recordId);
    if (!target || target.status === 'verified') return;

    setParticipationHistory(prev => prev.map(r => r.id === recordId ? { ...r, status: 'verified' } : r));
    setVolunteerProfile(prev => ({
      ...prev,
      verifiedHours: Number((prev.verifiedHours + Number(target.hoursLogged || 0)).toFixed(1)),
      completedProjectsCount: prev.completedProjectsCount + 1
    }));
    void apiRequest(`/api/participation/${recordId}/verify`, { method: 'PATCH' });
    triggerConfettiCelebration();
    addToast({
      type: 'success',
      title: 'Hours Confirmed by Coordinator',
      message: 'Volunteer service record has been marked officially verified.'
    });
  };

  const addReview = (reviewData: Omit<FeedbackReview, 'id' | 'date'>) => {
    const newRev: FeedbackReview = {
      ...reviewData,
      id: `rev-${Date.now()}`,
      date: new Date().toISOString().split('T')[0]
    };
    setReviews(prev => [newRev, ...prev]);
    void apiRequest('/api/reviews', {
      method: 'POST',
      body: JSON.stringify(newRev),
    });
    triggerConfettiCelebration();
    addToast({
      type: 'success',
      title: 'Review & Feedback Submitted',
      message: 'Thank you for rating your community service experience!'
    });
  };

  const generateCertificate = (recordId: string): Certificate | null => {
    const record = participationHistory.find(r => r.id === recordId);
    if (!record) return null;

    const existing = certificates.find(c => c.id === `cert-${record.id}`);
    if (existing) {
      setSelectedCertificate(existing);
      return existing;
    }

    const cert: Certificate = {
      id: `cert-${record.id}`,
      verificationCode: `VM-VERIFIED-${Math.floor(100000 + Math.random() * 900000)}`,
      volunteerName: volunteerProfile.name,
      volunteerEmail: volunteerProfile.email,
      ngoName: record.ngoName,
      opportunityTitle: record.opportunityTitle,
      category: record.ngoCategory,
      hoursCompleted: record.hoursLogged,
      issueDate: new Date().toISOString().split('T')[0],
      completionDate: record.completedDate,
      signatoryName: record.supervisorName || 'Executive Director of Impact',
      signatoryTitle: 'Official Community Service Certifier'
    };

    setCertificates(prev => [cert, ...prev.filter(c => c.id !== cert.id)]);
    setSelectedCertificate(cert);
    void apiRequest('/api/certificates', {
      method: 'POST',
      body: JSON.stringify(cert),
    });
    return cert;
  };

  const submitComplaint = (ticketData: Omit<ComplaintTicket, 'id' | 'status' | 'createdAt' | 'updatedAt'>) => {
    const today = new Date().toISOString().split('T')[0];
    const newTicket: ComplaintTicket = {
      ...ticketData,
      id: `cmp-${Date.now()}`,
      status: 'open',
      createdAt: today,
      updatedAt: today,
    };
    setComplaints(prev => [newTicket, ...prev]);
    void apiRequest('/api/complaints', {
      method: 'POST',
      body: JSON.stringify(newTicket),
    });
    addToast({
      type: 'success',
      title: 'Issue Reported to Admin',
      message: `Ticket "${newTicket.subject}" has been logged for review.`,
    });
  };

  const updateComplaintStatus = (ticketId: string, status: ComplaintStatus, adminNote?: string) => {
    const today = new Date().toISOString().split('T')[0];
    setComplaints(prev =>
      prev.map(c =>
        c.id === ticketId
          ? {
              ...c,
              status,
              ...(typeof adminNote === 'string' ? { adminNote } : {}),
              updatedAt: today,
            }
          : c
      )
    );
    void apiRequest(`/api/complaints/${ticketId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status, adminNote }),
    });
    addToast({
      type: 'success',
      title: 'Ticket Updated',
      message: `Complaint marked as ${status}.`,
    });
  };

  const toggleNGOVerification = (ngoId: string, verified?: boolean) => {
    let nextState = true;
    setNgos(prev =>
      prev.map(n => {
        if (n.id !== ngoId) return n;
        nextState = typeof verified === 'boolean' ? verified : !n.verified;
        return {
          ...n,
          verified: nextState,
          taxExemption: nextState && n.registration12A ? '12A Verified' : n.taxExemption,
        };
      })
    );
    setOpportunities(prev =>
      prev.map(o => (o.ngoId === ngoId ? { ...o, ngoVerified: nextState } : o))
    );
    void apiRequest(`/api/ngos/${ngoId}/verify`, {
      method: 'PATCH',
      body: JSON.stringify({ verified: nextState }),
    });
    if (nextState) triggerConfettiCelebration();
    addToast({
      type: nextState ? 'success' : 'info',
      title: nextState ? 'NGO Verified!' : 'Verification Revoked',
      message: nextState
        ? 'Organization badge updated to Verified across all listings.'
        : 'Organization returned to Pending Verification.',
    });
  };

  const applySignedInSession = (user: AuthUser) => {
    setCurrentUser(user);
    setUserRole(user.role);
    if (user.role === 'admin') {
      setActiveTab('admin');
    } else if (user.role === 'ngo') {
      setActiveTab('ngo-hub');
    } else {
      setActiveTab('opportunities');
      setVolunteerProfile(prev => ({
        ...prev,
        name: user.name,
        email: user.email,
        avatar: user.avatar || prev.avatar,
      }));
    }
  };

  const login = async (email: string, password: string): Promise<{ ok: boolean; error?: string }> => {
    const normalizedEmail = email.trim().toLowerCase();
    const res = await apiRequest<{ token: string; user: AuthUser }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: normalizedEmail, password }),
    });

    if (res.ok && res.data) {
      setBackendConnected(true);
      localStorage.removeItem(LOCAL_SESSION_KEY);
      setAuthToken(res.data.token);
      applySignedInSession(res.data.user);
      addToast({
        type: 'success',
        title: `Welcome back, ${res.data.user.name}!`,
        message: `Signed in via backend as ${res.data.user.role === 'ngo' ? 'NGO Coordinator' : 'Volunteer'}.`
      });
      return { ok: true };
    }

    // Automatic browser-only fallback when hosted on static GitHub Pages without a backend
    if (isBackendMissing(res)) {
      setBackendConnected(false);
      let matchedUser: AuthUser | null = null;
      if (normalizedEmail === initialVolunteerProfile.email.toLowerCase() && password === 'volunteer123') {
        matchedUser = getDemoUser('volunteer');
      } else if (normalizedEmail === 'coordinator@pehchaanstreetschool.org' && password === 'ngo123') {
        matchedUser = getDemoUser('ngo');
      } else if (normalizedEmail === 'admin@volunteermatch.ai' && password === 'admin123') {
        matchedUser = getDemoUser('admin');
      } else {
        const accounts = readLocalAccounts();
        const found = accounts.find(a => a.user.email.toLowerCase() === normalizedEmail);
        if (found) {
          const hash = await sha256Hex(password);
          if (hash === found.passwordHash) {
            matchedUser = { ...found.user, lastLoginAt: new Date().toISOString() };
          }
        }
      }

      if (matchedUser) {
        localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(matchedUser));
        applySignedInSession(matchedUser);
        addToast({
          type: 'success',
          title: `Welcome back, ${matchedUser.name}!`,
          message: 'Signed in locally (GitHub Pages mode). Your changes save in this browser.'
        });
        return { ok: true };
      }

      return {
        ok: false,
        error: 'Invalid email or password. Use the 1-click demo buttons or create a new account.'
      };
    }

    return { ok: false, error: res.error || 'Could not sign in. Check your credentials.' };
  };

  const register = async (payload: {
    name: string;
    email: string;
    password: string;
    role: 'volunteer' | 'ngo';
    phone?: string;
    interests?: string[];
    resumeFileName?: string;
    resumeFileSize?: number;
    resumeDataUrl?: string;
    ngoFocusArea?: string;
    darpanId?: string;
    fcraRegistrationNo?: string;
    registration12A?: string;
  }): Promise<{ ok: boolean; error?: string }> => {
    const normalizedEmail = payload.email.trim().toLowerCase();
    const res = await apiRequest<{ token: string; user: AuthUser; ngo?: NGO }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ ...payload, email: normalizedEmail }),
    });

    if (res.ok && res.data) {
      setBackendConnected(true);
      localStorage.removeItem(LOCAL_SESSION_KEY);
      setAuthToken(res.data.token);
      if (res.data.ngo) {
        const createdNgo = res.data.ngo;
        setNgos(prev => [createdNgo, ...prev.filter(n => n.id !== createdNgo.id)]);
        setSelectedNGOId(createdNgo.id);
      } else if (payload.role === 'volunteer') {
        setVolunteerProfile(prev => ({
          ...prev,
          name: res.data!.user.name,
          email: res.data!.user.email,
          ...(payload.phone ? { phone: payload.phone.trim() } : {}),
          ...(payload.interests && payload.interests.length > 0 ? { interests: payload.interests } : {}),
          ...(payload.resumeFileName
            ? {
                resumeFileName: payload.resumeFileName,
                resumeFileSize: payload.resumeFileSize,
                resumeUploadedAt: new Date().toISOString().split('T')[0],
                ...(payload.resumeDataUrl ? { resumeDataUrl: payload.resumeDataUrl } : {}),
              }
            : {}),
        }));
      }
      applySignedInSession(res.data.user);
      triggerConfettiCelebration();
      addToast({
        type: 'success',
        title: 'Account Created & Signed In!',
        message: `Welcome to VolunteerMatch AI, ${res.data.user.name}.`
      });
      return { ok: true };
    }

    // Automatic browser-only fallback when hosted on static GitHub Pages without a backend
    if (isBackendMissing(res)) {
      setBackendConnected(false);
      const name = payload.name.trim();
      if (!name) return { ok: false, error: 'Please enter your full name.' };
      if (!normalizedEmail.includes('@')) return { ok: false, error: 'Please enter a valid email address.' };
      if (payload.password.length < 6) return { ok: false, error: 'Password must be at least 6 characters.' };
      if (payload.role === 'ngo' && !payload.ngoFocusArea?.trim()) {
        return { ok: false, error: 'Please select your NGO working field / area.' };
      }
      const cleanDarpanId = payload.darpanId?.trim().toUpperCase();
      const cleanFcra = payload.fcraRegistrationNo?.trim().toUpperCase();
      const clean12A = payload.registration12A?.trim().toUpperCase();
      if (payload.role === 'ngo') {
        if (!cleanDarpanId || !/^[A-Z]{2}\/\d{4}\/\d{5,9}$/.test(cleanDarpanId)) {
          return { ok: false, error: 'Please enter a valid NGO Darpan ID (format: DL/2020/0254819).' };
        }
        if (cleanFcra && !/^\d{9}$/.test(cleanFcra)) {
          return { ok: false, error: 'FCRA Registration No. must be 9 digits (leave blank if not applicable).' };
        }
        if (!clean12A || clean12A.length < 8) {
          return { ok: false, error: 'Please enter a valid 12A Registration Number (at least 8 characters).' };
        }
      }

      const accounts = readLocalAccounts();
      if (
        normalizedEmail === initialVolunteerProfile.email.toLowerCase() ||
        normalizedEmail === 'coordinator@pehchaanstreetschool.org' ||
        accounts.some(a => a.user.email.toLowerCase() === normalizedEmail)
      ) {
        return { ok: false, error: 'An account with this email already exists in this browser. Please sign in.' };
      }

      const newUser: AuthUser = {
        id: `local-${Date.now()}`,
        name,
        email: normalizedEmail,
        role: payload.role,
        avatar: payload.role === 'ngo' ? initialNGOs[0]?.logo : initialVolunteerProfile.avatar,
        phone: payload.role === 'volunteer' ? payload.phone?.trim() || undefined : undefined,
        interests: payload.role === 'volunteer' && payload.interests?.length ? payload.interests : undefined,
        resumeFileName: payload.role === 'volunteer' ? payload.resumeFileName : undefined,
        ngoFocusArea: payload.role === 'ngo' ? payload.ngoFocusArea?.trim() : undefined,
        darpanId: payload.role === 'ngo' ? cleanDarpanId : undefined,
        fcraRegistrationNo: payload.role === 'ngo' ? cleanFcra || undefined : undefined,
        registration12A: payload.role === 'ngo' ? clean12A : undefined,
        lastLoginAt: new Date().toISOString(),
      };
      const passwordHash = await sha256Hex(payload.password);
      saveLocalAccounts([{ user: newUser, passwordHash }, ...accounts]);
      localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(newUser));

      if (payload.role === 'volunteer') {
        setVolunteerProfile(prev => ({
          ...prev,
          name,
          email: normalizedEmail,
          ...(payload.phone?.trim() ? { phone: payload.phone.trim() } : {}),
          ...(payload.interests && payload.interests.length > 0 ? { interests: payload.interests } : {}),
          ...(payload.resumeFileName
            ? {
                resumeFileName: payload.resumeFileName,
                resumeFileSize: payload.resumeFileSize,
                resumeUploadedAt: new Date().toISOString().split('T')[0],
                ...(payload.resumeDataUrl ? { resumeDataUrl: payload.resumeDataUrl } : {}),
              }
            : {}),
        }));
      } else if (payload.role === 'ngo') {
        const focus = payload.ngoFocusArea!.trim();
        const newNgo: NGO = {
          id: `ngo-${Date.now()}`,
          name,
          logo: initialNGOs[0]?.logo || '',
          mission: `${name} works in ${focus} to create measurable community impact.`,
          category: focus,
          location: 'New Delhi, Delhi NCR',
          verified: false,
          darpanId: cleanDarpanId,
          fcraRegistrationNo: cleanFcra || undefined,
          registration12A: clean12A,
          taxExemption: clean12A ? '12A Submitted (Pending Verification)' : 'Pending Verification',
          contactEmail: normalizedEmail,
          phone: payload.phone?.trim() || '+91 98000 00000',
          website: 'https://volunteermatch.ai',
          rating: 5.0,
          reviewsCount: 0,
          activeOpportunitiesCount: 0,
          foundedYear: new Date().getFullYear(),
        };
        setNgos(prev => [newNgo, ...prev]);
        setSelectedNGOId(newNgo.id);
      }

      applySignedInSession(newUser);
      triggerConfettiCelebration();
      addToast({
        type: 'success',
        title: 'Account Created & Signed In!',
        message: `Welcome to VolunteerMatch AI, ${newUser.name}. Saved in this browser.`
      });
      return { ok: true };
    }

    return { ok: false, error: res.error || 'Could not create account.' };
  };

  const loginWithDemo = async (role: UserRole) => {
    const res = await apiRequest<{ token: string; user: AuthUser }>('/api/auth/demo', {
      method: 'POST',
      body: JSON.stringify({ role }),
    });

    if (res.ok && res.data) {
      setBackendConnected(true);
      localStorage.removeItem(LOCAL_SESSION_KEY);
      setAuthToken(res.data.token);
      applySignedInSession(res.data.user);
      addToast({
        type: 'success',
        title: `Signed in as ${res.data.user.name}`,
        message: `Live ${role === 'admin' ? 'Admin Portal' : role === 'ngo' ? 'NGO Coordinator' : 'Volunteer'} session active.`
      });
      return;
    }

    // Automatic browser-only fallback when hosted on static GitHub Pages without a backend
    setBackendConnected(false);
    const demoUser = getDemoUser(role);
    localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(demoUser));
    applySignedInSession(demoUser);
    addToast({
      type: 'success',
      title: `Signed in as ${demoUser.name}`,
      message: `${role === 'admin' ? 'Admin Portal' : role === 'ngo' ? 'NGO Coordinator' : 'Volunteer'} demo active — all changes save in this browser.`
    });
  };

  const logout = async () => {
    if (backendConnected) {
      await apiRequest('/api/auth/logout', { method: 'POST' });
    }
    setAuthToken(null);
    localStorage.removeItem(LOCAL_SESSION_KEY);
    setCurrentUser(null);
    setAiAssistantOpen(false);
    addToast({
      type: 'info',
      title: 'Signed Out',
      message: 'You have been securely logged out.'
    });
  };

  const resetToDemoData = () => {
    localStorage.clear();
    localStorage.setItem('vm_theme', theme);
    localStorage.setItem(SEED_VERSION_KEY, CURRENT_SEED_VERSION);
    void apiRequest('/api/reset', { method: 'POST' });
    setVolunteerProfile(initialVolunteerProfile);
    setOpportunities(initialOpportunities);
    setApplications(initialApplications);
    setScheduleShifts(initialScheduleShifts);
    setTasks(initialTasks);
    setParticipationHistory(initialParticipationHistory);
    setReviews(initialReviews);
    setCertificates(initialCertificates);
    setComplaints(initialComplaints);
    setNgos(initialNGOs);
    setUserRole('volunteer');
    addToast({
      type: 'info',
      title: 'Demo Data Reset',
      message: 'Restored fresh mock database and AI scoring scenarios.'
    });
  };

  return (
    <AppContext.Provider
      value={{
        userRole,
        setUserRole,
        activeTab,
        setActiveTab,
        selectedNGOId,
        setSelectedNGOId,
        volunteerProfile,
        updateVolunteerProfile,
        ngos,
        opportunities,
        addOpportunity,
        updateOpportunity,
        applications,
        applyToOpportunity,
        updateApplicationStatus,
        scheduleShifts,
        checkInToShift,
        addShiftToCalendar,
        tasks,
        updateTaskStatus,
        addTask,
        deleteTask,
        participationHistory,
        logVolunteerHours,
        verifyVolunteerHours,
        reviews,
        addReview,
        certificates,
        generateCertificate,
        selectedCertificate,
        setSelectedCertificate,
        complaints,
        submitComplaint,
        updateComplaintStatus,
        toggleNGOVerification,
        reportIssueOpen,
        setReportIssueOpen,
        aiAssistantOpen,
        setAiAssistantOpen,
        selectedOpportunityForModal,
        setSelectedOpportunityForModal,
        toasts,
        addToast,
        removeToast,
        triggerConfettiCelebration,
        resetToDemoData,
        theme,
        setTheme,
        toggleTheme,
        currentUser,
        backendConnected,
        login,
        register,
        loginWithDemo,
        logout,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
