import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { OpportunitiesView } from './components/OpportunitiesView';
import { ScheduleView } from './components/ScheduleView';
import { TaskBoardView } from './components/TaskBoardView';
import { PassportView } from './components/PassportView';
import { NGOHubView } from './components/NGOHubView';
import { ReviewsView } from './components/ReviewsView';
import { AdminPortalView } from './components/AdminPortalView';
import { ReportIssueModal } from './components/ReportIssueModal';
import { OpportunityDetailModal } from './components/OpportunityDetailModal';
import { ProfileModal } from './components/ProfileModal';
import { AIAssistantDrawer } from './components/AIAssistantDrawer';
import { ToastContainer } from './components/ToastContainer';
import { LoginPage } from './components/LoginPage';
import { CertificateVerifyPage } from './components/CertificateVerifyPage';
import { Opportunity } from './types';
import { 
  Heart, 
  ShieldCheck 
} from 'lucide-react';

const MainApp: React.FC = () => {
  const { activeTab, setActiveTab, currentUser, userRole } = useApp();
  
  const [selectedOpportunity, setSelectedOpportunity] = useState<Opportunity | null>(null);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [verifyCode, setVerifyCode] = useState<string | null>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('verify');
  });

  if (verifyCode) {
    return (
      <CertificateVerifyPage
        code={verifyCode}
        onBack={() => {
          const url = new URL(window.location.href);
          url.searchParams.delete('verify');
          window.history.replaceState({}, '', url.toString());
          setVerifyCode(null);
        }}
      />
    );
  }

  if (!currentUser) {
    return (
      <>
        <LoginPage />
        <ToastContainer />
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#fff0f5] dark:bg-slate-950 text-slate-800 dark:text-slate-100 transition-colors duration-200">
      {/* Sticky Navigation */}
      <Navbar onOpenProfile={() => setIsProfileModalOpen(true)} />

      {/* Main Content Area — strictly isolated by logged-in role */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        {userRole === 'admin' && <AdminPortalView />}

        {userRole === 'ngo' && (
          <>
            {activeTab === 'reviews' ? <ReviewsView /> : <NGOHubView />}
          </>
        )}

        {userRole === 'volunteer' && (
          <>
            {activeTab === 'schedule' && <ScheduleView />}
            {activeTab === 'tasks' && <TaskBoardView />}
            {activeTab === 'passport' && <PassportView />}
            {activeTab === 'reviews' && <ReviewsView />}
            {activeTab !== 'schedule' &&
              activeTab !== 'tasks' &&
              activeTab !== 'passport' &&
              activeTab !== 'reviews' && (
                <OpportunitiesView
                  onSelectOpportunity={opp => setSelectedOpportunity(opp)}
                  onOpenProfile={() => setIsProfileModalOpen(true)}
                  onOpenQuickApply={opp => setSelectedOpportunity(opp)}
                />
              )}
          </>
        )}
      </main>

      {/* Modals & Slide-ins */}
      <ReportIssueModal />
      {selectedOpportunity && (
        <OpportunityDetailModal
          opportunity={selectedOpportunity}
          onClose={() => setSelectedOpportunity(null)}
        />
      )}

      {isProfileModalOpen && (
        <ProfileModal onClose={() => setIsProfileModalOpen(false)} />
      )}

      {userRole === 'volunteer' && (
        <AIAssistantDrawer
          onSelectOpportunity={opp => setSelectedOpportunity(opp)}
        />
      )}

      {/* Toast Alert System */}
      <ToastContainer />

      {/* Modern Footer */}
      <footer className="mt-auto bg-[#ffe4ee] dark:bg-slate-900 text-slate-600 dark:text-slate-400 text-xs border-t border-pink-200 dark:border-slate-800 transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div className="space-y-3 md:col-span-1">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-md">
                  <Heart className="w-4 h-4 fill-white" />
                </div>
                <span className="text-base font-extrabold text-slate-900 dark:text-white tracking-tight">
                  VolunteerMatch <span className="text-emerald-600 dark:text-emerald-400">AI</span>
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                Empowering volunteers and community non-profits through precision AI skill matching, schedule coordination, and verifiable digital service passports.
              </p>
            </div>

            <div>
              <h4 className="text-slate-900 dark:text-white font-bold text-xs uppercase tracking-wider mb-3">
                {userRole === 'admin' ? 'Admin Controls' : userRole === 'ngo' ? 'NGO Workspace' : 'Platform Navigation'}
              </h4>
              <ul className="space-y-2 text-[11px]">
                {userRole === 'admin' && (
                  <li>
                    <button onClick={() => setActiveTab('admin')} className="hover:text-slate-900 dark:hover:text-white transition-colors">
                      🛡️ Admin Command Center
                    </button>
                  </li>
                )}
                {userRole === 'ngo' && (
                  <>
                    <li>
                      <button onClick={() => setActiveTab('ngo-hub')} className="hover:text-slate-900 dark:hover:text-white transition-colors">
                        🏢 NGO Coordinator Hub
                      </button>
                    </li>
                    <li>
                      <button onClick={() => setActiveTab('reviews')} className="hover:text-slate-900 dark:hover:text-white transition-colors">
                        ⭐ Feedback &amp; Endorsements
                      </button>
                    </li>
                  </>
                )}
                {userRole === 'volunteer' && (
                  <>
                    <li>
                      <button onClick={() => setActiveTab('opportunities')} className="hover:text-slate-900 dark:hover:text-white transition-colors">
                        🔍 Discover Opportunities
                      </button>
                    </li>
                    <li>
                      <button onClick={() => setActiveTab('schedule')} className="hover:text-slate-900 dark:hover:text-white transition-colors">
                        📅 Volunteer Shift Calendar &amp; iCal
                      </button>
                    </li>
                    <li>
                      <button onClick={() => setActiveTab('tasks')} className="hover:text-slate-900 dark:hover:text-white transition-colors">
                        📋 Project Kanban Task Board
                      </button>
                    </li>
                    <li>
                      <button onClick={() => setActiveTab('passport')} className="hover:text-slate-900 dark:hover:text-white transition-colors">
                        🎖️ Service Passport &amp; Certificates
                      </button>
                    </li>
                    <li>
                      <button onClick={() => setActiveTab('reviews')} className="hover:text-slate-900 dark:hover:text-white transition-colors">
                        ⭐ Reviews &amp; Feedback
                      </button>
                    </li>
                  </>
                )}
              </ul>
            </div>

            <div>
              <h4 className="text-slate-900 dark:text-white font-bold text-xs uppercase tracking-wider mb-3">Account</h4>
              <ul className="space-y-2 text-[11px]">
                <li>
                  <button onClick={() => setIsProfileModalOpen(true)} className="hover:text-slate-900 dark:hover:text-white transition-colors">
                    ⚙️ {userRole === 'admin' ? 'Admin Account' : userRole === 'ngo' ? 'Organization Profile' : 'AI Compatibility Preferences'}
                  </button>
                </li>
              </ul>
            </div>

            <div className="space-y-2">
              <h4 className="text-slate-900 dark:text-white font-bold text-xs uppercase tracking-wider mb-3">AI Matching Criteria</h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                Multi-factor compatibility calculation: 35% Skills Synergy, 25% Cause Alignment, 20% Availability Schedule, 10% Experience Level, and 10% Location Flexibility.
              </p>
              <div className="inline-flex items-center gap-1.5 text-[10px] text-emerald-700 dark:text-emerald-400 font-bold bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-1 rounded-md border border-emerald-200 dark:border-emerald-800">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Verified Non-Profit Data</span>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-200 dark:border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-500">
            <div>
              © 2026 VolunteerMatch AI. Built for social good and volunteer empowerment.
            </div>
            <div className="flex items-center gap-4">
              <span>Privacy Guaranteed</span>
              <span>•</span>
              <span>Open Volunteer Standards</span>
              <span>•</span>
              <span>Verifiable Service Hours</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <MainApp />
    </AppProvider>
  );
}

export default App;
