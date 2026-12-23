import React, { useMemo, useState } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  Building2,
  Users,
  MessageSquareWarning,
  BarChart3,
  CheckCircle2,
  Clock,
  Search,
  Download,
  ExternalLink,
  AlertTriangle,
  Star,
  FileText,
  Activity,
  RotateCcw,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ComplaintStatus } from '../types';

type AdminSubTab = 'overview' | 'ngos' | 'volunteers' | 'complaints';

function csvEscape(value: unknown): string {
  const str = String(value ?? '');
  if (/[",\n]/.test(str)) {
    return `"${str.replaceAll('"', '""')}"`;
  }
  return str;
}

export const AdminPortalView: React.FC = () => {
  const {
    ngos,
    opportunities,
    applications,
    participationHistory,
    reviews,
    complaints,
    volunteerProfile,
    backendConnected,
    toggleNGOVerification,
    updateComplaintStatus,
    resetToDemoData,
    addToast,
  } = useApp();

  const [subTab, setSubTab] = useState<AdminSubTab>('overview');
  const [ngoFilter, setNgoFilter] = useState<'all' | 'pending' | 'verified'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [complaintFilter, setComplaintFilter] = useState<'all' | ComplaintStatus>('all');
  const [draftNotes, setDraftNotes] = useState<Record<string, string>>({});

  // Compute NGO Activity Leaderboard
  const ngoMetrics = useMemo(() => {
    return ngos
      .map(ngo => {
        const oppList = opportunities.filter(o => o.ngoId === ngo.id);
        const appList = applications.filter(a => oppList.some(o => o.id === a.opportunityId));
        const acceptedCount = appList.filter(a => a.status === 'accepted').length;
        const verifiedHours = participationHistory
          .filter(h => h.ngoName === ngo.name || oppList.some(o => o.id === h.opportunityId))
          .reduce((sum, h) => sum + Number(h.hoursLogged || 0), 0);
        const reviewCount = reviews.filter(r => r.toName === ngo.name).length;
        const spotsFilled = oppList.reduce((sum, o) => sum + o.spotsFilled, 0);
        const activityScore =
          oppList.length * 25 +
          appList.length * 15 +
          Math.round(verifiedHours * 2) +
          spotsFilled * 3 +
          reviewCount * 10;

        return {
          ngo,
          openRoles: oppList.length,
          applicationsCount: appList.length,
          acceptedCount,
          verifiedHours: Number(verifiedHours.toFixed(1)),
          reviewCount,
          spotsFilled,
          activityScore,
        };
      })
      .sort((a, b) => b.activityScore - a.activityScore);
  }, [ngos, opportunities, applications, participationHistory, reviews]);

  const maxActivity = Math.max(1, ngoMetrics[0]?.activityScore || 1);
  const verifiedNgoCount = ngos.filter(n => n.verified).length;
  const pendingNgoCount = ngos.length - verifiedNgoCount;
  const openComplaintsCount = complaints.filter(c => c.status !== 'resolved').length;
  const uniqueVolunteers = useMemo(() => {
    const names = new Set(applications.map(a => a.volunteerEmail || a.volunteerName));
    names.add(volunteerProfile.email);
    return names.size;
  }, [applications, volunteerProfile.email]);

  const filteredNgos = useMemo(() => {
    return ngoMetrics.filter(m => {
      if (ngoFilter === 'verified' && !m.ngo.verified) return false;
      if (ngoFilter === 'pending' && m.ngo.verified) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        m.ngo.name.toLowerCase().includes(q) ||
        m.ngo.category.toLowerCase().includes(q) ||
        (m.ngo.darpanId || '').toLowerCase().includes(q)
      );
    });
  }, [ngoMetrics, ngoFilter, searchQuery]);

  const volunteerAssignments = useMemo(() => {
    return applications
      .map(app => {
        const opp = opportunities.find(o => o.id === app.opportunityId);
        return {
          app,
          opp,
          ngoName: opp?.ngoName || 'Partner NGO',
          ngoCategory: opp?.category || 'Community Impact',
          location: opp?.location || 'Delhi NCR',
          isCurrentVolunteer: app.volunteerEmail === volunteerProfile.email,
        };
      })
      .filter(item => {
        if (!searchQuery.trim()) return true;
        const q = searchQuery.toLowerCase();
        return (
          item.app.volunteerName.toLowerCase().includes(q) ||
          item.app.volunteerEmail.toLowerCase().includes(q) ||
          item.ngoName.toLowerCase().includes(q) ||
          item.app.opportunityTitle.toLowerCase().includes(q)
        );
      });
  }, [applications, opportunities, searchQuery, volunteerProfile.email]);

  const filteredComplaints = useMemo(() => {
    return complaints.filter(c => {
      if (complaintFilter !== 'all' && c.status !== complaintFilter) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        c.subject.toLowerCase().includes(q) ||
        c.raisedByName.toLowerCase().includes(q) ||
        c.againstName.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q)
      );
    });
  }, [complaints, complaintFilter, searchQuery]);

  const handleExportAuditCSV = () => {
    const lines: string[] = [
      'SECTION,NAME,EMAIL/ID,ORGANIZATION/TARGET,CATEGORY/ROLE,STATUS,SCORE/HOURS,DATE',
    ];
    for (const m of ngoMetrics) {
      lines.push(
        [
          'NGO',
          m.ngo.name,
          m.ngo.darpanId || m.ngo.contactEmail,
          m.ngo.location,
          m.ngo.category,
          m.ngo.verified ? 'verified' : 'pending',
          `${m.activityScore} pts / ${m.openRoles} roles`,
          m.ngo.foundedYear,
        ]
          .map(csvEscape)
          .join(',')
      );
    }
    for (const item of volunteerAssignments) {
      lines.push(
        [
          'ASSIGNMENT',
          item.app.volunteerName,
          item.app.volunteerEmail,
          item.ngoName,
          item.app.opportunityTitle,
          item.app.status,
          `${item.app.matchScore}% match`,
          item.app.appliedAt,
        ]
          .map(csvEscape)
          .join(',')
      );
    }
    for (const c of complaints) {
      lines.push(
        [
          'COMPLAINT',
          c.raisedByName,
          c.raisedByEmail,
          c.againstName,
          `${c.category} (${c.priority})`,
          c.status,
          c.subject,
          c.createdAt,
        ]
          .map(csvEscape)
          .join(',')
      );
    }

    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `volunteermatch-admin-audit-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);

    addToast({
      type: 'success',
      title: 'Audit Report Exported',
      message: 'Downloaded CSV with NGOs, volunteer assignments, and complaints.',
    });
  };

  const tabs: { id: AdminSubTab; label: string; icon: React.FC<{ className?: string }>; badge?: number }[] = [
    { id: 'overview', label: 'Overview & Activity', icon: BarChart3 },
    { id: 'ngos', label: 'NGO Verification', icon: Building2, badge: pendingNgoCount || undefined },
    { id: 'volunteers', label: 'Volunteer Roster', icon: Users },
    { id: 'complaints', label: 'Complaints Desk', icon: MessageSquareWarning, badge: openComplaintsCount || undefined },
  ];

  return (
    <div className="space-y-6 pb-16">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#fff5f8] via-[#ffe4ee] to-[#ffd6e7] dark:from-slate-900 dark:via-emerald-950/60 dark:to-slate-900 border border-pink-200 dark:border-emerald-500/20 p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/85 dark:bg-emerald-950/70 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold">
              <ShieldCheck className="w-3.5 h-3.5" />
              Platform Governance &amp; Oversight
              <span className="inline-flex items-center gap-1 ml-1 text-[10px]">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                {backendConnected ? 'API Live' : 'Browser Mode'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
              Admin Command Center
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
              Verify NGO Darpan/12A/FCRA registrations, track which volunteers are working for each NGO, monitor the most active organizations, and resolve issues or complaints.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap shrink-0">
            <button
              type="button"
              onClick={handleExportAuditCSV}
              className="px-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-emerald-200 dark:border-slate-700 text-slate-800 dark:text-white text-xs font-bold flex items-center gap-1.5 shadow-xs hover:bg-emerald-50 dark:hover:bg-slate-700 cursor-pointer"
            >
              <Download className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              Export Audit CSV
            </button>
            <button
              type="button"
              onClick={resetToDemoData}
              className="px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-emerald-600 hover:bg-slate-800 dark:hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Demo
            </button>
          </div>
        </div>
      </section>

      {/* KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 border border-pink-200/80 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-semibold mb-2">
            <span>Registered NGOs</span>
            <Building2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">{ngos.length}</div>
          <div className="text-[11px] font-semibold mt-1 text-emerald-700 dark:text-emerald-400">
            {verifiedNgoCount} verified • {pendingNgoCount} pending
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 border border-pink-200/80 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-semibold mb-2">
            <span>Active Volunteers</span>
            <Users className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">{uniqueVolunteers}</div>
          <div className="text-[11px] font-semibold mt-1 text-slate-500 dark:text-slate-400">
            {applications.length} total assignments
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 border border-pink-200/80 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-semibold mb-2">
            <span>Top Active NGO</span>
            <Activity className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
            {ngoMetrics[0]?.ngo.name || '—'}
          </div>
          <div className="text-[11px] font-semibold mt-1 text-emerald-700 dark:text-emerald-400">
            Score {ngoMetrics[0]?.activityScore ?? 0} • {ngoMetrics[0]?.openRoles ?? 0} open roles
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 border border-pink-200/80 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-semibold mb-2">
            <span>Open Complaints</span>
            <MessageSquareWarning className={`w-4 h-4 ${openComplaintsCount > 0 ? 'text-rose-500' : 'text-emerald-500'}`} />
          </div>
          <div className={`text-2xl font-black ${openComplaintsCount > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-900 dark:text-white'}`}>
            {openComplaintsCount}
          </div>
          <div className="text-[11px] font-semibold mt-1 text-slate-500 dark:text-slate-400">
            {complaints.length - openComplaintsCount} resolved tickets
          </div>
        </div>
      </section>

      {/* Sub-tab Navigation + Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-3 rounded-2xl border border-pink-200/80 dark:border-slate-800 shadow-xs">
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
          {tabs.map(t => {
            const Icon = t.icon;
            const active = subTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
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
                      active ? 'bg-white/25 text-white' : 'bg-rose-100 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300'
                    }`}
                  >
                    {t.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {subTab !== 'overview' && (
          <div className="relative md:w-64 shrink-0">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search NGO, volunteer, issue..."
              className="w-full text-xs pl-8 pr-3 py-2 rounded-xl border border-emerald-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
            />
          </div>
        )}
      </div>

      {/* OVERVIEW TAB */}
      {subTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Most Active NGOs Leaderboard */}
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-pink-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  Most Active NGOs Leaderboard
                </h2>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Ranked by open roles, volunteer applications, filled spots, verified hours &amp; reviews.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSubTab('ngos')}
                className="text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:underline whitespace-nowrap cursor-pointer"
              >
                Manage All →
              </button>
            </div>

            <div className="space-y-3">
              {ngoMetrics.map((m, idx) => {
                const widthPct = Math.max(6, Math.round((m.activityScore / maxActivity) * 100));
                return (
                  <div
                    key={m.ngo.id}
                    className="p-3.5 rounded-xl bg-emerald-50/40 dark:bg-slate-800/60 border border-emerald-100 dark:border-slate-700/80 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-6 h-6 rounded-full bg-white dark:bg-slate-900 border border-emerald-200 dark:border-slate-700 text-[11px] font-black text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
                          #{idx + 1}
                        </span>
                        <img
                          src={m.ngo.logo}
                          alt={m.ngo.name}
                          className="w-8 h-8 rounded-lg object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-900 dark:text-white truncate flex items-center gap-1.5">
                            <span className="truncate">{m.ngo.name}</span>
                            {m.ngo.verified ? (
                              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                            ) : (
                              <span className="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 shrink-0">
                                Pending
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                            {m.ngo.category} • {m.ngo.location}
                          </div>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-sm font-black text-emerald-700 dark:text-emerald-400">
                          {m.activityScore} pts
                        </div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center justify-end gap-0.5">
                          <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                          {m.ngo.rating}
                        </div>
                      </div>
                    </div>

                    <div className="w-full h-2 rounded-full bg-white dark:bg-slate-900 overflow-hidden border border-emerald-100 dark:border-slate-700">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-500"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>

                    <div className="flex items-center gap-3 flex-wrap text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                      <span>{m.openRoles} roles</span>
                      <span>•</span>
                      <span>{m.applicationsCount} applications</span>
                      <span>•</span>
                      <span>{m.spotsFilled} spots filled</span>
                      <span>•</span>
                      <span>{m.verifiedHours}h verified</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Live Oversight Feed */}
          <div className="lg:col-span-5 space-y-6">
            {/* Attention Queue */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-pink-200/80 dark:border-slate-800 p-5 shadow-xs space-y-3">
              <h2 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                Action Required
              </h2>

              <div className="space-y-2 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setNgoFilter('pending');
                    setSubTab('ngos');
                  }}
                  className="w-full p-3 rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/30 flex items-center justify-between hover:brightness-95 cursor-pointer text-left"
                >
                  <div>
                    <div className="font-bold text-amber-900 dark:text-amber-200">
                      {pendingNgoCount} NGO{pendingNgoCount === 1 ? '' : 's'} Pending Verification
                    </div>
                    <div className="text-[11px] text-amber-700 dark:text-amber-300/80">
                      Check Darpan, 12A &amp; FCRA credentials
                    </div>
                  </div>
                  <span className="text-xs font-bold text-amber-800 dark:text-amber-300">Review →</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setComplaintFilter('open');
                    setSubTab('complaints');
                  }}
                  className="w-full p-3 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/70 dark:bg-rose-950/30 flex items-center justify-between hover:brightness-95 cursor-pointer text-left"
                >
                  <div>
                    <div className="font-bold text-rose-900 dark:text-rose-200">
                      {openComplaintsCount} Active Complaint{openComplaintsCount === 1 ? '' : 's'} / Issues
                    </div>
                    <div className="text-[11px] text-rose-700 dark:text-rose-300/80">
                      Resolve volunteer &amp; NGO reports
                    </div>
                  </div>
                  <span className="text-xs font-bold text-rose-800 dark:text-rose-300">Open →</span>
                </button>
              </div>
            </div>

            {/* Recent Volunteer-NGO Matches */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-pink-200/80 dark:border-slate-800 p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <Activity className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  Latest Volunteer Placements
                </h2>
                <button
                  type="button"
                  onClick={() => setSubTab('volunteers')}
                  className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                >
                  View All →
                </button>
              </div>
              <div className="space-y-2.5">
                {volunteerAssignments.slice(0, 4).map(item => (
                  <div
                    key={item.app.id}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/70"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {item.app.volunteerName} → {item.ngoName}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                        {item.app.opportunityTitle}
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 shrink-0 capitalize">
                      {item.app.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* NGO VERIFICATION TAB */}
      {subTab === 'ngos' && (
        <section className="space-y-4">
          <div className="flex items-center gap-2 flex-wrap">
            {(['all', 'pending', 'verified'] as const).map(f => (
              <button
                key={f}
                type="button"
                onClick={() => setNgoFilter(f)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold capitalize cursor-pointer border transition-all ${
                  ngoFilter === f
                    ? 'bg-slate-900 dark:bg-emerald-600 text-white border-transparent'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                {f} ({f === 'all' ? ngos.length : f === 'verified' ? verifiedNgoCount : pendingNgoCount})
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filteredNgos.map(m => (
              <div
                key={m.ngo.id}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-pink-200/80 dark:border-slate-800 p-5 shadow-xs flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={m.ngo.logo}
                        alt={m.ngo.name}
                        className="w-12 h-12 rounded-xl object-cover border border-emerald-200 dark:border-slate-700 shrink-0"
                      />
                      <div className="min-w-0">
                        <h3 className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                          {m.ngo.name}
                        </h3>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {m.ngo.category} • {m.ngo.location}
                        </p>
                      </div>
                    </div>

                    {m.ngo.verified ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 shrink-0">
                        <ShieldCheck className="w-3 h-3" />
                        Verified
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 shrink-0">
                        <ShieldAlert className="w-3 h-3" />
                        Pending
                      </span>
                    )}
                  </div>

                  {/* Registration IDs */}
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-[11px] space-y-1">
                    <div className="font-mono text-slate-800 dark:text-slate-200">
                      <strong>Darpan ID:</strong> {m.ngo.darpanId || 'Not submitted'}
                    </div>
                    <div className="font-mono text-slate-800 dark:text-slate-200">
                      <strong>12A No.:</strong> {m.ngo.registration12A || m.ngo.taxExemption || 'Not submitted'}
                    </div>
                    <div className="font-mono text-slate-800 dark:text-slate-200">
                      <strong>FCRA No.:</strong> {m.ngo.fcraRegistrationNo || 'N/A'}
                    </div>
                    <div className="flex items-center gap-3 pt-1 text-[10px] font-bold">
                      <a
                        href="https://ngodarpan.gov.in/"
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-0.5 text-emerald-700 dark:text-emerald-400 hover:underline"
                      >
                        Verify on Darpan <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                      <a
                        href="https://fcraonline.nic.in/"
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-0.5 text-emerald-700 dark:text-emerald-400 hover:underline"
                      >
                        Verify on FCRA <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
                    <div className="p-2 rounded-xl bg-emerald-50/60 dark:bg-slate-800">
                      <div className="font-black text-slate-900 dark:text-white">{m.openRoles}</div>
                      <div className="text-[10px] text-slate-500">Roles</div>
                    </div>
                    <div className="p-2 rounded-xl bg-emerald-50/60 dark:bg-slate-800">
                      <div className="font-black text-slate-900 dark:text-white">{m.applicationsCount}</div>
                      <div className="text-[10px] text-slate-500">Applicants</div>
                    </div>
                    <div className="p-2 rounded-xl bg-emerald-50/60 dark:bg-slate-800">
                      <div className="font-black text-emerald-700 dark:text-emerald-400">{m.activityScore}</div>
                      <div className="text-[10px] text-slate-500">Activity</div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {m.ngo.contactEmail}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleNGOVerification(m.ngo.id)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold shrink-0 cursor-pointer transition-all ${
                      m.ngo.verified
                        ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-rose-50 hover:text-rose-600'
                        : 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-xs hover:brightness-105'
                    }`}
                  >
                    {m.ngo.verified ? 'Revoke Verification' : 'Approve & Verify'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* VOLUNTEER ASSIGNMENTS TAB */}
      {subTab === 'volunteers' && (
        <section className="bg-white dark:bg-slate-900 rounded-2xl border border-pink-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                Volunteer ↔ NGO Working Roster
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Track every volunteer, which NGO &amp; opportunity they are assigned to, match scores, and contact details.
              </p>
            </div>
            <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
              {volunteerAssignments.length} records
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[680px]">
              <thead className="bg-emerald-50/70 dark:bg-slate-800/80 text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="py-3 px-4 font-bold">Volunteer</th>
                  <th className="py-3 px-4 font-bold">Working For (NGO)</th>
                  <th className="py-3 px-4 font-bold">Opportunity</th>
                  <th className="py-3 px-4 font-bold">AI Match</th>
                  <th className="py-3 px-4 font-bold">Status</th>
                  <th className="py-3 px-4 font-bold">Applied</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {volunteerAssignments.map(item => (
                  <tr key={item.app.id} className="hover:bg-emerald-50/30 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={item.app.volunteerAvatar}
                          alt={item.app.volunteerName}
                          className="w-8 h-8 rounded-full object-cover border border-emerald-200 dark:border-slate-700 shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                            <span>{item.app.volunteerName}</span>
                            {item.isCurrentVolunteer && volunteerProfile.resumeFileName && (
                              <span
                                title={`Resume: ${volunteerProfile.resumeFileName}`}
                                className="inline-flex items-center gap-0.5 text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300"
                              >
                                <FileText className="w-2.5 h-2.5" /> CV
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] text-slate-500 dark:text-slate-400">
                            {item.app.volunteerEmail}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-800 dark:text-slate-200">{item.ngoName}</div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">{item.location}</div>
                    </td>
                    <td className="py-3 px-4 max-w-[220px]">
                      <div className="truncate font-medium text-slate-700 dark:text-slate-300" title={item.app.opportunityTitle}>
                        {item.app.opportunityTitle}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-black text-emerald-700 dark:text-emerald-400">
                        {item.app.matchScore}%
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold capitalize ${
                          item.app.status === 'accepted'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300'
                            : item.app.status === 'rejected'
                            ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300'
                            : 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300'
                        }`}
                      >
                        {item.app.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {item.app.appliedAt}
                    </td>
                  </tr>
                ))}
                {volunteerAssignments.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-500 dark:text-slate-400">
                      No matching volunteer assignments found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* COMPLAINTS DESK TAB */}
      {subTab === 'complaints' && (
        <section className="space-y-4">
          <div className="flex items-center gap-2 flex-wrap">
            {(['all', 'open', 'investigating', 'resolved'] as const).map(f => (
              <button
                key={f}
                type="button"
                onClick={() => setComplaintFilter(f)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold capitalize cursor-pointer border transition-all ${
                  complaintFilter === f
                    ? 'bg-slate-900 dark:bg-emerald-600 text-white border-transparent'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                {f} ({f === 'all' ? complaints.length : complaints.filter(c => c.status === f).length})
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {filteredComplaints.map(ticket => {
              const noteValue = draftNotes[ticket.id] ?? ticket.adminNote ?? '';
              return (
                <div
                  key={ticket.id}
                  className="bg-white dark:bg-slate-900 rounded-2xl border border-pink-200/80 dark:border-slate-800 p-5 shadow-xs space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            ticket.status === 'resolved'
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300'
                              : ticket.status === 'investigating'
                              ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300'
                              : 'bg-rose-100 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300'
                          }`}
                        >
                          {ticket.status === 'resolved' && <CheckCircle2 className="w-3 h-3 inline mr-1" />}
                          {ticket.status === 'investigating' && <Clock className="w-3 h-3 inline mr-1" />}
                          {ticket.status}
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                          {ticket.category}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            ticket.priority === 'high'
                              ? 'bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800'
                              : 'bg-slate-50 text-slate-500 border border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700'
                          }`}
                        >
                          {ticket.priority} priority
                        </span>
                      </div>

                      <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                        {ticket.subject}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {ticket.description}
                      </p>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-2 flex-wrap pt-1">
                        <span>
                          Filed by <strong className="text-slate-700 dark:text-slate-200">{ticket.raisedByName}</strong> ({ticket.raisedByRole})
                        </span>
                        <span>•</span>
                        <span>
                          Against: <strong className="text-slate-700 dark:text-slate-200">{ticket.againstName}</strong>
                        </span>
                        <span>•</span>
                        <span>Updated: {ticket.updatedAt}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
                      {ticket.status !== 'investigating' && ticket.status !== 'resolved' && (
                        <button
                          type="button"
                          onClick={() => updateComplaintStatus(ticket.id, 'investigating', noteValue)}
                          className="px-3 py-1.5 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 text-xs font-bold cursor-pointer hover:brightness-95"
                        >
                          Investigate
                        </button>
                      )}
                      {ticket.status !== 'resolved' ? (
                        <button
                          type="button"
                          onClick={() => updateComplaintStatus(ticket.id, 'resolved', noteValue)}
                          className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-xs font-bold cursor-pointer shadow-xs hover:brightness-105"
                        >
                          Mark Resolved
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => updateComplaintStatus(ticket.id, 'open', noteValue)}
                          className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold cursor-pointer hover:bg-slate-200"
                        >
                          Reopen
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Admin Resolution Note */}
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={noteValue}
                      onChange={e => setDraftNotes(prev => ({ ...prev, [ticket.id]: e.target.value }))}
                      placeholder="Add admin investigation / resolution note..."
                      className="flex-1 text-xs px-3 py-2 rounded-xl border border-emerald-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                    />
                    <button
                      type="button"
                      onClick={() => updateComplaintStatus(ticket.id, ticket.status, noteValue)}
                      className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-800 border border-emerald-200 dark:border-slate-700 text-emerald-700 dark:text-emerald-300 text-xs font-bold hover:bg-emerald-50 dark:hover:bg-slate-700 cursor-pointer whitespace-nowrap"
                    >
                      Save Note
                    </button>
                  </div>
                </div>
              );
            })}

            {filteredComplaints.length === 0 && (
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-10 text-center text-xs text-slate-500">
                No complaints matching this filter. Everything looks smooth!
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
};
