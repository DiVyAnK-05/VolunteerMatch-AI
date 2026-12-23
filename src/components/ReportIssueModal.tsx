import React, { useState } from 'react';
import { X, Flag, Send } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ComplaintPriority, ComplaintTicket } from '../types';

export const ReportIssueModal: React.FC = () => {
  const {
    reportIssueOpen,
    setReportIssueOpen,
    userRole,
    currentUser,
    volunteerProfile,
    ngos,
    selectedNGOId,
    submitComplaint,
  } = useApp();

  const activeNGO = ngos.find(n => n.id === selectedNGOId) || ngos[0];
  const defaultAgainst = userRole === 'ngo' ? 'Volunteer / General' : activeNGO?.name || 'NGO Partner';

  const [againstName, setAgainstName] = useState(defaultAgainst);
  const [category, setCategory] = useState<ComplaintTicket['category']>('Shift & Attendance');
  const [priority, setPriority] = useState<ComplaintPriority>('medium');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');

  if (!reportIssueOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !description.trim()) return;

    const raisedByRole: 'volunteer' | 'ngo' = userRole === 'ngo' ? 'ngo' : 'volunteer';
    const raisedByName =
      raisedByRole === 'ngo'
        ? activeNGO?.name || currentUser?.name || 'NGO Coordinator'
        : currentUser?.name || volunteerProfile.name;
    const raisedByEmail =
      raisedByRole === 'ngo'
        ? activeNGO?.contactEmail || currentUser?.email || 'coordinator@ngo.org'
        : currentUser?.email || volunteerProfile.email;

    submitComplaint({
      raisedByRole,
      raisedByName,
      raisedByEmail,
      againstName: againstName.trim() || 'Platform / General',
      category,
      priority,
      subject: subject.trim(),
      description: description.trim(),
    });

    setSubject('');
    setDescription('');
    setReportIssueOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/70 dark:bg-black/75 backdrop-blur-xs">
      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl max-w-lg w-full border border-pink-200 dark:border-slate-800 p-6 sm:p-7 relative">
        <button
          type="button"
          onClick={() => setReportIssueOpen(false)}
          aria-label="Close report issue modal"
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-5 pr-8">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-md shrink-0">
            <Flag className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Report an Issue / Complaint</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Sent directly to the Platform Admin Desk for review and resolution.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Regarding (NGO / Volunteer / System)
            </label>
            <input
              type="text"
              required
              value={againstName}
              onChange={e => setAgainstName(e.target.value)}
              placeholder="e.g. NGO name or volunteer name"
              className="w-full p-2.5 rounded-xl border border-emerald-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Category</label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value as ComplaintTicket['category'])}
                className="w-full p-2.5 rounded-xl border border-emerald-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500"
              >
                <option value="Shift & Attendance">Shift &amp; Attendance</option>
                <option value="Verification">Verification</option>
                <option value="Conduct & Safety">Conduct &amp; Safety</option>
                <option value="Payment / Expenses">Payment / Expenses</option>
                <option value="Technical">Technical</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Priority</label>
              <select
                value={priority}
                onChange={e => setPriority(e.target.value as ComplaintPriority)}
                className="w-full p-2.5 rounded-xl border border-emerald-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High (Urgent)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Subject</label>
            <input
              type="text"
              required
              value={subject}
              onChange={e => setSubject(e.target.value)}
              placeholder="Short summary of the issue"
              className="w-full p-2.5 rounded-xl border border-emerald-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Description</label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Explain what happened, date/time, and what help you need..."
              className="w-full p-2.5 rounded-xl border border-emerald-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setReportIssueOpen(false)}
              className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold flex items-center gap-1.5 shadow-sm hover:brightness-105 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              Submit to Admin
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
