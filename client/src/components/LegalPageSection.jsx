import React from 'react';
import { ShieldCheck, FileText, Info, ArrowLeft } from 'lucide-react';

export default function LegalPageSection({ page, type = 'about', onBackHome }) {
  const defaults = {
    about: {
      title: 'About Katheval',
      subtitle: 'Licensed international recruitment agency connecting skilled professionals with global projects.',
      body: 'Katheval SH.P.K. is an international recruitment and talent mobilization agency connecting verified technical talent with reputable global employers.'
    },
    privacy: {
      title: 'Privacy Policy',
      subtitle: 'How we collect, protect, and process your personal and application data.',
      body: 'Your information is used strictly for recruitment evaluation, matching candidates with verified job openings, and visa processing.'
    },
    terms: {
      title: 'Terms & Conditions',
      subtitle: 'Terms of use and recruitment guidelines for candidates and employers.',
      body: 'Applicants and employers agree to provide accurate, truthful information compliant with international recruitment standards.'
    }
  };

  const data = page || defaults[type] || defaults.about;
  const Icon = type === 'privacy' ? ShieldCheck : type === 'terms' ? FileText : Info;
  const badgeText = type === 'privacy' ? 'Privacy & Data Protection' : type === 'terms' ? 'Legal Terms' : 'Company Profile';

  return (
    <section className="py-16 sm:py-20 bg-white border-b border-slate-200">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {onBackHome && (
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 hover:text-blue-800 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
          </button>
        )}

        <div className="space-y-3 border-b border-slate-200 pb-6">
          <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest font-bold text-blue-700 bg-blue-50 border border-blue-200 px-3.5 py-1.5 rounded-full">
            <Icon className="w-3.5 h-3.5" /> {badgeText}
          </span>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            {data.title}
          </h1>
          {data.subtitle && (
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {data.subtitle}
            </p>
          )}
        </div>

        <div className="prose prose-slate max-w-none text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line">
          {data.body}
        </div>
      </div>
    </section>
  );
}
