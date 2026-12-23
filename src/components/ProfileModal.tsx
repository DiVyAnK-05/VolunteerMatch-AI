import React, { useState } from 'react';
import { 
  X, 
  Sparkles, 
  Sliders,
  Building2,
  ShieldCheck,
  MapPin,
  Mail,
  Phone,
  Globe,
  Star,
  Calendar,
  FileText,
  Upload,
  Download
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ALL_SKILLS_LIST, ALL_CAUSES_LIST } from '../data/seedData';
import { DayOfWeek, TimeSlot, ExperienceLevel } from '../types';

interface Props {
  onClose: () => void;
}

export const ProfileModal: React.FC<Props> = ({ onClose }) => {
  const {
    userRole,
    currentUser,
    ngos,
    selectedNGOId,
    setSelectedNGOId,
    opportunities,
    applications,
    setActiveTab,
    volunteerProfile,
    updateVolunteerProfile,
    triggerConfettiCelebration,
  } = useApp();

  const [name, setName] = useState(volunteerProfile.name);
  const [email, setEmail] = useState(volunteerProfile.email);
  const [phone, setPhone] = useState(volunteerProfile.phone || '');
  const [resumeFileName, setResumeFileName] = useState(volunteerProfile.resumeFileName || '');
  const [resumeFileSize, setResumeFileSize] = useState(volunteerProfile.resumeFileSize || 0);
  const [resumeDataUrl, setResumeDataUrl] = useState(volunteerProfile.resumeDataUrl || '');
  const [resumeError, setResumeError] = useState<string | null>(null);
  const [bio, setBio] = useState(volunteerProfile.bio);
  const [location, setLocation] = useState(volunteerProfile.location);
  const [remotePref, setRemotePref] = useState(volunteerProfile.remotePreference);
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>(volunteerProfile.experienceLevel);
  const [hoursPerWeek, setHoursPerWeek] = useState(volunteerProfile.availability.hoursPerWeek);

  const [selectedSkills, setSelectedSkills] = useState<string[]>(volunteerProfile.skills);
  const [newCustomSkill, setNewCustomSkill] = useState('');
  const [selectedInterests, setSelectedInterests] = useState<string[]>(volunteerProfile.interests);
  const [selectedDays, setSelectedDays] = useState<DayOfWeek[]>(volunteerProfile.availability.days);
  const [selectedSlots, setSelectedSlots] = useState<TimeSlot[]>(volunteerProfile.availability.timeSlots);

  const daysList: DayOfWeek[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const slotsList: TimeSlot[] = ['Morning', 'Afternoon', 'Evening', 'Flexible'];

  const toggleSkill = (skill: string) => {
    setSelectedSkills(prev =>
      prev.includes(skill) ? prev.filter(s => s !== skill) : [...prev, skill]
    );
  };

  const handleAddCustomSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustomSkill.trim()) return;
    if (!selectedSkills.includes(newCustomSkill.trim())) {
      setSelectedSkills(prev => [...prev, newCustomSkill.trim()]);
    }
    setNewCustomSkill('');
  };

  const toggleInterest = (cause: string) => {
    setSelectedInterests(prev =>
      prev.includes(cause) ? prev.filter(c => c !== cause) : [...prev, cause]
    );
  };

  const toggleDay = (day: DayOfWeek) => {
    setSelectedDays(prev =>
      prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]
    );
  };

  const toggleSlot = (slot: TimeSlot) => {
    setSelectedSlots(prev =>
      prev.includes(slot) ? prev.filter(s => s !== slot) : [...prev, slot]
    );
  };

  const handleResumeUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setResumeError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1.5 * 1024 * 1024) {
      setResumeError('Resume file must be under 1.5 MB.');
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

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateVolunteerProfile({
      name,
      email,
      phone,
      bio,
      location,
      remotePreference: remotePref,
      experienceLevel,
      skills: selectedSkills,
      interests: selectedInterests,
      resumeFileName: resumeFileName || undefined,
      resumeFileSize: resumeFileSize || undefined,
      resumeDataUrl: resumeDataUrl || undefined,
      resumeUploadedAt: resumeFileName ? new Date().toISOString().split('T')[0] : undefined,
      availability: {
        days: selectedDays,
        timeSlots: selectedSlots,
        hoursPerWeek: Number(hoursPerWeek),
      },
    });
    triggerConfettiCelebration();
    onClose();
  };

  const activeNGO = ngos.find(n => n.id === selectedNGOId) || ngos[0];

  if (userRole === 'admin') {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/70 dark:bg-black/75 backdrop-blur-xs animate-in fade-in duration-200">
        <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl max-w-md w-full border border-slate-100 dark:border-slate-800 p-6 sm:p-7 relative space-y-5">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile modal"
            className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3 pr-8">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-md shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Platform Admin</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {currentUser?.role === 'admin' ? currentUser.email : 'admin@volunteermatch.ai'}
              </p>
            </div>
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            Full governance access to verify NGO Darpan/12A/FCRA registrations, monitor active organizations, inspect volunteer assignments, and resolve complaints.
          </p>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold cursor-pointer"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('admin');
                onClose();
              }}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-xs font-bold shadow-xs cursor-pointer"
            >
              Open Admin Portal
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (userRole === 'ngo' && activeNGO) {
    const ngoOpps = opportunities.filter(o => o.ngoId === activeNGO.id);
    const ngoApps = applications.filter(a => ngoOpps.some(o => o.id === a.opportunityId));

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/70 dark:bg-black/75 backdrop-blur-xs animate-in fade-in duration-200">
        <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl max-w-2xl w-full max-h-[92vh] overflow-y-auto border border-slate-100 dark:border-slate-800 p-6 sm:p-8 relative">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile modal"
            className="absolute top-5 right-5 p-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Header */}
          <div className="flex items-center gap-3.5 mb-6 pr-8">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-md shrink-0">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">NGO Coordinator Profile</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Organization identity, coordinator account, and verification credentials.
              </p>
            </div>
          </div>

          {/* Organization Selector */}
          <div className="mb-5">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              Active Organization
            </label>
            <select
              value={activeNGO.id}
              onChange={e => setSelectedNGOId(e.target.value)}
              className="w-full text-xs font-semibold px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500"
            >
              {ngos.map(ngo => (
                <option key={ngo.id} value={ngo.id}>
                  {ngo.name} ({ngo.location})
                </option>
              ))}
            </select>
          </div>

          {/* Organization Card */}
          <div className="rounded-2xl border border-emerald-200 dark:border-slate-700 bg-emerald-50/50 dark:bg-slate-800/70 p-4 sm:p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <img
                src={activeNGO.logo}
                alt={activeNGO.name}
                className="w-16 h-16 rounded-2xl object-cover border-2 border-emerald-300 dark:border-slate-600 shrink-0"
              />
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white">{activeNGO.name}</h3>
                  {activeNGO.verified ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-white dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                      <ShieldCheck className="w-3 h-3" />
                      Verified NGO
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                      Pending Verification
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3 text-[11px] text-slate-600 dark:text-slate-300 flex-wrap">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                    {activeNGO.location}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                    Founded {activeNGO.foundedYear}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Star className="w-3 h-3 text-amber-500 fill-amber-400" />
                    {activeNGO.rating} ({activeNGO.reviewsCount})
                  </span>
                </div>
              </div>
            </div>

            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
              {activeNGO.mission}
            </p>

            {/* Quick Stats */}
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="bg-white dark:bg-slate-900 rounded-xl p-2.5 border border-emerald-100 dark:border-slate-700">
                <div className="text-base font-black text-emerald-600 dark:text-emerald-400">{ngoOpps.length}</div>
                <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">Open Roles</div>
              </div>
              <div className="bg-white dark:bg-slate-900 rounded-xl p-2.5 border border-emerald-100 dark:border-slate-700">
                <div className="text-base font-black text-slate-900 dark:text-white">{ngoApps.length}</div>
                <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">Applications</div>
              </div>
              <div className="bg-white dark:bg-slate-900 rounded-xl p-2.5 border border-emerald-100 dark:border-slate-700">
                <div className="text-xs font-extrabold text-slate-900 dark:text-white truncate">{activeNGO.category}</div>
                <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">Focus Area</div>
              </div>
            </div>
          </div>

          {/* Coordinator & Registration Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-5 text-xs">
            <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/40 space-y-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Signed-In Coordinator</div>
              <div className="font-bold text-slate-900 dark:text-white truncate">
                {currentUser?.role === 'ngo' ? currentUser.name : `${activeNGO.name} Coordinator`}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {currentUser?.role === 'ngo' ? currentUser.email : activeNGO.contactEmail}
              </div>
            </div>

            <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/40 space-y-1.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Registration &amp; Compliance IDs</div>
              <div className="text-[11px] font-mono font-bold text-slate-900 dark:text-white truncate">
                Darpan: {activeNGO.darpanId || 'Not provided'}
              </div>
              <div className="text-[11px] font-mono text-slate-700 dark:text-slate-300 truncate">
                12A: {activeNGO.registration12A || activeNGO.taxExemption || 'Not provided'}
              </div>
              {activeNGO.fcraRegistrationNo && (
                <div className="text-[11px] font-mono text-slate-700 dark:text-slate-300 truncate">
                  FCRA: {activeNGO.fcraRegistrationNo}
                </div>
              )}
              <div className="flex items-center gap-3 pt-1 text-[10px] font-semibold">
                <a
                  href="https://ngodarpan.gov.in/"
                  target="_blank"
                  rel="noreferrer"
                  className="text-emerald-700 dark:text-emerald-400 hover:underline"
                >
                  Check Darpan ↗
                </a>
                <a
                  href="https://fcraonline.nic.in/"
                  target="_blank"
                  rel="noreferrer"
                  className="text-emerald-700 dark:text-emerald-400 hover:underline"
                >
                  Check FCRA ↗
                </a>
              </div>
            </div>
          </div>

          {/* Contact Details */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mt-3 text-[11px] text-slate-600 dark:text-slate-300">
            <div className="flex items-center gap-1.5 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 min-w-0">
              <Mail className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span className="truncate">{activeNGO.contactEmail}</span>
            </div>
            <div className="flex items-center gap-1.5 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 min-w-0">
              <Phone className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span className="truncate">{activeNGO.phone}</span>
            </div>
            <a
              href={activeNGO.website}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 hover:border-emerald-400 min-w-0"
            >
              <Globe className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span className="truncate hover:underline">{activeNGO.website.replace(/^https?:\/\//, '')}</span>
            </a>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2 mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('ngo-hub');
                onClose();
              }}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-xs font-bold hover:brightness-105 shadow-xs cursor-pointer"
            >
              Open NGO Hub
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/70 dark:bg-black/75 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl max-w-2xl w-full max-h-[92vh] overflow-y-auto border border-slate-100 dark:border-slate-800 p-6 sm:p-8 relative">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3.5 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-md">
            <Sliders className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Volunteer Profile & AI Preferences</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Changes instantly update compatibility scores and recommendation rankings across the platform.
            </p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-6">
          {/* Identity & Basic Info */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Personal Information</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Phone Number</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  placeholder="e.g. +91 98765 43210"
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Resume (PDF / DOC)</label>
                {resumeFileName ? (
                  <div className="flex items-center justify-between gap-2 p-2 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/40 text-xs">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <FileText className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <span className="truncate font-semibold text-slate-800 dark:text-slate-100" title={resumeFileName}>
                        {resumeFileName}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {resumeDataUrl && (
                        <a
                          href={resumeDataUrl}
                          download={resumeFileName}
                          title="Download resume"
                          className="p-1 rounded-lg text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setResumeFileName('');
                          setResumeFileSize(0);
                          setResumeDataUrl('');
                        }}
                        title="Remove resume"
                        className="p-1 rounded-lg text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <label className="flex items-center justify-center gap-1.5 p-2.5 rounded-xl border border-dashed border-emerald-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-slate-700/80 text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer">
                    <Upload className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>Upload Resume</span>
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={handleResumeUpload}
                      className="hidden"
                    />
                  </label>
                )}
                {resumeError && (
                  <p className="text-[10px] text-rose-600 dark:text-rose-400 mt-1">{resumeError}</p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Short Bio & Mission</label>
              <textarea
                rows={2}
                value={bio}
                onChange={e => setBio(e.target.value)}
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Location (City, State)</label>
                <input
                  type="text"
                  value={location}
                  onChange={e => setLocation(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Service Format</label>
                <select
                  value={remotePref}
                  onChange={e => setRemotePref(e.target.value as any)}
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="hybrid">Hybrid (Both)</option>
                  <option value="in-person">In-Person Only</option>
                  <option value="remote">100% Remote Only</option>
                  <option value="any">Any Format</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Experience Level</label>
                <select
                  value={experienceLevel}
                  onChange={e => setExperienceLevel(e.target.value as ExperienceLevel)}
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="Beginner">Beginner (1st time)</option>
                  <option value="Intermediate">Intermediate (1-2 yrs)</option>
                  <option value="Advanced">Advanced (3+ yrs)</option>
                  <option value="Expert">Expert / Team Lead</option>
                </select>
              </div>
            </div>
          </div>

          {/* Skills Tag Cloud */}
          <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Skills & Talents ({selectedSkills.length} selected)
              </h3>
              <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">35% of AI score</span>
            </div>

            <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto p-1 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-100 dark:border-slate-700/70">
              {ALL_SKILLS_LIST.map(skill => {
                const active = selectedSkills.includes(skill);
                return (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => toggleSkill(skill)}
                    className={`text-xs px-2.5 py-1 rounded-lg border font-medium transition-all ${
                      active
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                        : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    {active ? '✓ ' : '+ '}
                    {skill}
                  </button>
                );
              })}
            </div>

            {/* Custom skill input */}
            <div className="flex gap-2 pt-1">
              <input
                type="text"
                placeholder="Add other skill (e.g. CPR Certified, Video Editing)..."
                value={newCustomSkill}
                onChange={e => setNewCustomSkill(e.target.value)}
                className="flex-1 text-xs p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500"
              />
              <button
                type="button"
                onClick={handleAddCustomSkill}
                className="px-3 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold"
              >
                + Add
              </button>
            </div>
          </div>

          {/* Causes & Passions */}
          <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Causes & Passions ({selectedInterests.length} selected)
              </h3>
              <span className="text-[11px] text-teal-600 dark:text-teal-400 font-semibold">25% of AI score</span>
            </div>

            <div className="flex flex-wrap gap-1.5 p-1 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-100 dark:border-slate-700/70">
              {ALL_CAUSES_LIST.map(cause => {
                const active = selectedInterests.includes(cause);
                return (
                  <button
                    key={cause}
                    type="button"
                    onClick={() => toggleInterest(cause)}
                    className={`text-xs px-2.5 py-1 rounded-lg border font-medium transition-all ${
                      active
                        ? 'bg-teal-600 text-white border-teal-600 shadow-xs'
                        : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    {active ? '✓ ' : '+ '}
                    {cause}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Availability Matrix */}
          <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Availability & Commitment
              </h3>
              <span className="text-[11px] text-indigo-600 dark:text-indigo-400 font-semibold">20% of AI score</span>
            </div>

            {/* Available Days */}
            <div>
              <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300 block mb-1">Available Days:</span>
              <div className="flex flex-wrap gap-1.5">
                {daysList.map(day => {
                  const active = selectedDays.includes(day);
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => toggleDay(day)}
                      className={`text-xs px-2.5 py-1 rounded-lg border font-semibold transition-all ${
                        active
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {day.slice(0, 3)}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Time Slots & Weekly Hours */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300 block mb-1">Preferred Time Slots:</span>
                <div className="flex flex-wrap gap-1.5">
                  {slotsList.map(slot => {
                    const active = selectedSlots.includes(slot);
                    return (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => toggleSlot(slot)}
                        className={`text-xs px-2.5 py-1 rounded-lg border font-semibold transition-all ${
                          active
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300 block mb-1">Target Hours / Week:</span>
                <input
                  type="number"
                  min="1"
                  max="40"
                  value={hoursPerWeek}
                  onChange={e => setHoursPerWeek(Number(e.target.value))}
                  className="w-full text-xs p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex gap-2 pt-4 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="w-1/3 py-3 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold hover:bg-slate-200 dark:hover:bg-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="w-2/3 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl text-xs font-extrabold shadow-md transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              Save & Recalculate AI Matches
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
