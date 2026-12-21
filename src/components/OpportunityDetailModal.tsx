import React, { useState } from 'react';
import { 
  X, 
  Clock, 
  Calendar, 
  ShieldCheck, 
  CheckCircle, 
  Send, 
  Award
} from 'lucide-react';
import { Opportunity } from '../types';
import { useApp } from '../context/AppContext';
import { AICompatibilityBadge } from './AICompatibilityBadge';
import { calculateCompatibilityScore } from '../utils/aiMatcher';

interface Props {
  opportunity: Opportunity;
  onClose: () => void;
}

export const OpportunityDetailModal: React.FC<Props> = ({ opportunity, onClose }) => {
  const { volunteerProfile, applyToOpportunity, applications } = useApp();
  const breakdown = calculateCompatibilityScore(volunteerProfile, opportunity);

  const [selectedShiftId, setSelectedShiftId] = useState<string>(
    opportunity.shifts[0]?.id || ''
  );
  const [personalNote, setPersonalNote] = useState<string>(
    `Hi ${opportunity.ngoName} team! I'm excited about this opportunity. I have experience in ${volunteerProfile.skills.slice(0, 2).join(' & ')} and would love to contribute to your ${opportunity.category} mission.`
  );

  const isApplied = applications.some(
    a => a.opportunityId === opportunity.id && a.volunteerId === volunteerProfile.id
  );

  const handleSubmitApplication = (e: React.FormEvent) => {
    e.preventDefault();
    const success = applyToOpportunity(opportunity.id, personalNote, selectedShiftId);
    if (success) {
      onClose();
    }
  };

  const spotsLeft = opportunity.spotsTotal - opportunity.spotsFilled;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/70 dark:bg-black/75 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl max-w-3xl w-full max-h-[92vh] overflow-y-auto border border-slate-100 dark:border-slate-800 relative flex flex-col">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2 text-slate-700 dark:text-slate-200 bg-white/80 dark:bg-slate-900/80 hover:bg-white dark:hover:bg-slate-800 rounded-full shadow-md backdrop-blur-xs transition-all hover:scale-105"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Hero Banner */}
        <div className="relative h-56 sm:h-64 w-full bg-slate-900 shrink-0">
          <img
            src={opportunity.bannerImage || opportunity.ngoLogo}
            alt={opportunity.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />

          {/* Banner Overlays */}
          <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-white/90 text-slate-900">
                  {opportunity.category}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500 text-white">
                  {opportunity.locationType.toUpperCase()}
                </span>
                {opportunity.urgency === 'Immediate Emergency' && (
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-rose-600 text-white animate-pulse">
                    CRITICAL NEED
                  </span>
                )}
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-white leading-tight drop-shadow-md">
                {opportunity.title}
              </h2>
            </div>

            <div className="shrink-0 hidden sm:block">
              <AICompatibilityBadge breakdown={breakdown} size="lg" />
            </div>
          </div>
        </div>

        {/* Modal Content */}
        <div className="p-6 sm:p-8 space-y-6 flex-1">
          {/* Mobile AI Badge view */}
          <div className="sm:hidden flex items-center justify-between p-3 bg-emerald-50 dark:bg-emerald-950/50 rounded-xl border border-emerald-100 dark:border-emerald-900">
            <span className="text-xs font-bold text-emerald-900 dark:text-emerald-300">Compatibility Score:</span>
            <AICompatibilityBadge breakdown={breakdown} size="sm" />
          </div>

          {/* NGO Profile Strip */}
          <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/70 rounded-2xl border border-slate-100 dark:border-slate-700/70">
            <div className="flex items-center gap-3">
              <img
                src={opportunity.ngoLogo}
                alt={opportunity.ngoName}
                className="w-12 h-12 rounded-xl object-cover border border-slate-200 dark:border-slate-700 bg-white"
              />
              <div>
                <div className="flex items-center gap-1.5 font-bold text-slate-900 dark:text-white text-sm">
                  <span>{opportunity.ngoName}</span>
                  {opportunity.ngoVerified && (
                    <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 fill-emerald-600 dark:fill-emerald-400" />
                  )}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Official Non-Profit Organization</p>
              </div>
            </div>

            <div className="text-right text-xs text-slate-500 dark:text-slate-400">
              <div className="font-semibold text-slate-700 dark:text-slate-200">{spotsLeft} of {opportunity.spotsTotal} spots open</div>
              <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">Active Recruiting</div>
            </div>
          </div>

          {/* Impact Perk Alert */}
          <div className="flex items-start gap-3 p-4 bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950/60 dark:to-teal-950/60 rounded-2xl border border-emerald-200 dark:border-emerald-800/70">
            <Award className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-900 dark:text-emerald-300">Direct Impact Metric</h4>
              <p className="text-xs text-emerald-800 dark:text-emerald-200 font-medium mt-0.5">{opportunity.impactPerk}</p>
            </div>
          </div>

          {/* Description */}
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-2">About This Opportunity</h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{opportunity.description}</p>
          </div>

          {/* Skills Breakdown */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-slate-50 dark:bg-slate-800/70 p-4 rounded-2xl border border-slate-100 dark:border-slate-700/70">
              <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider mb-2">
                Required Skills
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {opportunity.requiredSkills.map(skill => {
                  const has = volunteerProfile.skills.some(vs =>
                    vs.toLowerCase().includes(skill.toLowerCase()) || skill.toLowerCase().includes(vs.toLowerCase())
                  );
                  return (
                    <span
                      key={skill}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold ${
                        has
                          ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700/60'
                          : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      {has ? <CheckCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> : '•'}
                      {skill} {has && '(You have this)'}
                    </span>
                  );
                })}
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/70 p-4 rounded-2xl border border-slate-100 dark:border-slate-700/70">
              <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider mb-2">
                Experience & Commitment
              </h4>
              <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5">
                <li>• Level: <strong className="text-slate-800 dark:text-white">{opportunity.requiredExperience}</strong></li>
                <li>• Time: <strong className="text-slate-800 dark:text-white">{opportunity.timeCommitment}</strong></li>
                <li>• Location: <strong className="text-slate-800 dark:text-white">{opportunity.address || opportunity.location}</strong></li>
              </ul>
            </div>
          </div>

          {/* Prerequisites */}
          {opportunity.prerequisites && opportunity.prerequisites.length > 0 && (
            <div>
              <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider mb-2">
                Prerequisites & Preparation
              </h4>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600 dark:text-slate-300">
                {opportunity.prerequisites.map((p, i) => (
                  <li key={i} className="flex items-center gap-2 bg-slate-50 dark:bg-slate-800/70 p-2.5 rounded-xl border border-slate-100 dark:border-slate-700/70">
                    <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Shifts Selection & Application Section */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-3">
              Select Your Shift
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
              {opportunity.shifts.map(shift => {
                const isSelected = selectedShiftId === shift.id;
                return (
                  <label
                    key={shift.id}
                    onClick={() => setSelectedShiftId(shift.id)}
                    className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between ${
                      isSelected
                        ? 'bg-emerald-50/80 dark:bg-emerald-950/40 border-emerald-500 ring-2 ring-emerald-500/20 shadow-xs'
                        : 'bg-white dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                          {shift.dayOfWeek}, {shift.date}
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                          {shift.enrolled}/{shift.capacity} Filled
                        </span>
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-300 flex items-center gap-1 mb-2">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        {shift.startTime} – {shift.endTime}
                      </div>
                    </div>
                    {shift.notes && (
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 italic border-t border-slate-100 dark:border-slate-700/70 pt-1.5 mt-1">
                        {shift.notes}
                      </p>
                    )}
                  </label>
                );
              })}
            </div>

            {/* Note & Submit Form */}
            {isApplied ? (
              <div className="p-4 bg-emerald-50 dark:bg-emerald-950/50 rounded-2xl border border-emerald-200 dark:border-emerald-800 text-center space-y-2">
                <CheckCircle className="w-8 h-8 text-emerald-600 dark:text-emerald-400 mx-auto" />
                <h4 className="text-sm font-bold text-emerald-950 dark:text-emerald-200">Application Confirmed & Shift Scheduled!</h4>
                <p className="text-xs text-emerald-800 dark:text-emerald-300">
                  You are registered for this opportunity. Find your shift in the <strong>My Schedule</strong> tab.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmitApplication} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    Introduction Note to {opportunity.ngoName}
                  </label>
                  <textarea
                    rows={2}
                    value={personalNote}
                    onChange={e => setPersonalNote(e.target.value)}
                    className="w-full text-xs p-3 rounded-xl border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500"
                    placeholder="Tell the organizer why you'd like to join..."
                  />
                </div>

                <div className="flex items-center justify-between gap-4">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Applying as <strong className="text-slate-800 dark:text-slate-200">{volunteerProfile.name}</strong> ({volunteerProfile.email})
                  </div>

                  <button
                    type="submit"
                    className="px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-extrabold text-xs sm:text-sm rounded-xl shadow-md transition-all active:scale-95 flex items-center gap-2 cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    Confirm & Add to Schedule
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
