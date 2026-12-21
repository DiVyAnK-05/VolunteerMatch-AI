import React, { useState, useMemo } from 'react';
import { 
  Sparkles, 
  Search, 
  MapPin, 
  Clock, 
  Users, 
  SlidersHorizontal, 
  Calendar, 
  CheckCircle, 
  ShieldCheck, 
  Send, 
  Zap
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Opportunity, UrgencyLevel } from '../types';
import { AICompatibilityBadge } from './AICompatibilityBadge';
import { calculateCompatibilityScore, searchOpportunitiesAI } from '../utils/aiMatcher';
import { ALL_CAUSES_LIST } from '../data/seedData';

interface Props {
  onSelectOpportunity: (opp: Opportunity) => void;
  onOpenProfile: () => void;
  onOpenQuickApply: (opp: Opportunity) => void;
}

export const OpportunitiesView: React.FC<Props> = ({
  onSelectOpportunity,
  onOpenProfile,
  onOpenQuickApply,
}) => {
  const { opportunities, volunteerProfile, applications } = useApp();

  // Search & Filter State
  const [naturalLanguageQuery, setNaturalLanguageQuery] = useState('');
  const [selectedCause, setSelectedCause] = useState<string>('All');
  const [selectedLocationType, setSelectedLocationType] = useState<string>('All');
  const [selectedUrgency, setSelectedUrgency] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'match' | 'urgency' | 'newest' | 'spots'>('match');
  const [showMatchmakerQuiz, setShowMatchmakerQuiz] = useState(false);

  // Compute AI Match Scores & Filter
  const scoredOpportunities = useMemo(() => {
    // If natural language query is provided
    if (naturalLanguageQuery.trim().length > 0) {
      const results = searchOpportunitiesAI(naturalLanguageQuery, opportunities, volunteerProfile);
      return results.map(r => ({
        opportunity: r.opportunity,
        breakdown: r.breakdown,
        aiExplanation: r.aiExplanation,
      }));
    }

    // Default profile scoring
    return opportunities.map(opp => {
      const breakdown = calculateCompatibilityScore(volunteerProfile, opp);
      return {
        opportunity: opp,
        breakdown,
        aiExplanation: breakdown.matchHighlights[0] || 'Matches your community interests and skills.',
      };
    });
  }, [opportunities, volunteerProfile, naturalLanguageQuery]);

  // Apply traditional filters
  const filteredOpportunities = useMemo(() => {
    return scoredOpportunities.filter(({ opportunity }) => {
      if (selectedCause !== 'All' && !opportunity.causes.includes(selectedCause) && opportunity.category !== selectedCause) {
        return false;
      }
      if (selectedLocationType !== 'All' && opportunity.locationType !== selectedLocationType.toLowerCase()) {
        return false;
      }
      if (selectedUrgency !== 'All' && opportunity.urgency !== selectedUrgency) {
        return false;
      }
      return true;
    }).sort((a, b) => {
      if (sortBy === 'match') {
        return b.breakdown.overallScore - a.breakdown.overallScore;
      }
      if (sortBy === 'urgency') {
        const urgencyWeight: Record<UrgencyLevel, number> = {
          'Immediate Emergency': 4,
          'High': 3,
          'Medium': 2,
          'Low': 1,
        };
        return urgencyWeight[b.opportunity.urgency] - urgencyWeight[a.opportunity.urgency];
      }
      if (sortBy === 'spots') {
        const spotsLeftA = a.opportunity.spotsTotal - a.opportunity.spotsFilled;
        const spotsLeftB = b.opportunity.spotsTotal - b.opportunity.spotsFilled;
        return spotsLeftB - spotsLeftA;
      }
      return new Date(b.opportunity.createdAt).getTime() - new Date(a.opportunity.createdAt).getTime();
    });
  }, [scoredOpportunities, selectedCause, selectedLocationType, selectedUrgency, sortBy]);

  const promptSuggestions = [
    'Teaching kids coding on weekends',
    'Outdoor park tree planting or gardening',
    'Food drive & pantry packing in Delhi NCR',
    'Remote graphic design or web development',
  ];

  const hasApplied = (oppId: string) => {
    return applications.some(a => a.opportunityId === oppId && a.volunteerId === volunteerProfile.id);
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Hero AI Search Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#f0faf6] via-[#e4f5ee] to-[#d9f0f4] dark:from-slate-900 dark:via-emerald-950 dark:to-slate-900 text-slate-900 dark:text-white p-5 sm:p-8 lg:p-10 shadow-sm dark:shadow-xl border border-emerald-200 dark:border-emerald-500/20">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-300/20 dark:bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-sky-300/20 dark:bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
          <div className="lg:col-span-8 min-w-0">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/85 dark:bg-emerald-500/20 border border-emerald-300 dark:border-emerald-400/30 text-emerald-700 dark:text-emerald-300 text-xs font-bold mb-3.5">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              AI Compatibility Match Engine
            </div>

            <h1 className="text-2xl sm:text-4xl lg:text-[2.75rem] font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.12] mb-3">
              Find Your Purpose with{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500 dark:from-emerald-400 dark:to-teal-300">
                AI Precision
              </span>
            </h1>

            <p className="text-xs sm:text-sm lg:text-base text-slate-700 dark:text-slate-300 mb-5 leading-relaxed max-w-2xl">
              Cross-analyzing your skills, passions, shift schedules, and experience to connect you with high-impact community opportunities.
            </p>

            {/* Natural Language Prompt Input */}
            <div className="relative mb-3">
              <div className="flex items-center bg-white/95 dark:bg-white/10 backdrop-blur-md rounded-2xl border border-emerald-200 dark:border-white/20 p-1.5 focus-within:border-emerald-500 dark:focus-within:border-emerald-400 focus-within:ring-2 focus-within:ring-emerald-500/20 dark:focus-within:ring-emerald-400/30 transition-all shadow-sm dark:shadow-lg">
                <Search className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600 dark:text-emerald-400 ml-2.5 sm:ml-3 shrink-0" />
                <input
                  type="text"
                  value={naturalLanguageQuery}
                  onChange={e => setNaturalLanguageQuery(e.target.value)}
                  placeholder="Try: weekend coding or food drive in Delhi NCR..."
                  className="w-full min-w-0 bg-transparent px-2.5 sm:px-3 py-2 text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden"
                />
                {naturalLanguageQuery && (
                  <button
                    type="button"
                    onClick={() => setNaturalLanguageQuery('')}
                    className="text-xs text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white px-2 py-1 shrink-0"
                  >
                    Clear
                  </button>
                )}
                <button
                  type="button"
                  className="px-3.5 sm:px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs sm:text-sm rounded-xl shrink-0 flex items-center gap-1.5 shadow-md transition-all active:scale-95 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  <span>Match</span>
                </button>
              </div>
            </div>

            {/* Prompt Suggestions */}
            <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap text-[11px] sm:text-xs">
              <span className="text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1 whitespace-nowrap">
                <Zap className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                Try asking:
              </span>
              {promptSuggestions.map((prompt, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setNaturalLanguageQuery(prompt)}
                  className="px-2.5 py-1 bg-white/75 dark:bg-white/5 hover:bg-white dark:hover:bg-white/15 border border-emerald-200/80 dark:border-white/10 rounded-lg text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-all text-left cursor-pointer"
                >
                  "{prompt}"
                </button>
              ))}
            </div>
          </div>

          {/* Right Live AI Snapshot Card */}
          <div className="lg:col-span-4 w-full">
            <div className="bg-white/85 dark:bg-slate-900/70 backdrop-blur-md border border-emerald-200/90 dark:border-emerald-500/20 rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                  Live Match Snapshot
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200 dark:border-emerald-800 px-2 py-0.5 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Synced
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="bg-[#f0faf6] dark:bg-slate-800/80 border border-emerald-100 dark:border-slate-700 rounded-xl p-2.5">
                  <div className="text-lg sm:text-xl font-black text-emerald-600 dark:text-emerald-400">
                    {scoredOpportunities[0]?.breakdown.overallScore ?? 0}%
                  </div>
                  <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">Top Match</div>
                </div>
                <div className="bg-[#f0faf6] dark:bg-slate-800/80 border border-emerald-100 dark:border-slate-700 rounded-xl p-2.5">
                  <div className="text-lg sm:text-xl font-black text-teal-600 dark:text-teal-300">
                    {opportunities.length}
                  </div>
                  <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">Open Roles</div>
                </div>
                <div className="bg-[#f0faf6] dark:bg-slate-800/80 border border-emerald-100 dark:border-slate-700 rounded-xl p-2.5">
                  <div className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
                    {volunteerProfile.verifiedHours}h
                  </div>
                  <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">Verified</div>
                </div>
              </div>

              {scoredOpportunities[0] && (
                <button
                  type="button"
                  onClick={() => onSelectOpportunity(scoredOpportunities[0].opportunity)}
                  className="w-full p-3 rounded-xl bg-white dark:bg-slate-800/90 border border-emerald-200 dark:border-slate-700 hover:border-emerald-400 dark:hover:border-emerald-600 transition-all text-left group cursor-pointer"
                >
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-0.5">
                    #1 Recommended For You
                  </div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white truncate group-hover:text-emerald-700 dark:group-hover:text-emerald-400">
                    {scoredOpportunities[0].opportunity.title}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    {scoredOpportunities[0].opportunity.ngoName}
                  </div>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Current Volunteer Profile Status Pill */}
        <div className="relative z-10 mt-6 pt-5 border-t border-emerald-200/80 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={volunteerProfile.avatar}
              alt={volunteerProfile.name}
              className="w-10 h-10 rounded-full border-2 border-emerald-500 dark:border-emerald-400 object-cover shrink-0"
            />
            <div className="min-w-0">
              <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5 flex-wrap">
                <span>Active Profile: {volunteerProfile.name}</span>
                <span className="text-[10px] bg-white/90 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-transparent px-2 py-0.5 rounded-full font-semibold">
                  {volunteerProfile.experienceLevel}
                </span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-300 truncate">
                Skills: <span className="text-emerald-700 dark:text-emerald-300 font-medium">{volunteerProfile.skills.slice(0, 3).join(', ')}</span> • Free: {volunteerProfile.availability.days.slice(0, 3).join(', ')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenProfile}
              className="flex-1 sm:flex-none justify-center px-3 py-1.5 bg-white/90 dark:bg-white/10 hover:bg-white dark:hover:bg-white/20 border border-emerald-200 dark:border-white/20 rounded-xl text-xs font-semibold text-slate-800 dark:text-white flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Adjust Preferences
            </button>
            <button
              type="button"
              onClick={() => setShowMatchmakerQuiz(true)}
              className="flex-1 sm:flex-none justify-center px-3 py-1.5 bg-emerald-600 dark:bg-emerald-500 hover:bg-emerald-500 dark:hover:bg-emerald-400 rounded-xl text-xs font-bold text-white dark:text-slate-950 flex items-center gap-1.5 shadow-md transition-colors whitespace-nowrap cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              AI Match Quiz
            </button>
          </div>
        </div>
      </section>

      {/* Filter Bar */}
      <section className="bg-white/95 dark:bg-slate-900 rounded-2xl p-4 sm:p-5 border border-emerald-200/80 dark:border-slate-800 shadow-xs space-y-4">
        {/* Cause Pills */}
        <div className="flex items-center gap-2 overflow-x-auto md:flex-wrap pb-1 md:pb-0 scrollbar-none">
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider shrink-0 mr-1">
            Causes:
          </span>
          <button
            onClick={() => setSelectedCause('All')}
            className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
              selectedCause === 'All'
                ? 'bg-slate-900 dark:bg-emerald-600 text-white shadow-xs'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            All Causes ({opportunities.length})
          </button>
          {ALL_CAUSES_LIST.map(cause => (
            <button
              key={cause}
              onClick={() => setSelectedCause(cause)}
              className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                selectedCause === cause
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {cause}
            </button>
          ))}
        </div>

        {/* Secondary Filter Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
          <div className="flex items-center gap-3 flex-wrap">
            {/* Location Type */}
            <div className="flex items-center gap-1.5">
              <span className="text-slate-500 dark:text-slate-400 font-semibold">Location:</span>
              <select
                value={selectedLocationType}
                onChange={e => setSelectedLocationType(e.target.value)}
                className="bg-slate-100 dark:bg-slate-800 border-none rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-emerald-500"
              >
                <option value="All">All Locations</option>
                <option value="in-person">In-Person</option>
                <option value="remote">100% Remote</option>
                <option value="hybrid">Hybrid</option>
              </select>
            </div>

            {/* Urgency */}
            <div className="flex items-center gap-1.5">
              <span className="text-slate-500 dark:text-slate-400 font-semibold">Urgency:</span>
              <select
                value={selectedUrgency}
                onChange={e => setSelectedUrgency(e.target.value)}
                className="bg-slate-100 dark:bg-slate-800 border-none rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-emerald-500"
              >
                <option value="All">All Urgency Levels</option>
                <option value="Immediate Emergency">Immediate Emergency</option>
                <option value="High">High Urgency</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
          </div>

          {/* Sort By */}
          <div className="flex items-center gap-2">
            <span className="text-slate-500 dark:text-slate-400 font-semibold">Sort by:</span>
            <div className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-lg p-0.5">
              <button
                onClick={() => setSortBy('match')}
                className={`px-2.5 py-1 rounded-md text-xs font-bold transition-all ${
                  sortBy === 'match'
                    ? 'bg-white dark:bg-slate-700 text-emerald-700 dark:text-emerald-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                ✨ AI Compatibility
              </button>
              <button
                onClick={() => setSortBy('urgency')}
                className={`px-2.5 py-1 rounded-md text-xs font-bold transition-all ${
                  sortBy === 'urgency'
                    ? 'bg-white dark:bg-slate-700 text-rose-700 dark:text-rose-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                🚨 Urgency
              </button>
              <button
                onClick={() => setSortBy('spots')}
                className={`px-2.5 py-1 rounded-md text-xs font-bold transition-all ${
                  sortBy === 'spots'
                    ? 'bg-white dark:bg-slate-700 text-indigo-700 dark:text-indigo-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                👥 Spots
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Results Count & Query Notice */}
      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-1">
        <div>
          Showing <span className="font-bold text-slate-900 dark:text-white">{filteredOpportunities.length}</span> curated opportunities
          {naturalLanguageQuery && (
            <span> for query <strong className="text-emerald-700 dark:text-emerald-400">"{naturalLanguageQuery}"</strong></span>
          )}
        </div>
        <div className="text-slate-400 dark:text-slate-500">
          Ranked using multi-factor AI compatibility scoring
        </div>
      </div>

      {/* Opportunities Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredOpportunities.map(({ opportunity, breakdown, aiExplanation }) => {
          const applied = hasApplied(opportunity.id);
          const spotsLeft = opportunity.spotsTotal - opportunity.spotsFilled;
          const isUrgent = opportunity.urgency === 'High' || opportunity.urgency === 'Immediate Emergency';

          return (
            <div
              key={opportunity.id}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-emerald-200/70 dark:border-slate-800 overflow-hidden shadow-xs hover:shadow-xl hover:border-emerald-400 dark:hover:border-emerald-700 transition-all duration-300 flex flex-col group"
            >
              {/* Card Image Banner */}
              <div className="relative h-44 w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                <img
                  src={opportunity.bannerImage || opportunity.ngoLogo}
                  alt={opportunity.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-black/20" />

                {/* Top Badges */}
                <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-white/90 text-slate-900 backdrop-blur-xs shadow-xs">
                    {opportunity.category}
                  </span>

                  {isUrgent && (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-600 text-white shadow-md animate-pulse">
                      {opportunity.urgency === 'Immediate Emergency' ? 'CRITICAL NEED' : 'HIGH URGENCY'}
                    </span>
                  )}
                </div>

                {/* Bottom Left NGO Pill */}
                <div className="absolute bottom-3 left-3 flex items-center gap-2">
                  <img
                    src={opportunity.ngoLogo}
                    alt={opportunity.ngoName}
                    className="w-7 h-7 rounded-full bg-white object-cover border border-white shadow-xs"
                  />
                  <div className="text-white text-xs font-semibold flex items-center gap-1 drop-shadow-md">
                    <span>{opportunity.ngoName}</span>
                    {opportunity.ngoVerified && (
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 fill-emerald-400" />
                    )}
                  </div>
                </div>

                {/* Bottom Right AI Compatibility Badge */}
                <div className="absolute bottom-3 right-3">
                  <AICompatibilityBadge breakdown={breakdown} size="sm" />
                </div>
              </div>

              {/* Card Body */}
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  {/* Location & Commitment */}
                  <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mb-2">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                      {opportunity.locationType === 'remote' ? '100% Remote' : opportunity.location}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                      {opportunity.timeCommitment}
                    </span>
                  </div>

                  {/* Title */}
                  <h3
                    onClick={() => onSelectOpportunity(opportunity)}
                    className="text-base font-bold text-slate-900 dark:text-white hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors line-clamp-2 cursor-pointer leading-snug mb-2"
                  >
                    {opportunity.title}
                  </h3>

                  {/* Description snippet */}
                  <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 mb-3 leading-relaxed">
                    {opportunity.description}
                  </p>

                  {/* AI Explanation Snippet */}
                  <div className="bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900/60 rounded-xl p-2.5 mb-3 flex items-start gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <p className="text-[11px] text-emerald-900 dark:text-emerald-200 leading-tight">
                      <strong>AI Rationale:</strong> {aiExplanation}
                    </p>
                  </div>

                  {/* Required Skills match */}
                  <div className="mb-4">
                    <div className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider mb-1.5">
                      Required Skills & Synergy:
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {opportunity.requiredSkills.map(skill => {
                        const hasSkill = volunteerProfile.skills.some(vs =>
                          vs.toLowerCase().includes(skill.toLowerCase()) || skill.toLowerCase().includes(vs.toLowerCase())
                        );
                        return (
                          <span
                            key={skill}
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium ${
                              hasSkill
                                ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700/60'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            {hasSkill && <CheckCircle className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />}
                            {skill}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Footer with Shifts, Spots & Buttons */}
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-3">
                    <span className="flex items-center gap-1 font-medium">
                      <Calendar className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                      Next: {opportunity.shifts[0]?.dayOfWeek || 'Flexible'}
                    </span>
                    <span className="flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-300">
                      <Users className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                      {spotsLeft > 0 ? `${spotsLeft} spots remaining` : 'Full / Waitlist'}
                    </span>
                  </div>

                  {/* Spots Progress Bar */}
                  <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden mb-4">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        spotsLeft <= 3 ? 'bg-rose-500' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${Math.min(100, (opportunity.spotsFilled / opportunity.spotsTotal) * 100)}%` }}
                    />
                  </div>

                  {/* Action buttons */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => onSelectOpportunity(opportunity)}
                      className="w-full py-2 px-3 rounded-xl border border-slate-300 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-600 text-slate-700 dark:text-slate-200 font-semibold text-xs transition-colors hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      Details & Shifts
                    </button>

                    {applied ? (
                      <button
                        disabled
                        className="w-full py-2 px-3 rounded-xl bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 font-bold text-xs flex items-center justify-center gap-1"
                      >
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        Applied
                      </button>
                    ) : (
                      <button
                        onClick={() => onOpenQuickApply(opportunity)}
                        className="w-full py-2 px-3 rounded-xl bg-slate-900 dark:bg-emerald-600 hover:bg-emerald-600 dark:hover:bg-emerald-500 text-white font-bold text-xs transition-all shadow-xs hover:shadow-md cursor-pointer flex items-center justify-center gap-1"
                      >
                        <Send className="w-3 h-3" />
                        Quick Apply
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* AI Matchmaker Quiz Modal */}
      {showMatchmakerQuiz && (
        <MatchmakerQuizModal
          onClose={() => setShowMatchmakerQuiz(false)}
          onComplete={() => {
            setShowMatchmakerQuiz(false);
          }}
        />
      )}
    </div>
  );
};

// 60-second AI Matchmaker Quiz Component
const MatchmakerQuizModal: React.FC<{
  onClose: () => void;
  onComplete: (answers: any) => void;
}> = ({ onClose, onComplete }) => {
  const { volunteerProfile, updateVolunteerProfile, triggerConfettiCelebration } = useApp();
  const [step, setStep] = useState(1);

  const [selectedInterests, setSelectedInterests] = useState<string[]>(volunteerProfile.interests);
  const [selectedDays, setSelectedDays] = useState<string[]>(volunteerProfile.availability.days);
  const [remotePref, setRemotePref] = useState(volunteerProfile.remotePreference);

  const toggleInterest = (interest: string) => {
    setSelectedInterests(prev =>
      prev.includes(interest) ? prev.filter(i => i !== interest) : [...prev, interest]
    );
  };

  const toggleDay = (day: any) => {
    setSelectedDays(prev =>
      prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]
    );
  };

  const finishQuiz = () => {
    updateVolunteerProfile({
      interests: selectedInterests,
      availability: {
        ...volunteerProfile.availability,
        days: selectedDays as any,
      },
      remotePreference: remotePref,
    });
    triggerConfettiCelebration();
    onComplete({});
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 dark:bg-black/75 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl max-w-lg w-full p-6 sm:p-8 border border-slate-100 dark:border-slate-800 relative">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300">
              <Sparkles className="w-5 h-5" />
            </span>
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">AI Compatibility Calibration</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Step {step} of 3 • Takes 30 seconds</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 text-sm">
            Cancel
          </button>
        </div>

        {step === 1 && (
          <div className="space-y-4">
            <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">
              Which causes resonate most with your heart and values?
            </h4>
            <div className="grid grid-cols-2 gap-2">
              {ALL_CAUSES_LIST.map(cause => {
                const active = selectedInterests.includes(cause);
                return (
                  <button
                    key={cause}
                    type="button"
                    onClick={() => toggleInterest(cause)}
                    className={`p-2.5 rounded-xl text-xs font-semibold text-left transition-all border ${
                      active
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-400 dark:border-emerald-600 ring-2 ring-emerald-500/20'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    {active ? '✓ ' : '+ '}
                    {cause}
                  </button>
                );
              })}
            </div>
            <button
              onClick={() => setStep(2)}
              className="w-full py-2.5 bg-slate-900 dark:bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-slate-800 dark:hover:bg-emerald-500 transition-colors mt-2"
            >
              Continue to Availability →
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">
              Which days are you typically available to serve?
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(day => {
                const active = selectedDays.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleDay(day)}
                    className={`p-2.5 rounded-xl text-xs font-semibold text-center transition-all border ${
                      active
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-400 dark:border-emerald-600 ring-2 ring-emerald-500/20'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setStep(1)}
                className="w-1/3 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold"
              >
                Back
              </button>
              <button
                onClick={() => setStep(3)}
                className="w-2/3 py-2.5 bg-slate-900 dark:bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-slate-800 dark:hover:bg-emerald-500 transition-colors"
              >
                Next: Location Preference →
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">
              How do you prefer to volunteer?
            </h4>
            <div className="space-y-2">
              {[
                { id: 'hybrid', label: 'Hybrid (Both in-person and remote opportunities)', desc: 'Maximum flexibility' },
                { id: 'in-person', label: 'In-Person Only', desc: 'Hands-on local service in your community' },
                { id: 'remote', label: '100% Remote / Virtual', desc: 'Digital volunteering from anywhere' },
              ].map(opt => (
                <button
                  key={opt.id}
                  onClick={() => setRemotePref(opt.id as any)}
                  className={`w-full p-3 rounded-xl text-left border transition-all ${
                    remotePref === opt.id
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 ring-2 ring-emerald-500/20'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                  }`}
                >
                  <div className="text-xs font-bold text-slate-900 dark:text-white">{opt.label}</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">{opt.desc}</div>
                </button>
              ))}
            </div>
            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setStep(2)}
                className="w-1/3 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold"
              >
                Back
              </button>
              <button
                onClick={finishQuiz}
                className="w-2/3 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl text-xs font-extrabold shadow-md hover:brightness-105"
              >
                ✨ Save & Recalculate AI Matches
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
