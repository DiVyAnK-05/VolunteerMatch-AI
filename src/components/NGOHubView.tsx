import React, { useState } from 'react';
import { 
  Sparkles, 
  Plus, 
  ShieldCheck, 
  Clock, 
  Star, 
  Wand2 
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AICompatibilityBadge } from './AICompatibilityBadge';
import { LocationType, UrgencyLevel, ExperienceLevel } from '../types';
import { ALL_CAUSES_LIST, ALL_SKILLS_LIST } from '../data/seedData';

export const NGOHubView: React.FC = () => {
  const { 
    ngos, 
    selectedNGOId, 
    setSelectedNGOId, 
    opportunities, 
    applications, 
    updateApplicationStatus, 
    addOpportunity,
    addToast
  } = useApp();

  const currentNGO = ngos.find(n => n.id === selectedNGOId) || ngos[0];
  const ngoOpportunities = opportunities.filter(o => o.ngoId === currentNGO.id);
  const ngoApplications = applications.filter(a => {
    const opp = opportunities.find(o => o.id === a.opportunityId);
    return opp?.ngoId === currentNGO.id;
  });

  // Modal State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [isGeneratingWithAI, setIsGeneratingWithAI] = useState(false);

  // Form State for new Opportunity
  const [formTitle, setFormTitle] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formCategory, setFormCategory] = useState(currentNGO.category);
  const [formLocation, setFormLocation] = useState(currentNGO.location);
  const [formLocationType, setFormLocationType] = useState<LocationType>('in-person');
  const [formReqSkills, setFormReqSkills] = useState<string[]>(['Event Coordination']);
  const [formPrefSkills, setFormPrefSkills] = useState<string[]>(['First Aid / CPR']);
  const [formExperience, setFormExperience] = useState<ExperienceLevel | 'Any'>('Beginner');
  const [formCommitment, setFormCommitment] = useState('3.5 hrs (Saturday)');
  const [formUrgency, setFormUrgency] = useState<UrgencyLevel>('High');
  const [formImpact, setFormImpact] = useState('Directly supports 50 community members');
  const [formShiftDate, setFormShiftDate] = useState('2026-11-28');
  const [formShiftStart, setFormShiftStart] = useState('09:30 AM');
  const [formShiftEnd, setFormShiftEnd] = useState('01:00 PM');
  const [formCapacity, setFormCapacity] = useState(12);

  // AI Auto-Fill Generator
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
        cat = 'Tech for Good';
        skills = ['Web Development', 'Python', 'Teaching & Tutoring'];
        locType = 'hybrid';
      } else if (lower.includes('food') || lower.includes('meal') || lower.includes('pantry') || lower.includes('hunger')) {
        title = 'Emergency Food Box Assembly & Neighborhood Distribution';
        cat = 'Hunger Relief';
        skills = ['Food Distribution', 'Event Coordination'];
        urgency = 'Immediate Emergency';
      } else if (lower.includes('tree') || lower.includes('clean') || lower.includes('garden') || lower.includes('beach')) {
        title = 'Community Park Reforestation & Native Habitat Restoration';
        cat = 'Environment & Climate';
        skills = ['Event Coordination', 'Carpentry & Construction'];
      } else if (lower.includes('animal') || lower.includes('dog') || lower.includes('pet')) {
        title = 'Rescue Animal Rehabilitation & Weekend Foster Fair';
        cat = 'Animal Welfare';
        skills = ['Animal Care', 'Event Coordination'];
      }

      setFormTitle(title);
      setFormCategory(cat);
      setFormReqSkills(skills);
      setFormLocationType(locType);
      setFormUrgency(urgency);
      setFormDesc(`Collaborative volunteer initiative driven by ${currentNGO.name}: ${aiPrompt}. Volunteers receive orientation, materials, and supervisor mentorship.`);
      setFormImpact(`Delivers measurable community impact for 60+ individuals under ${currentNGO.name} outreach programs.`);
      
      setIsGeneratingWithAI(false);
      addToast({
        type: 'success',
        title: 'AI Auto-Filled Opportunity Form',
        message: 'Generated optimal title, required skills, and impact perk from your brief!'
      });
    }, 600);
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
      address: `${formLocation} Service Center`,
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
          capacity: formCapacity,
          enrolled: 0,
          notes: 'Standard volunteer check-in 15 min prior.'
        }
      ],
      spotsTotal: formCapacity,
      urgency: formUrgency,
      impactPerk: formImpact,
      prerequisites: ['Orientation provided on site'],
      bannerImage: 'https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=800&auto=format&fit=crop&q=80'
    });

    setIsCreateModalOpen(false);
    setFormTitle('');
    setFormDesc('');
    setAiPrompt('');
  };

  return (
    <div className="space-y-8 pb-16">
      {/* NGO Header & Switcher */}
      <div className="bg-gradient-to-r from-[#f0faf6] via-[#e4f5ee] to-[#d9f0f4] dark:from-slate-900 dark:via-slate-900 dark:to-slate-900 rounded-3xl p-6 sm:p-8 border border-emerald-200 dark:border-slate-800 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <img
            src={currentNGO.logo}
            alt={currentNGO.name}
            className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-slate-200 dark:border-slate-700 shadow-sm"
          />
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-indigo-100 dark:bg-indigo-950/70 text-indigo-800 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                NGO Coordinator Portal
              </span>
              {currentNGO.verified && (
                <span className="text-xs text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 fill-emerald-600 dark:fill-emerald-500 text-white" />
                  Verified
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
              {currentNGO.name}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mt-0.5">
              {currentNGO.mission}
            </p>
          </div>
        </div>

        {/* Switch Organization Dropdown & New Opportunity Button */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1">
              Active Organization:
            </label>
            <select
              value={selectedNGOId}
              onChange={e => setSelectedNGOId(e.target.value)}
              className="bg-slate-100 dark:bg-slate-800 font-bold text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500 cursor-pointer"
            >
              {ngos.map(ngo => (
                <option key={ngo.id} value={ngo.id}>{ngo.name} ({ngo.category})</option>
              ))}
            </select>
          </div>

          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="self-end sm:self-auto px-5 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl text-xs font-black shadow-md hover:shadow-lg transition-all active:scale-95 flex items-center gap-2 cursor-pointer mt-auto"
          >
            <Sparkles className="w-4 h-4" />
            <span>Post Opportunity with AI</span>
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase">Active Opportunities</div>
          <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">{ngoOpportunities.length}</div>
          <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold mt-1">Accepting applicants</div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase">Candidate Applications</div>
          <div className="text-2xl font-black text-indigo-600 dark:text-indigo-400 mt-1">{ngoApplications.length}</div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium mt-1">Ranked by AI compatibility</div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase">Volunteer Rating</div>
          <div className="text-2xl font-black text-amber-500 flex items-center gap-1 mt-1">
            <span>{currentNGO.rating}</span>
            <Star className="w-4 h-4 fill-amber-400" />
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium mt-1">From {currentNGO.reviewsCount} reviews</div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase">Coordinated Hours</div>
          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">1,480+ hrs</div>
          <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold mt-1">100% verified impact</div>
        </div>
      </div>

      {/* Smart Applicant Ranking Section */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300">
                <Sparkles className="w-4 h-4" />
              </span>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                AI Compatibility Candidate Ranking
              </h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Applicants are automatically sorted by skill alignment, schedule availability, and cause synergy.
            </p>
          </div>
        </div>

        {ngoApplications.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400 dark:text-slate-500 border border-dashed border-slate-300 dark:border-slate-700 rounded-xl">
            No applicants for this organization yet. New volunteer applications will appear here automatically.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider border-y border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-3 px-4">Volunteer Candidate</th>
                  <th className="py-3 px-4">Applied Opportunity</th>
                  <th className="py-3 px-4">AI Compatibility Score</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {ngoApplications.map(app => (
                  <tr key={app.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                    {/* Candidate */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={app.volunteerAvatar}
                          alt={app.volunteerName}
                          className="w-9 h-9 rounded-full object-cover border border-slate-200 dark:border-slate-700"
                        />
                        <div>
                          <div className="font-bold text-slate-900 dark:text-white">{app.volunteerName}</div>
                          <div className="text-[11px] text-slate-400 dark:text-slate-500">{app.volunteerEmail} • {app.volunteerExperience}</div>
                        </div>
                      </div>
                    </td>

                    {/* Opportunity */}
                    <td className="py-3.5 px-4 font-semibold text-slate-800 dark:text-slate-200 max-w-xs truncate">
                      {app.opportunityTitle}
                    </td>

                    {/* AI Score Badge */}
                    <td className="py-3.5 px-4">
                      <AICompatibilityBadge breakdown={app.matchBreakdown} size="sm" />
                    </td>

                    {/* Status */}
                    <td className="py-3.5 px-4">
                      {app.status === 'accepted' && (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300">
                          CONFIRMED
                        </span>
                      )}
                      {app.status === 'pending' && (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300">
                          UNDER REVIEW
                        </span>
                      )}
                      {app.status === 'waitlist' && (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                          WAITLIST
                        </span>
                      )}
                      {app.status === 'rejected' && (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-100 dark:bg-rose-950/70 text-rose-800 dark:text-rose-300">
                          DECLINED
                        </span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {app.status !== 'accepted' && (
                          <button
                            onClick={() => updateApplicationStatus(app.id, 'accepted')}
                            className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-[11px] shadow-xs cursor-pointer"
                          >
                            Accept
                          </button>
                        )}
                        {app.status !== 'waitlist' && (
                          <button
                            onClick={() => updateApplicationStatus(app.id, 'waitlist')}
                            className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg font-semibold text-[11px] cursor-pointer"
                          >
                            Waitlist
                          </button>
                        )}
                        {app.status !== 'rejected' && (
                          <button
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

      {/* Active Opportunities Hosted by NGO */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Published Opportunities ({ngoOpportunities.length})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Live listings currently open for volunteer discovery and AI recommendations.
            </p>
          </div>
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="text-xs font-bold text-indigo-700 dark:text-indigo-300 hover:text-indigo-900 dark:hover:text-indigo-200 bg-indigo-50 dark:bg-indigo-950/60 px-3 py-1.5 rounded-xl border border-indigo-200 dark:border-indigo-800 flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            New Listing
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ngoOpportunities.map(opp => (
            <div
              key={opp.id}
              className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50 hover:bg-white dark:hover:bg-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700 transition-all flex flex-col justify-between space-y-3"
            >
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-indigo-100 dark:bg-indigo-950/70 text-indigo-800 dark:text-indigo-300">
                    {opp.category}
                  </span>
                  <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                    {opp.spotsFilled} / {opp.spotsTotal} Filled
                  </span>
                </div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">{opp.title}</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">{opp.description}</p>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-200 dark:border-slate-700">
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {opp.timeCommitment}
                </span>
                <span className="text-emerald-700 dark:text-emerald-400 font-bold">
                  Status: {opp.status.toUpperCase()}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Create Opportunity with AI Assistant Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 dark:bg-black/75 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl max-w-2xl w-full max-h-[92vh] overflow-y-auto p-6 sm:p-8 border border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">Post Opportunity with AI Assistance</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Draft your need in plain English and let AI structure the details.</p>
                </div>
              </div>

              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 text-sm"
              >
                Cancel
              </button>
            </div>

            {/* AI Prompt Box */}
            <div className="bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950/60 dark:to-purple-950/60 p-4 rounded-2xl border border-indigo-200 dark:border-indigo-800/70 mb-6 space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-indigo-950 dark:text-indigo-200 flex items-center gap-1.5">
                  <Wand2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  Describe your volunteer requirement in 1-2 sentences:
                </label>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={aiPrompt}
                  onChange={e => setAiPrompt(e.target.value)}
                  placeholder="e.g. Need 10 volunteers to help pack grocery bags and drive meal kits to seniors next Saturday"
                  className="flex-1 text-xs p-2.5 rounded-xl border border-indigo-200 dark:border-indigo-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                />
                <button
                  type="button"
                  onClick={handleAIGenerateOpportunity}
                  disabled={isGeneratingWithAI || !aiPrompt.trim()}
                  className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shrink-0 disabled:opacity-50 transition-all shadow-xs flex items-center gap-1"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  {isGeneratingWithAI ? 'Analyzing...' : 'AI Auto-Fill'}
                </button>
              </div>
            </div>

            {/* Structured Form */}
            <form onSubmit={handlePublishOpportunity} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Opportunity Title</label>
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={e => setFormTitle(e.target.value)}
                  placeholder="Title of volunteer project"
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Project Description</label>
                <textarea
                  rows={3}
                  required
                  value={formDesc}
                  onChange={e => setFormDesc(e.target.value)}
                  placeholder="Detailed summary of tasks, activities, and goals..."
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Cause Category</label>
                  <select
                    value={formCategory}
                    onChange={e => setFormCategory(e.target.value)}
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500"
                  >
                    {ALL_CAUSES_LIST.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Location Format</label>
                  <select
                    value={formLocationType}
                    onChange={e => setFormLocationType(e.target.value as LocationType)}
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="in-person">In-Person</option>
                    <option value="remote">100% Remote</option>
                    <option value="hybrid">Hybrid</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Urgency</label>
                  <select
                    value={formUrgency}
                    onChange={e => setFormUrgency(e.target.value as UrgencyLevel)}
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Immediate Emergency">Immediate Emergency</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Location / City</label>
                  <input
                    type="text"
                    value={formLocation}
                    onChange={e => setFormLocation(e.target.value)}
                    placeholder="e.g. Austin, TX or Online"
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Time Commitment</label>
                  <input
                    type="text"
                    value={formCommitment}
                    onChange={e => setFormCommitment(e.target.value)}
                    placeholder="e.g. 3.5 hrs (Saturday)"
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Required Skills</label>
                <div className="flex flex-wrap gap-1.5">
                  {ALL_SKILLS_LIST.slice(0, 10).map(skill => {
                    const active = formReqSkills.includes(skill);
                    return (
                      <button
                        key={skill}
                        type="button"
                        onClick={() => {
                          setFormReqSkills(prev =>
                            active ? prev.filter(s => s !== skill) : [...prev, skill]
                          );
                        }}
                        className={`text-xs px-2.5 py-1 rounded-lg border transition-all ${
                          active
                            ? 'bg-indigo-600 text-white border-indigo-600 font-bold'
                            : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {active ? '✓ ' : '+ '}
                        {skill}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Preferred Bonus Skills</label>
                <div className="flex flex-wrap gap-1.5">
                  {ALL_SKILLS_LIST.slice(10, 18).map(skill => {
                    const active = formPrefSkills.includes(skill);
                    return (
                      <button
                        key={skill}
                        type="button"
                        onClick={() => {
                          setFormPrefSkills(prev =>
                            active ? prev.filter(s => s !== skill) : [...prev, skill]
                          );
                        }}
                        className={`text-xs px-2.5 py-1 rounded-lg border transition-all ${
                          active
                            ? 'bg-purple-600 text-white border-purple-600 font-bold'
                            : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {active ? '★ ' : '+ '}
                        {skill}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Experience Required</label>
                  <select
                    value={formExperience}
                    onChange={e => setFormExperience(e.target.value as ExperienceLevel | 'Any')}
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                    <option value="Any">Any Level</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Shift Start</label>
                  <input
                    type="text"
                    value={formShiftStart}
                    onChange={e => setFormShiftStart(e.target.value)}
                    placeholder="09:30 AM"
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Shift End</label>
                  <input
                    type="text"
                    value={formShiftEnd}
                    onChange={e => setFormShiftEnd(e.target.value)}
                    placeholder="01:00 PM"
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Date</label>
                  <input
                    type="date"
                    value={formShiftDate}
                    onChange={e => setFormShiftDate(e.target.value)}
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Volunteer Capacity</label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={formCapacity}
                    onChange={e => setFormCapacity(Number(e.target.value))}
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Measurable Impact Statement</label>
                <input
                  type="text"
                  value={formImpact}
                  onChange={e => setFormImpact(e.target.value)}
                  placeholder="e.g. Packages 300 hot meals for unhoused seniors"
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="flex gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="w-1/3 py-3 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-2/3 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl text-xs font-extrabold shadow-md transition-all active:scale-95"
                >
                  🚀 Publish & Start AI Matching
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
