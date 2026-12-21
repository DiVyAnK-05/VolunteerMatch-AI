import React, { useState, useMemo } from 'react';
import {
  Calendar as CalendarIcon,
  Clock,
  MapPin,
  CheckCircle2,
  AlertTriangle,
  Download,
  Plus,
  CalendarCheck,
  Timer
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ScheduleShift } from '../types';

export const ScheduleView: React.FC = () => {
  const {
    scheduleShifts,
    checkInToShift,
    addToast,
    setActiveTab
  } = useApp();

  const [filter, setFilter] = useState<'all' | 'upcoming' | 'completed'>('all');

  // Filter shifts
  const filteredShifts = useMemo(() => {
    return scheduleShifts.filter(shift => {
      if (filter === 'upcoming') return shift.status === 'upcoming' || shift.status === 'checked-in';
      if (filter === 'completed') return shift.status === 'completed';
      return true;
    }).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [scheduleShifts, filter]);

  // Conflict Detection: check if any two shifts share the same date
  const conflicts = useMemo(() => {
    const dateCounts: Record<string, ScheduleShift[]> = {};
    scheduleShifts.filter(s => s.status !== 'completed').forEach(s => {
      if (!dateCounts[s.date]) dateCounts[s.date] = [];
      dateCounts[s.date].push(s);
    });

    return Object.entries(dateCounts)
      .filter(([, shifts]) => shifts.length > 1)
      .map(([date, shifts]) => ({ date, shifts }));
  }, [scheduleShifts]);

  // Export to .ics
  const handleExportICS = (shift: ScheduleShift) => {
    const icsData = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//VolunteerMatch AI//Schedule Calendar//EN',
      'BEGIN:VEVENT',
      `SUMMARY:${shift.opportunityTitle} (${shift.ngoName})`,
      `DESCRIPTION:Volunteer Service Shift with ${shift.ngoName}. Notes: ${shift.supervisorNotes || 'None'}`,
      `LOCATION:${shift.location}`,
      `DTSTART:${shift.date.replace(/-/g, '')}T090000Z`,
      `DTEND:${shift.date.replace(/-/g, '')}T130000Z`,
      'STATUS:CONFIRMED',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    const blob = new Blob([icsData], { type: 'text/calendar;charset=utf-8' });
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.setAttribute('download', `volunteermatch-${shift.date}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    addToast({
      type: 'success',
      title: 'iCal Exported',
      message: `Calendar file generated for ${shift.date}. Ready to import into Google or Apple Calendar.`
    });
  };

  const upcomingCount = scheduleShifts.filter(s => s.status === 'upcoming' || s.status === 'checked-in').length;
  const completedCount = scheduleShifts.filter(s => s.status === 'completed').length;
  const totalHoursScheduled = scheduleShifts.reduce((acc, s) => acc + (s.loggedHours || 3.5), 0);

  return (
    <div className="space-y-6 pb-16">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-emerald-200/80 dark:border-slate-800 shadow-xs">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-2 rounded-xl bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300">
              <CalendarIcon className="w-5 h-5" />
            </span>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              Shift & Schedule Manager
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Track your commitments, check in on-site, avoid schedule conflicts, and export to personal calendars.
          </p>
        </div>

        {/* Stats cards */}
        <div className="flex items-center gap-3">
          <div className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-4 py-2.5 rounded-xl text-center">
            <div className="text-lg font-black text-slate-900 dark:text-white">{upcomingCount}</div>
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase">Upcoming</div>
          </div>
          <div className="bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/70 px-4 py-2.5 rounded-xl text-center">
            <div className="text-lg font-black text-emerald-700 dark:text-emerald-400">{completedCount}</div>
            <div className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300 uppercase">Completed</div>
          </div>
          <div className="bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800/70 px-4 py-2.5 rounded-xl text-center">
            <div className="text-lg font-black text-indigo-700 dark:text-indigo-400">{totalHoursScheduled.toFixed(0)}h</div>
            <div className="text-[11px] font-semibold text-indigo-800 dark:text-indigo-300 uppercase">Logged</div>
          </div>
        </div>
      </div>

      {/* Schedule Conflicts Alert Banner */}
      {conflicts.length > 0 && (
        <div className="bg-amber-50 dark:bg-amber-950/50 border-2 border-amber-300 dark:border-amber-700/70 rounded-2xl p-4 flex items-start gap-3 shadow-xs">
          <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5 animate-bounce" />
          <div className="flex-1 text-xs">
            <h4 className="font-bold text-amber-900 dark:text-amber-200 text-sm">
              Schedule Overlap Warning Detected ({conflicts.length} date)
            </h4>
            <p className="text-amber-800 dark:text-amber-300 mt-0.5">
              You have multiple shifts scheduled on the same date: {conflicts.map(c => c.date).join(', ')}. Please confirm shift hours do not overlap.
            </p>
          </div>
        </div>
      )}

      {/* Filter Tabs & Quick Action */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-xl p-1 text-xs font-bold">
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-1.5 rounded-lg transition-all ${filter === 'all' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
          >
            All Shifts ({scheduleShifts.length})
          </button>
          <button
            onClick={() => setFilter('upcoming')}
            className={`px-3 py-1.5 rounded-lg transition-all ${filter === 'upcoming' ? 'bg-white dark:bg-slate-700 text-emerald-700 dark:text-emerald-300 shadow-xs' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
          >
            Upcoming ({upcomingCount})
          </button>
          <button
            onClick={() => setFilter('completed')}
            className={`px-3 py-1.5 rounded-lg transition-all ${filter === 'completed' ? 'bg-white dark:bg-slate-700 text-indigo-700 dark:text-indigo-300 shadow-xs' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
          >
            Past Completed ({completedCount})
          </button>
        </div>

        <button
          onClick={() => setActiveTab('opportunities')}
          className="text-xs font-bold text-emerald-700 dark:text-emerald-300 hover:text-emerald-800 dark:hover:text-emerald-200 flex items-center gap-1.5 bg-emerald-50 dark:bg-emerald-950/60 px-3 py-1.5 rounded-xl border border-emerald-200 dark:border-emerald-800"
        >
          <Plus className="w-3.5 h-3.5" />
          Browse More Shifts
        </button>
      </div>

      {/* Shifts List */}
      {filteredShifts.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center space-y-3">
          <CalendarCheck className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto" />
          <h3 className="text-base font-bold text-slate-700 dark:text-slate-200">No shifts match this filter</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
            Discover community opportunities and confirm your shifts to populate your calendar.
          </p>
          <button
            onClick={() => setActiveTab('opportunities')}
            className="px-4 py-2 bg-slate-900 dark:bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-600 dark:hover:bg-emerald-500 transition-colors"
          >
            Explore Opportunities
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredShifts.map(shift => {
            const isCheckedIn = shift.status === 'checked-in';
            const isCompleted = shift.status === 'completed';

            return (
              <div
                key={shift.id}
                className={`bg-white dark:bg-slate-900 rounded-2xl border p-5 transition-all shadow-xs hover:shadow-md flex flex-col justify-between ${isCheckedIn
                  ? 'border-emerald-500 ring-2 ring-emerald-500/20 bg-emerald-50/20 dark:bg-emerald-950/30'
                  : isCompleted
                    ? 'border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/70'
                    : 'border-slate-200 dark:border-slate-800'
                  }`}
              >
                <div>
                  {/* Top Bar */}
                  <div className="flex items-center justify-between mb-3">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-slate-100 bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-lg">
                      <CalendarIcon className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      {shift.dayOfWeek}, {shift.date}
                    </span>

                    {/* Status Badge */}
                    {isCheckedIn && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-600 text-white animate-pulse">
                        <Timer className="w-3 h-3" />
                        CHECKED IN ({shift.checkInTime})
                      </span>
                    )}
                    {isCompleted && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                        Completed ({shift.loggedHours || 3.5} hrs)
                      </span>
                    )}
                    {shift.status === 'upcoming' && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300">
                        Upcoming
                      </span>
                    )}
                  </div>

                  {/* Title & NGO */}
                  <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug mb-1">
                    {shift.opportunityTitle}
                  </h3>

                  <div className="flex items-center gap-2 mb-3">
                    <img
                      src={shift.ngoLogo}
                      alt={shift.ngoName}
                      className="w-5 h-5 rounded-full object-cover border border-slate-200 dark:border-slate-700"
                    />
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-300">{shift.ngoName}</span>
                  </div>

                  {/* Time & Location */}
                  <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/70 p-3 rounded-xl border border-slate-100 dark:border-slate-700/70 mb-3">
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="font-semibold text-slate-800 dark:text-slate-100">{shift.startTime} – {shift.endTime}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{shift.location} ({shift.locationType})</span>
                    </div>
                  </div>

                  {/* Supervisor Notes */}
                  {shift.supervisorNotes && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 italic mb-4">
                      "{shift.supervisorNotes}"
                    </p>
                  )}
                </div>

                {/* Bottom Actions */}
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                  <button
                    onClick={() => handleExportICS(shift)}
                    className="text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white flex items-center gap-1 px-2.5 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    title="Download iCal (.ics) file"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Sync iCal</span>
                  </button>

                  <div className="flex items-center gap-2">
                    {isCheckedIn ? (
                      <button
                        onClick={() => checkInToShift(shift.id)}
                        className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl text-xs font-bold shadow-md transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        Check Out & Verify Hours
                      </button>
                    ) : isCompleted ? (
                      <span className="text-xs text-emerald-700 dark:text-emerald-300 font-bold bg-emerald-50 dark:bg-emerald-950/60 px-3 py-1.5 rounded-xl border border-emerald-200 dark:border-emerald-800">
                        Verified in Passport ✓
                      </span>
                    ) : (
                      <button
                        onClick={() => checkInToShift(shift.id)}
                        className="px-4 py-2 bg-slate-900 dark:bg-slate-800 hover:bg-emerald-600 dark:hover:bg-emerald-600 text-white rounded-xl text-xs font-bold transition-all shadow-xs hover:shadow-md active:scale-95 flex items-center gap-1.5 cursor-pointer"
                      >
                        <Timer className="w-4 h-4 text-emerald-400" />
                        Simulate Check-In
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
