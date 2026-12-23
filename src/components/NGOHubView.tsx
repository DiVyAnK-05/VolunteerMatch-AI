import React, { useState } from 'react';
import {
  Sparkles,
  Plus,
  ShieldCheck,
  ShieldAlert,
  Clock,
  Star,
  Wand2,
  Users,
  CheckCircle2,
  Download,
  Flag,
  Search,
  CheckSquare,
  Briefcase,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AICompatibilityBadge } from './AICompatibilityBadge';
import { LocationType, UrgencyLevel, ExperienceLevel, Application, TaskStatus } from '../types';
import { ALL_CAUSES_LIST, ALL_SKILLS_LIST } from '../data/seedData';

type NgoSubTab = 'applicants' | 'opportunities' | 'hours' | 'tasks';

function csvEscape(value: unknown): string {
  const str = String(value ?? '');
  if (/[",\n]/.test(str)) {
    return `"${str.replaceAll('"', '""')}"`;
  }
  return str;
}

export const NGOHubView: React.FC = () => {
  const {
    ngos,
    selectedNGOId,
    setSelectedNGOId,
    opportunities,
    applications,
    participationHistory,
    tasks,
    updateApplicationStatus,
    updateOpportunity,
    addOpportunity,
    verifyVolunteerHours,
    addTask,
    updateTaskStatus,
    deleteTask,
    setReportIssueOpen,
    addToast,
  } = useApp();

  const currentNGO = ngos.find(n => n.id === selectedNGOId) || ngos[0];
  const ngoOpportunities = opportunities.filter(o => o.ngoId === currentNGO.id);
  const ngoApplications = applications.filter(a => ngoOpportunities.some(o => o.id === a.opportunityId));
  const ngoHoursRecords = participationHistory.filter(
    r => r.ngoName === currentNGO.name || ngoOpportunities.some(o => o.id === r.opportunityId)
  );
  const pendingHours = ngoHoursRecords.filter(r => r.status !== 'verified');
  const totalVerifiedHours = ngoHoursRecords
    .filter(r => r.status === 'verified')
    .reduce((sum, r) => sum + Number(r.hoursLogged || 0), 0);
  const ngoTasks = tasks.filter(t => ngoOpportunities.some(o => o.id === t.opportunityId));

  // Sub-tabs & filters
  const [subTab, setSubTab] = useState<NgoSubTab>('applicants');
  const [appFilter, setAppFilter] = useState<'all' | Application['status']>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Quick Task Form State
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskOppId, setNewTaskOppId] = useState(ngoOpportunities[0]?.id || '');

  // Create Opportunity Modal State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [isGeneratingWithAI, setIsGeneratingWithAI] = useState(false);

  const [formTitle, setFormTitle] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formCategory, setFormCategory] = useState(currentNGO.category);
  const [formLocation, setFormLocation] = useState(currentNGO.location);
  const [formLocationType, setFormLocationType] = useState<LocationType>('in-person');
  const [formReqSkills, setFormReqSkills] = useState<string[]>(['Event Coordination']);
  const formPrefSkills = ['First Aid / CPR'];
  const [formExperience, setFormExperience] = useState<ExperienceLevel | 'Any'>('Beginner');
  const [formCommitment, setFormCommitment] = useState('3.5 hrs (Saturday)');
  const [formUrgency, setFormUrgency] = useState<UrgencyLevel>('High');
  const [formImpact, setFormImpact] = useState('Directly supports 50 community members');
  const [formShiftDate, setFormShiftDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [formShiftStart, setFormShiftStart] = useState('09:30 AM');
  const [formShiftEnd, setFormShiftEnd] = useState('01:00 PM');
  const [formCapacity, setFormCapacity] = useState(12);

  const filteredApplications = ngoApplications
    .filter(a => (appFilter === 'all' ? true : a.status === appFilter))
    .filter(a => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        a.volunteerName.toLowerCase().includes(q) ||
        a.volunteerEmail.toLowerCase().includes(q) ||
        a.opportunityTitle.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => b.matchScore - a.matchScore);

  const handleExportApplicantsCSV = () => {
    const lines = ['VOLUNTEER,EMAIL,EXPERIENCE,OPPORTUNITY,AI_MATCH_SCORE,STATUS,APPLIED_AT'];
    for (const app of ngoApplications) {
      lines.push(
        [
          app.volunteerName,
          app.volunteerEmail,
          app.volunteerExperience,
          app.opportunityTitle,
          `${app.matchScore}%`,
          app.status,
          app.appliedAt,
        ]
          .map(csvEscape)
          .join(',')
      );
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${currentNGO.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-applicants.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    addToast({
      type: 'success',
      title: 'Applicants Exported',
      message: `Downloaded CSV for ${currentNGO.name}.`,
    });
  };

  const handleAIGenerateOpportunity = () => {
    if (!aiPrompt.trim()) return;
    setIsGeneratingWithAI(true);

    setTimeout(() => {
      const lower = aiPrompt.toLowerCase();
      let title = `Community Action: ${aiPrompt.slice(0, 40)}`;
      let cat = currentNGO.category;
      let skills = ['Event Coordination'];
      let locType: LocationType = 'in-person';
      let urgency: UrgencyLevel = 'High';

      if (lower.includes('code') || lower.includes('program') || lower.includes('web') || lower.includes('app')) {
        title = 'Interactive STEM Coding & Web Development Workshop';
        cat = 'Tech for Social Good';
        skills = ['Web Development', 'Python', 'Teaching & Tutoring'];
        locType = 'hybrid';
      } else if (lower.includes('food') || lower.includes('meal') || lower.includes('pantry') || lower.includes('hunger')) {
        title = 'Emergency Food Box Assembly & Neighborhood Distribution';
        cat = 'Hunger Relief & Food Rescue';
        skills = ['Food Distribution', 'Event Coordination'];
        urgency = 'Immediate Emergency';
      } else if (lower.includes('tree') || lower.includes('clean') || lower.includes('garden')) {
        title = 'Community Park Reforestation & Native Habitat Restoration';
        cat = 'Environment & Clean Air';
        skills = ['Event Coordination', 'Carpentry & Construction'];
      } else if (lower.includes('medical') || lower.includes('health') || lower.includes('camp')) {
        title = 'Community Health Checkup & First Aid Awareness Camp';
        cat = 'Community Healthcare';
        skills = ['First Aid / CPR', 'Event Coordination'];
        urgency = 'High';
      }

      setFormTitle(title);
      setFormCategory(cat);
      setFormReqSkills(skills);
      setFormLocationType(locType);
      setFormUrgency(urgency);
      setFormDesc(
        `Collaborative volunteer initiative driven by ${currentNGO.name}: ${aiPrompt}. Volunteers receive orientation, materials, and supervisor mentorship.`
      );
      setFormImpact(`Delivers measurable community impact for 60+ individuals under ${currentNGO.name} outreach programs.`);

      setIsGeneratingWithAI(false);
      addToast({
        type: 'success',
        title: 'AI Auto-Filled Opportunity Form',
        message: 'Generated optimal title, required skills, and impact perk from your brief!',
      });
    }, 450);
  };

  const handlePublishOpportunity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) return;

    addOpportunity({
      ngoId: currentNGO.id,
      ngoName: currentNGO.name,
      ngoLogo: currentNGO.logo,
      ngoVerified: currentNGO.verified,
      title: formTitle,
      description: formDesc,
      category: formCategory,
      causes: [formCategory],
      location: formLocation,
      locationType: formLocationType,
      address: `${formLocation} (Coordinator Center)`,
      requiredSkills: formReqSkills,
      preferredSkills: formPrefSkills,
      requiredExperience: formExperience,
      timeCommitment: formCommitment,
      dateRange: { start: formShiftDate, end: formShiftDate },
      shifts: [
        {
          id: `shift-${Date.now()}`,
          date: formShiftDate,
          dayOfWeek: 'Saturday',
          startTime: formShiftStart,
          endTime: formShiftEnd,
          capacity: Number(formCapacity),
          enrolled: 0,
        },
      ],
      spotsTotal: Number(formCapacity),
      urgency: formUrgency,
      impactPerk: formImpact,
      prerequisites: ['Orientation brief completed', 'Coordinate with NGO supervisor'],
    });

    setIsCreateModalOpen(false);
    setFormTitle('');
    setFormDesc('');
    setAiPrompt('');
    setSubTab('opportunities');
  };

  const handleCreateQuickTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    const targetOpp = ngoOpportunities.find(o => o.id === newTaskOppId) || ngoOpportunities[0];
    if (!targetOpp) return;
    addTask({
      opportunityId: targetOpp.id,
      opportunityTitle: targetOpp.title,
      title: newTaskTitle.trim(),
      description: `Assigned by ${currentNGO.name} Coordinator.`,
      status: 'todo',
      priority: 'medium',
      dueDate: new Date().toISOString().split('T')[0],
      commentsCount: 0,
    });
    setNewTaskTitle('');
  };

  const subTabs: { id: NgoSubTab; label: string; icon: React.FC<{ className?: string }>; badge?: number }[] = [
    { id: 'applicants', label: 'Applicants & Ranking', icon: Users, badge: ngoApplications.filter(a => a.status === 'pending').length || undefined },
    { id: 'opportunities', label: 'Opportunities', icon: Briefcase },
    { id: 'hours', label: 'Hours Verification', icon: CheckCircle2, badge: pendingHours.length || undefined },
    { id: 'tasks', label: 'Team Tasks', icon: CheckSquare },
  ];

  return (
    <div className="space-y-6 pb-16">
      {/* NGO Header */}
      <div className="bg-gradient-to-r from-[#fff5f8] via-[#ffe4ee] to-[#ffd6e7] dark:from-slate-900 dark:via-emerald-950/50 dark:to-slate-900 rounded-3xl p-6 sm:p-8 border border-pink-200 dark:border-slate-800 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex items-center gap-4 min-w-0">
          <img
            src={currentNGO.logo}
            alt={currentNGO.name}
            className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-white dark:border-slate-700 shadow-sm shrink-0"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-white/85 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                NGO Coordinator Portal
              </span>
              {currentNGO.verified ? (
                <span className="text-xs text-emerald-700 dark:text-emerald-400 font-bold flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Verified NGO
                </span>
              ) : (
                <span className="text-[11px] bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                  <ShieldAlert className="w-3 h-3" />
                  Pending Verification
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight truncate">
              {currentNGO.name}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-xl mt-0.5">
              {currentNGO.mission}
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-2.5 shrink-0">
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              Active Organization
            </label>
            <select
              value={selectedNGOId}
              onChange={e => setSelectedNGOId(e.target.value)}
              className="w-full sm:w-auto bg-white dark:bg-slate-800 font-bold text-xs p-2.5 rounded-xl border border-emerald-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500 cursor-pointer"
            >
              {ngos.map(ngo => (
                <option key={ngo.id} value={ngo.id}>
                  {ngo.name} ({ngo.category})
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => setReportIssueOpen(true)}
            className="px-3.5 py-2.5 bg-white dark:bg-slate-800 border border-emerald-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:text-rose-600 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs cursor-pointer whitespace-nowrap"
          >
            <Flag className="w-3.5 h-3.5" />
            Report Issue
          </button>

          <button
            type="button"
            onClick={() => setIsCreateModalOpen(true)}
            className="px-4 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:brightness-105 text-white rounded-xl text-xs font-black shadow-md transition-all active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Sparkles className="w-4 h-4" />
            <span>Post with AI</span>
          </button>
        </div>
      </div>

      {/* Pending Verification Banner */}
      {!currentNGO.verified && (
        <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-amber-900 dark:text-amber-200">
                Verification Under Admin Review
              </span>
              <p className="text-amber-700 dark:text-amber-300/90 text-[11px]">
                Submitted Darpan ID: <span className="font-mono font-semibold">{currentNGO.darpanId || 'Pending'}</span> • 12A: <span className="font-mono font-semibold">{currentNGO.registration12A || 'Pending'}</span>. Once approved by Platform Admin, your listings display the Verified NGO badge.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-pink-200/80 dark:border-slate-800 shadow-xs">
          <div className="text-[11px] font-bold text-slate-400 uppercase">Active Opportunities</div>
          <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">
            {ngoOpportunities.filter(o => o.status === 'open').length}
          </div>
          <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold mt-1">
            {ngoOpportunities.length} total listings
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-pink-200/80 dark:border-slate-800 shadow-xs">
          <div className="text-[11px] font-bold text-slate-400 uppercase">Candidate Applications</div>
          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">{ngoApplications.length}</div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium mt-1">
            {ngoApplications.filter(a => a.status === 'accepted').length} confirmed volunteers
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-pink-200/80 dark:border-slate-800 shadow-xs">
          <div className="text-[11px] font-bold text-slate-400 uppercase">Volunteer Rating</div>
          <div className="text-2xl font-black text-amber-500 flex items-center gap-1 mt-1">
            <span>{currentNGO.rating}</span>
            <Star className="w-4 h-4 fill-amber-400" />
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium mt-1">
            From {currentNGO.reviewsCount} reviews
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-pink-200/80 dark:border-slate-800 shadow-xs">
          <div className="text-[11px] font-bold text-slate-400 uppercase">Verified Hours</div>
          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
            {totalVerifiedHours.toFixed(1)} hrs
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold mt-1">
            {pendingHours.length} pending approval
          </div>
        </div>
      </div>

      {/* Sub-tab Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-3 rounded-2xl border border-pink-200/80 dark:border-slate-800 shadow-xs">
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
          {subTabs.map(t => {
            const Icon = t.icon;
            const active = subTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                  active
                    ? 'bg-emerald-500 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-emerald-50 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
                {t.badge !== undefined && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-black ${
                      active ? 'bg-white/25 text-white' : 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300'
                    }`}
                  >
                    {t.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {subTab === 'applicants' && (
          <div className="flex items-center gap-2">
            <div className="relative flex-1 md:w-56">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search applicants..."
                className="w-full text-xs pl-8 pr-3 py-2 rounded-xl border border-emerald-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              />
            </div>
            <button
              type="button"
              onClick={handleExportApplicantsCSV}
              className="px-3 py-2 rounded-xl border border-emerald-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer hover:bg-emerald-50 whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              CSV
            </button>
          </div>
        )}
      </div>

      {/* APPLICANTS TAB */}
      {subTab === 'applicants' && (
        <section className="bg-white dark:bg-slate-900 rounded-2xl p-5 sm:p-6 border border-pink-200/80 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                AI Compatibility Candidate Ranking
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Sorted automatically by skill alignment, schedule availability, and cause synergy.
              </p>
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              {(['all', 'pending', 'accepted', 'waitlist', 'rejected'] as const).map(f => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setAppFilter(f)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold capitalize cursor-pointer border ${
                    appFilter === f
                      ? 'bg-slate-900 dark:bg-emerald-600 text-white border-transparent'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {filteredApplications.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400 border border-dashed border-slate-300 dark:border-slate-700 rounded-xl">
              No matching applicants found for this filter.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[660px]">
                <thead className="bg-emerald-50/70 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider border-y border-emerald-100 dark:border-slate-800">
                  <tr>
                    <th className="py-3 px-4">Volunteer Candidate</th>
                    <th className="py-3 px-4">Applied Opportunity</th>
                    <th className="py-3 px-4">AI Score</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredApplications.map(app => (
                    <tr key={app.id} className="hover:bg-emerald-50/30 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={app.volunteerAvatar}
                            alt={app.volunteerName}
                            className="w-9 h-9 rounded-full object-cover border border-emerald-200 dark:border-slate-700 shrink-0"
                          />
                          <div>
                            <div className="font-bold text-slate-900 dark:text-white">{app.volunteerName}</div>
                            <div className="text-[11px] text-slate-400">
                              {app.volunteerEmail} • {app.volunteerExperience}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-slate-800 dark:text-slate-200 max-w-xs truncate">
                        {app.opportunityTitle}
                      </td>
                      <td className="py-3.5 px-4">
                        <AICompatibilityBadge breakdown={app.matchBreakdown} size="sm" />
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                            app.status === 'accepted'
                              ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300'
                              : app.status === 'pending'
                              ? 'bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300'
                              : app.status === 'rejected'
                              ? 'bg-rose-100 dark:bg-rose-950/70 text-rose-800 dark:text-rose-300'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {app.status === 'accepted'
                            ? 'CONFIRMED'
                            : app.status === 'pending'
                            ? 'REVIEW'
                            : app.status === 'rejected'
                            ? 'DECLINED'
                            : 'WAITLIST'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {app.status !== 'accepted' && (
                            <button
                              type="button"
                              onClick={() => updateApplicationStatus(app.id, 'accepted')}
                              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-[11px] shadow-xs cursor-pointer"
                            >
                              Accept
                            </button>
                          )}
                          {app.status !== 'waitlist' && (
                            <button
                              type="button"
                              onClick={() => updateApplicationStatus(app.id, 'waitlist')}
                              className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg font-semibold text-[11px] cursor-pointer"
                            >
                              Waitlist
                            </button>
                          )}
                          {app.status !== 'rejected' && (
                            <button
                              type="button"
                              onClick={() => updateApplicationStatus(app.id, 'rejected')}
                              className="px-2.5 py-1 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg font-semibold text-[11px] cursor-pointer"
                            >
                              Decline
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* OPPORTUNITIES TAB */}
      {subTab === 'opportunities' && (
        <section className="bg-white dark:bg-slate-900 rounded-2xl p-5 sm:p-6 border border-pink-200/80 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Published Opportunities ({ngoOpportunities.length})
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Track volunteer capacity fill rates, pause/reopen listings, or post new roles with AI.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsCreateModalOpen(true)}
              className="text-xs font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-3 py-1.5 rounded-xl border border-emerald-200 dark:border-emerald-800 flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              New Listing
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ngoOpportunities.map(opp => {
              const fillPct = Math.min(100, Math.round((opp.spotsFilled / Math.max(1, opp.spotsTotal)) * 100));
              return (
                <div
                  key={opp.id}
                  className="p-4 rounded-2xl border border-emerald-200/80 dark:border-slate-800 bg-emerald-50/30 dark:bg-slate-800/50 flex flex-col justify-between space-y-3"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-white dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                        {opp.category}
                      </span>
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                        {opp.spotsFilled} / {opp.spotsTotal} filled ({fillPct}%)
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">{opp.title}</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">{opp.description}</p>
                    <div className="w-full h-1.5 rounded-full bg-white dark:bg-slate-900 overflow-hidden mt-3 border border-emerald-100 dark:border-slate-700">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500"
                        style={{ width: `${fillPct}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 text-xs pt-2 border-t border-emerald-100 dark:border-slate-700">
                    <span className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
                      <Clock className="w-3.5 h-3.5" />
                      {opp.timeCommitment}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateOpportunity(opp.id, {
                          status: opp.status === 'open' ? 'closed' : 'open',
                        })
                      }
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                        opp.status === 'open'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300 hover:bg-rose-100 hover:text-rose-700'
                          : 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200 hover:bg-emerald-100 hover:text-emerald-800'
                      }`}
                    >
                      {opp.status === 'open' ? 'OPEN (Pause)' : 'CLOSED (Reopen)'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* HOURS VERIFICATION TAB */}
      {subTab === 'hours' && (
        <section className="bg-white dark:bg-slate-900 rounded-2xl p-5 sm:p-6 border border-pink-200/80 dark:border-slate-800 shadow-xs space-y-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              Volunteer Hours Verification Queue
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Review and approve volunteer-submitted service hours so their certificates can be issued.
            </p>
          </div>

          {ngoHoursRecords.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400 border border-dashed border-slate-300 dark:border-slate-700 rounded-xl">
              No volunteer hours logged for {currentNGO.name} yet.
            </div>
          ) : (
            <div className="space-y-2.5">
              {ngoHoursRecords.map(rec => (
                <div
                  key={rec.id}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          rec.status === 'verified'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300'
                            : 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300'
                        }`}
                      >
                        {rec.status === 'verified' ? 'Verified' : 'Pending Approval'}
                      </span>
                      <span className="text-xs font-bold text-slate-900 dark:text-white">{rec.opportunityTitle}</span>
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {rec.completedDate} • {rec.role} • {rec.impactMetric}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-sm font-black text-emerald-700 dark:text-emerald-400">
                      {rec.hoursLogged} hrs
                    </span>
                    {rec.status !== 'verified' && (
                      <button
                        type="button"
                        onClick={() => verifyVolunteerHours(rec.id)}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer shadow-xs"
                      >
                        Approve Hours
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TEAM TASKS TAB */}
      {subTab === 'tasks' && (
        <section className="bg-white dark:bg-slate-900 rounded-2xl p-5 sm:p-6 border border-pink-200/80 dark:border-slate-800 shadow-xs space-y-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <CheckSquare className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              NGO Volunteer Tasks ({ngoTasks.length})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Assign and track onboarding, logistics, and shift tasks for your volunteers.
            </p>
          </div>

          {ngoOpportunities.length > 0 && (
            <form onSubmit={handleCreateQuickTask} className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={newTaskTitle}
                onChange={e => setNewTaskTitle(e.target.value)}
                placeholder="Add new task (e.g. Confirm Saturday banner printing)..."
                className="flex-1 text-xs px-3 py-2.5 rounded-xl border border-emerald-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              />
              <select
                value={newTaskOppId || ngoOpportunities[0]?.id}
                onChange={e => setNewTaskOppId(e.target.value)}
                className="text-xs px-3 py-2.5 rounded-xl border border-emerald-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 sm:max-w-[200px]"
              >
                {ngoOpportunities.map(o => (
                  <option key={o.id} value={o.id}>
                    {o.title}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
              >
                + Add Task
              </button>
            </form>
          )}

          <div className="space-y-2">
            {ngoTasks.map(task => (
              <div
                key={task.id}
                className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div className="min-w-0">
                  <div className="font-bold text-slate-900 dark:text-white">{task.title}</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {task.opportunityTitle} • Due {task.dueDate}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <select
                    value={task.status}
                    onChange={e => updateTaskStatus(task.id, e.target.value as TaskStatus)}
                    className="text-[11px] font-bold px-2.5 py-1 rounded-lg border border-emerald-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100"
                  >
                    <option value="todo">To Do</option>
                    <option value="in-progress">In Progress</option>
                    <option value="review">Review</option>
                    <option value="done">Done</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => deleteTask(task.id)}
                    aria-label="Delete task"
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
            {ngoTasks.length === 0 && (
              <div className="p-8 text-center text-xs text-slate-400 border border-dashed border-slate-300 dark:border-slate-700 rounded-xl">
                No tasks assigned for this organization yet.
              </div>
            )}
          </div>
        </section>
      )}

      {/* Create Opportunity with AI Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 dark:bg-black/75 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl max-w-2xl w-full max-h-[92vh] overflow-y-auto p-6 sm:p-8 border border-pink-200 dark:border-slate-800">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-600 text-white">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">Post Opportunity with AI</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Describe your need in plain English and let AI fill out the listing.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsCreateModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
            </div>

            <div className="bg-emerald-50 dark:bg-emerald-950/40 p-4 rounded-2xl border border-emerald-200 dark:border-emerald-800/70 mb-5 space-y-2">
              <label className="text-xs font-bold text-emerald-900 dark:text-emerald-200 flex items-center gap-1.5">
                <Wand2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                Describe your volunteer requirement:
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={aiPrompt}
                  onChange={e => setAiPrompt(e.target.value)}
                  placeholder="e.g., Need 10 volunteers for a Saturday medical camp in South Delhi"
                  className="flex-1 text-xs px-3 py-2 rounded-xl border border-emerald-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                />
                <button
                  type="button"
                  disabled={isGeneratingWithAI}
                  onClick={handleAIGenerateOpportunity}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-xs font-bold cursor-pointer whitespace-nowrap disabled:opacity-60"
                >
                  {isGeneratingWithAI ? 'Generating...' : 'Auto-Fill'}
                </button>
              </div>
            </div>

            <form onSubmit={handlePublishOpportunity} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Title *</label>
                  <input
                    type="text"
                    required
                    value={formTitle}
                    onChange={e => setFormTitle(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Category</label>
                  <select
                    value={formCategory}
                    onChange={e => setFormCategory(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  >
                    {ALL_CAUSES_LIST.map(c => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Format</label>
                  <select
                    value={formLocationType}
                    onChange={e => setFormLocationType(e.target.value as LocationType)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  >
                    <option value="in-person">In-Person</option>
                    <option value="hybrid">Hybrid</option>
                    <option value="remote">Remote</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Location</label>
                  <input
                    type="text"
                    value={formLocation}
                    onChange={e => setFormLocation(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Urgency</label>
                  <select
                    value={formUrgency}
                    onChange={e => setFormUrgency(e.target.value as UrgencyLevel)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Immediate Emergency">Immediate Emergency</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Shift Date</label>
                  <input
                    type="date"
                    value={formShiftDate}
                    onChange={e => setFormShiftDate(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Volunteers Needed</label>
                  <input
                    type="number"
                    min={1}
                    max={200}
                    value={formCapacity}
                    onChange={e => setFormCapacity(Number(e.target.value))}
                    className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Description *</label>
                <textarea
                  rows={3}
                  required
                  value={formDesc}
                  onChange={e => setFormDesc(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Required Skills</label>
                <div className="flex flex-wrap gap-1.5">
                  {ALL_SKILLS_LIST.slice(0, 10).map(skill => {
                    const active = formReqSkills.includes(skill);
                    return (
                      <button
                        key={skill}
                        type="button"
                        onClick={() =>
                          setFormReqSkills(prev =>
                            prev.includes(skill) ? prev.filter(s => s !== skill) : [...prev, skill]
                          )
                        }
                        className={`px-2 py-1 rounded-full text-[10px] font-bold border cursor-pointer ${
                          active
                            ? 'bg-emerald-500 text-white border-emerald-500'
                            : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {skill}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <input
                  type="text"
                  value={formShiftStart}
                  onChange={e => setFormShiftStart(e.target.value)}
                  placeholder="Start (e.g. 09:30 AM)"
                  className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
                <input
                  type="text"
                  value={formShiftEnd}
                  onChange={e => setFormShiftEnd(e.target.value)}
                  placeholder="End (e.g. 01:00 PM)"
                  className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
                <select
                  value={formExperience}
                  onChange={e => setFormExperience(e.target.value as ExperienceLevel | 'Any')}
                  className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                >
                  <option value="Any">Any Level</option>
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
                <input
                  type="text"
                  value={formCommitment}
                  onChange={e => setFormCommitment(e.target.value)}
                  placeholder="Commitment"
                  className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold shadow-md cursor-pointer"
                >
                  Publish Opportunity
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
