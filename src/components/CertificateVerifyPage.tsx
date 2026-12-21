import React, { useEffect, useState } from 'react';
import { Award, ShieldCheck, AlertCircle, ArrowLeft, Loader2, CheckCircle2 } from 'lucide-react';
import { Certificate } from '../types';
import { apiRequest } from '../utils/api';

interface Props {
  code: string;
  onBack: () => void;
}

export const CertificateVerifyPage: React.FC<Props> = ({ code, onBack }) => {
  const [loading, setLoading] = useState(true);
  const [certificate, setCertificate] = useState<Certificate | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function verify() {
      setLoading(true);
      setError(null);
      const res = await apiRequest<{ valid: boolean; certificate?: Certificate; error?: string }>(
        `/api/certificates/${encodeURIComponent(code)}`
      );
      if (!active) return;

      if (res.ok && res.data?.valid && res.data.certificate) {
        setCertificate(res.data.certificate);
      } else {
        // Fallback to browser-saved certificates when hosted without a backend (e.g., GitHub Pages)
        let localMatch: Certificate | undefined;
        try {
          const raw = localStorage.getItem('vm_certificates');
          const certs = raw ? (JSON.parse(raw) as Certificate[]) : [];
          localMatch = certs.find(c => c.verificationCode === code || c.id === code);
        } catch {
          localMatch = undefined;
        }
        if (localMatch) {
          setCertificate(localMatch);
        } else {
          setError(res.data?.error || res.error || 'Could not find a matching certificate for this code.');
        }
      }
      setLoading(false);
    }
    void verify();
    return () => {
      active = false;
    };
  }, [code]);

  return (
    <div className="min-h-screen bg-[#f4f9f7] dark:bg-slate-950 text-slate-800 dark:text-slate-100 flex flex-col items-center justify-center p-4 sm:p-6">
      <div className="max-w-xl w-full bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-emerald-200 dark:border-slate-800 p-6 sm:p-10 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-md">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold text-slate-900 dark:text-white leading-tight">
                Credential Verification
              </h1>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                VolunteerMatch AI Public Registry
              </p>
            </div>
          </div>

          <button
            onClick={onBack}
            className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to app
          </button>
        </div>

        <div className="p-3 rounded-xl bg-[#f0faf6] dark:bg-slate-800 border border-emerald-200 dark:border-slate-700 text-xs flex items-center justify-between">
          <span className="text-slate-500 dark:text-slate-400 font-medium">Verification Code</span>
          <span className="font-mono font-bold text-emerald-700 dark:text-emerald-300">{code}</span>
        </div>

        {loading && (
          <div className="py-10 flex flex-col items-center gap-3 text-slate-500 dark:text-slate-400">
            <Loader2 className="w-7 h-7 animate-spin text-emerald-600" />
            <span className="text-xs font-medium">Checking certificate registry...</span>
          </div>
        )}

        {!loading && error && (
          <div className="p-5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h2 className="text-sm font-bold text-rose-900 dark:text-rose-200">
                Certificate Not Verified
              </h2>
              <p className="text-xs text-rose-700 dark:text-rose-300 leading-relaxed">{error}</p>
            </div>
          </div>
        )}

        {!loading && certificate && (
          <div className="space-y-5">
            <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex items-center gap-3">
              <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <div>
                <div className="text-sm font-extrabold text-emerald-900 dark:text-emerald-200">
                  Authentic &amp; Verified Credential
                </div>
                <div className="text-xs text-emerald-700 dark:text-emerald-300">
                  Issued by {certificate.ngoName} on {certificate.issueDate}
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-3 text-xs">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
                <Award className="w-4 h-4 text-amber-500" />
                <span className="font-bold text-slate-900 dark:text-white text-sm">
                  {certificate.opportunityTitle}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-400">Volunteer</div>
                  <div className="font-bold text-slate-900 dark:text-white">{certificate.volunteerName}</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-400">Verified Hours</div>
                  <div className="font-bold text-emerald-700 dark:text-emerald-400">
                    {certificate.hoursCompleted} Hours
                  </div>
                </div>
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-400">Category</div>
                  <div className="font-semibold text-slate-800 dark:text-slate-200">{certificate.category}</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-400">Completed Date</div>
                  <div className="font-semibold text-slate-800 dark:text-slate-200">{certificate.completionDate}</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-400">Signatory</div>
                  <div className="font-semibold text-slate-800 dark:text-slate-200">{certificate.signatoryName}</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-400">Title</div>
                  <div className="font-semibold text-slate-800 dark:text-slate-200">{certificate.signatoryTitle}</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
