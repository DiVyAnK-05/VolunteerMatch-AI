import React, { useState } from 'react';
import {
  Star,
  MessageSquare,
  Plus,
  ShieldCheck
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const ReviewsView: React.FC = () => {
  const {
    reviews,
    addReview,
    ngos,
    applications,
    opportunities,
    selectedNGOId,
    userRole,
    volunteerProfile,
  } = useApp();

  const isNgo = userRole === 'ngo';
  const activeNGO = ngos.find(n => n.id === selectedNGOId) || ngos[0];

  // Build deduplicated volunteer list for NGO coordinators (this NGO's applicants first)
  const ngoOppIds = new Set(
    opportunities.filter(o => o.ngoId === activeNGO?.id).map(o => o.id)
  );
  const seenVolunteers = new Set<string>();
  const volunteerOptions: { name: string; email: string; opportunityTitle: string; isOwnApplicant: boolean }[] = [];

  for (const app of applications) {
    const isOwn = ngoOppIds.has(app.opportunityId);
    if (isOwn && !seenVolunteers.has(app.volunteerName)) {
      seenVolunteers.add(app.volunteerName);
      volunteerOptions.push({
        name: app.volunteerName,
        email: app.volunteerEmail,
        opportunityTitle: app.opportunityTitle,
        isOwnApplicant: true,
      });
    }
  }
  for (const app of applications) {
    if (!seenVolunteers.has(app.volunteerName)) {
      seenVolunteers.add(app.volunteerName);
      volunteerOptions.push({
        name: app.volunteerName,
        email: app.volunteerEmail,
        opportunityTitle: app.opportunityTitle,
        isOwnApplicant: false,
      });
    }
  }
  if (!seenVolunteers.has(volunteerProfile.name)) {
    volunteerOptions.push({
      name: volunteerProfile.name,
      email: volunteerProfile.email,
      opportunityTitle: 'Community Service Contribution',
      isOwnApplicant: false,
    });
  }

  const [filterType, setFilterType] = useState<'all' | 'ngo' | 'volunteer'>(isNgo ? 'ngo' : 'all');
  const [isWriteModalOpen, setIsWriteModalOpen] = useState(false);

  const defaultTarget = isNgo
    ? volunteerOptions[0]?.name || volunteerProfile.name
    : ngos[0]?.name || 'Partner NGO';

  // New review form
  const [targetName, setTargetName] = useState(defaultTarget);
  const [rating, setRating] = useState(5);
  const [selectedTags, setSelectedTags] = useState<string[]>(
    isNgo ? ['Super Punctual', 'Team Player'] : ['Inspiring Mission', 'Well Organized']
  );
  const [comment, setComment] = useState('');

  const openWriteModal = () => {
    setTargetName(defaultTarget);
    setSelectedTags(isNgo ? ['Super Punctual', 'Team Player'] : ['Inspiring Mission', 'Well Organized']);
    setIsWriteModalOpen(true);
  };

  const availableTags = isNgo
    ? [
        'Super Punctual',
        'Great Communicator',
        'Team Player',
        'Detail Oriented',
        'Patient Teacher',
        'Empathetic',
        'High Impact',
        'Safety First',
        'Leadership Skills',
        'Reliable Attendance',
      ]
    : [
        'Inspiring Mission',
        'Well Organized',
        'Safety First',
        'Great Communicator',
        'High Impact',
        'Empathetic',
        'Friendly Coordinators',
        'Clear Instructions',
      ];

  const toggleTag = (tag: string) => {
    setSelectedTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const handleCreateReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;

    if (isNgo && activeNGO) {
      const matchedVolunteer = volunteerOptions.find(v => v.name === targetName);
      addReview({
        opportunityId: 'opp-general',
        opportunityTitle: matchedVolunteer?.opportunityTitle || `Volunteer Service with ${activeNGO.name}`,
        fromType: 'ngo',
        fromName: activeNGO.name,
        fromAvatar: activeNGO.logo,
        toName: targetName,
        rating,
        tags: selectedTags,
        comment,
        verifiedParticipation: true,
      });
    } else {
      addReview({
        opportunityId: 'opp-general',
        opportunityTitle: `Community Service with ${targetName}`,
        fromType: 'volunteer',
        fromName: volunteerProfile.name,
        fromAvatar: volunteerProfile.avatar,
        toName: targetName,
        rating,
        tags: selectedTags,
        comment,
        verifiedParticipation: true,
      });
    }

    setComment('');
    setIsWriteModalOpen(false);
  };

  const filteredReviews = reviews.filter(r => {
    if (filterType === 'all') return true;
    return r.fromType === filterType;
  });

  return (
    <div className="space-y-6 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-emerald-200/80 dark:border-slate-800 shadow-xs">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-2 rounded-xl bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300">
              <MessageSquare className="w-5 h-5" />
            </span>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              Community Feedback & Endorsements
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Two-way verified testimonials between volunteers and non-profit coordinators.
          </p>
        </div>

        <button
          onClick={openWriteModal}
          className="px-4 py-2 bg-slate-900 dark:bg-emerald-600 hover:bg-emerald-600 dark:hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all shadow-xs hover:shadow-md flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{isNgo ? 'Endorse a Volunteer' : 'Write a Review'}</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 text-xs font-bold bg-slate-100 dark:bg-slate-800 p-1 rounded-xl w-fit flex-wrap">
        <button
          onClick={() => setFilterType('all')}
          className={`px-3 py-1.5 rounded-lg transition-all ${filterType === 'all' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
        >
          All Testimonials ({reviews.length})
        </button>
        <button
          onClick={() => setFilterType('ngo')}
          className={`px-3 py-1.5 rounded-lg transition-all ${filterType === 'ngo' ? 'bg-white dark:bg-slate-700 text-emerald-800 dark:text-emerald-300 shadow-xs' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
        >
          NGO Endorsements of Volunteers
        </button>
        <button
          onClick={() => setFilterType('volunteer')}
          className={`px-3 py-1.5 rounded-lg transition-all ${filterType === 'volunteer' ? 'bg-white dark:bg-slate-700 text-indigo-800 dark:text-indigo-300 shadow-xs' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
        >
          Volunteer Reviews of NGOs
        </button>
      </div>

      {/* Reviews Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredReviews.map(rev => (
          <div
            key={rev.id}
            className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4"
          >
            <div>
              {/* Header with from/to */}
              <div className="flex items-start justify-between gap-3 mb-2">
                <div className="flex items-center gap-2.5">
                  <img
                    src={rev.fromAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'}
                    alt={rev.fromName}
                    className="w-10 h-10 rounded-xl object-cover border border-slate-200 dark:border-slate-700"
                  />
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white leading-tight">
                      {rev.fromName}
                    </h4>
                    <span className="text-[10px] text-slate-400 dark:text-slate-500">
                      Reviewed: <strong className="text-slate-700 dark:text-slate-200">{rev.toName}</strong>
                    </span>
                  </div>
                </div>

                {/* Rating stars */}
                <div className="flex items-center gap-0.5 text-amber-400">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-3.5 h-3.5 ${i < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200 dark:text-slate-700'
                        }`}
                    />
                  ))}
                </div>
              </div>

              {/* Opportunity Context */}
              <div className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">
                {rev.opportunityTitle}
              </div>

              {/* Comment text */}
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed italic">
                "{rev.comment}"
              </p>

              {/* Endorsement Tags */}
              <div className="flex flex-wrap gap-1 mt-3">
                {rev.tags.map(t => (
                  <span
                    key={t}
                    className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200/60 dark:border-amber-800/60"
                  >
                    ✨ {t}
                  </span>
                ))}
              </div>
            </div>

            {/* Bottom Footer */}
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500">
              <span className="flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                Verified Service
              </span>
              <span>{rev.date}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Write Review Modal */}
      {isWriteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 dark:bg-black/75 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl max-w-md w-full p-6 border border-slate-100 dark:border-slate-800">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">
              {isNgo ? 'Endorse a Volunteer' : 'Write Feedback & Endorsement'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              {isNgo
                ? `Recognize a volunteer's contribution as ${activeNGO?.name || 'your NGO'}.`
                : 'Share your experience to recognize organization leadership and guide fellow volunteers.'}
            </p>

            <form onSubmit={handleCreateReview} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                  {isNgo ? 'Select Volunteer to Review' : 'Select Organization to Review'}
                </label>
                <select
                  value={targetName}
                  onChange={e => setTargetName(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500"
                >
                  {isNgo
                    ? volunteerOptions.map(v => (
                        <option key={v.name} value={v.name}>
                          {v.name} ({v.isOwnApplicant ? 'Your Volunteer' : v.email})
                        </option>
                      ))
                    : ngos.map(n => (
                        <option key={n.id} value={n.name}>
                          {n.name}
                        </option>
                      ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                  Overall Rating
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map(star => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="p-1 hover:scale-110 transition-transform"
                    >
                      <Star
                        className={`w-6 h-6 ${star <= rating
                          ? 'text-amber-400 fill-amber-400'
                          : 'text-slate-200 dark:text-slate-700'
                          }`}
                      />
                    </button>
                  ))}
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-200 ml-2">{rating} out of 5 stars</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                  Select Endorsement Tags
                </label>
                <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto p-1 bg-slate-50 dark:bg-slate-800/70 rounded-xl border border-slate-200 dark:border-slate-700">
                  {availableTags.map(tag => {
                    const active = selectedTags.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => toggleTag(tag)}
                        className={`text-[11px] px-2 py-0.5 rounded-md border transition-all ${active
                          ? 'bg-amber-500 text-white border-amber-500 font-bold'
                          : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                          }`}
                      >
                        {active ? '✓ ' : '+ '}
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                  Written Feedback
                </label>
                <textarea
                  rows={3}
                  required
                  value={comment}
                  onChange={e => setComment(e.target.value)}
                  placeholder={
                    isNgo
                      ? "Describe the volunteer's punctuality, teamwork, communication, and impact..."
                      : "Describe the organization's communication, project safety, and impact..."
                  }
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsWriteModalOpen(false)}
                  className="w-1/3 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-2/3 py-2.5 bg-slate-900 dark:bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-600 dark:hover:bg-emerald-500 transition-colors"
                >
                  Post Feedback
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
