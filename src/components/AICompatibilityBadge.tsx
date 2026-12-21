import React, { useState } from 'react';
import { Sparkles, Check, AlertTriangle, ArrowUpRight, X } from 'lucide-react';
import { CompatibilityScoreBreakdown } from '../types';

interface Props {
  breakdown: CompatibilityScoreBreakdown;
  size?: 'sm' | 'md' | 'lg';
  showDetailsButton?: boolean;
}

export const AICompatibilityBadge: React.FC<Props> = ({
  breakdown,
  size = 'md',
  showDetailsButton = true,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const { overallScore } = breakdown;

  const getScoreColor = (score: number) => {
    if (score >= 90) return { bg: 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700/60', ring: 'ring-emerald-500', bar: 'bg-emerald-500' };
    if (score >= 75) return { bg: 'bg-teal-50 dark:bg-teal-950/70 text-teal-700 dark:text-teal-300 border-teal-300 dark:border-teal-700/60', ring: 'ring-teal-500', bar: 'bg-teal-500' };
    if (score >= 60) return { bg: 'bg-amber-50 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-700/60', ring: 'ring-amber-500', bar: 'bg-amber-500' };
    return { bg: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700', ring: 'ring-slate-400', bar: 'bg-slate-400' };
  };

  const colors = getScoreColor(overallScore);

  return (
    <>
      <button
        type="button"
        onClick={() => setModalOpen(true)}
        className={`inline-flex items-center gap-1.5 font-bold rounded-full border shadow-xs transition-all hover:scale-105 active:scale-95 cursor-pointer ${colors.bg} ${
          size === 'sm' ? 'px-2 py-0.5 text-xs' : size === 'lg' ? 'px-4 py-1.5 text-base' : 'px-3 py-1 text-sm'
        }`}
        title="Click to view AI Compatibility Breakdown"
      >
        <Sparkles className={`${size === 'sm' ? 'w-3 h-3' : 'w-4 h-4'} text-emerald-600 animate-pulse`} />
        <span>{overallScore}% Match</span>
        {showDetailsButton && (
          <span className="text-[10px] font-semibold opacity-75 underline ml-0.5">Why?</span>
        )}
      </button>

      {/* AI Breakdown Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 dark:bg-black/70 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto border border-slate-100 dark:border-slate-800 p-6 relative">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header */}
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-md">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">AI Compatibility Analysis</h3>
                  <span className={`px-2.5 py-0.5 text-xs font-extrabold rounded-full ${colors.bg}`}>
                    {overallScore}% FIT
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Evaluated in real-time based on your profile & availability</p>
              </div>
            </div>

            {/* Dimensional Scores Progress */}
            <div className="bg-slate-50 dark:bg-slate-800/70 rounded-xl p-4 border border-slate-100 dark:border-slate-700/70 mb-5 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Criteria Breakdown</h4>
              
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                  <span>Skills Synergy (35% weight)</span>
                  <span>{breakdown.skillsScore}%</span>
                </div>
                <div className="h-2 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full transition-all duration-500" style={{ width: `${breakdown.skillsScore}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                  <span>Cause & Interest Alignment (25% weight)</span>
                  <span>{breakdown.interestsScore}%</span>
                </div>
                <div className="h-2 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div className="h-full bg-teal-500 rounded-full transition-all duration-500" style={{ width: `${breakdown.interestsScore}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                  <span>Schedule & Availability Match (20% weight)</span>
                  <span>{breakdown.availabilityScore}%</span>
                </div>
                <div className="h-2 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div className="h-full bg-indigo-500 rounded-full transition-all duration-500" style={{ width: `${breakdown.availabilityScore}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                  <span>Experience Level Fit (10% weight)</span>
                  <span>{breakdown.experienceScore}%</span>
                </div>
                <div className="h-2 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div className="h-full bg-amber-500 rounded-full transition-all duration-500" style={{ width: `${breakdown.experienceScore}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                  <span>Location & Remote Flexibility (10% weight)</span>
                  <span>{breakdown.locationScore}%</span>
                </div>
                <div className="h-2 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div className="h-full bg-sky-500 rounded-full transition-all duration-500" style={{ width: `${breakdown.locationScore}%` }} />
                </div>
              </div>
            </div>

            {/* Matched vs Missing Skills */}
            <div className="mb-5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">Skill Matches</h4>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {breakdown.matchedSkills.length > 0 ? (
                  breakdown.matchedSkills.map(skill => (
                    <span key={skill} className="inline-flex items-center gap-1 text-xs px-2.5 py-1 bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 rounded-lg font-medium">
                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      {skill}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-slate-400 dark:text-slate-500 italic">No direct required skills overlap yet</span>
                )}
              </div>

              {breakdown.missingSkills.length > 0 && (
                <div>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 block mb-1">Helpful skills you can learn on the job:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {breakdown.missingSkills.map(skill => (
                      <span key={skill} className="inline-flex items-center gap-1 text-xs px-2.5 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-lg">
                        <ArrowUpRight className="w-3 h-3 text-slate-400" />
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* AI Highlights */}
            {breakdown.matchHighlights.length > 0 && (
              <div className="mb-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 mb-2 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  Why This Opportunity Fits You
                </h4>
                <ul className="space-y-1.5">
                  {breakdown.matchHighlights.map((hl, idx) => (
                    <li key={idx} className="text-xs text-slate-700 dark:text-slate-200 flex items-start gap-2 bg-emerald-50/50 dark:bg-emerald-950/40 p-2 rounded-lg border border-emerald-100 dark:border-emerald-900/60">
                      <span className="text-emerald-500 font-bold">•</span>
                      <span>{hl}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Growth Potential */}
            {breakdown.growthOpportunities.length > 0 && (
              <div className="mb-5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-400 mb-2 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400" />
                  Impact & Growth Opportunities
                </h4>
                <ul className="space-y-1.5">
                  {breakdown.growthOpportunities.map((go, idx) => (
                    <li key={idx} className="text-xs text-slate-700 dark:text-slate-200 flex items-start gap-2 bg-indigo-50/50 dark:bg-indigo-950/40 p-2 rounded-lg border border-indigo-100 dark:border-indigo-900/60">
                      <span className="text-indigo-500 font-bold">•</span>
                      <span>{go}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <button
              onClick={() => setModalOpen(false)}
              className="w-full py-2.5 bg-slate-900 dark:bg-emerald-600 text-white rounded-xl font-medium text-sm hover:bg-slate-800 dark:hover:bg-emerald-500 transition-colors"
            >
              Close Analysis
            </button>
          </div>
        </div>
      )}
    </>
  );
};
