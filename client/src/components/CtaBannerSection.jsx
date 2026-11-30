import React from 'react';
import { ArrowRight, ShieldCheck, Building2, UserPlus } from 'lucide-react';

export default function CtaBannerSection({ config, onOpenEmployerModal, onOpenCandidateModal }) {
  if (!config || config.enabled === false) return null;

  const title = config.title || 'Uluslararası Projeniz İçin Kalifiye İşgücüne mi İhtiyacınız Var?';
  const subtitle = config.subtitle || 'Trade testlerinden geçmiş hazır personellerimiz ve hızlı vize sürecimizle 14 günde sahanızdayız.';
  const buttonText = config.buttonText || 'Hemen Talep Oluştur';
  const action = config.action || 'employer';

  const handleClick = () => {
    if (action === 'candidate' && onOpenCandidateModal) {
      onOpenCandidateModal();
    } else if (onOpenEmployerModal) {
      onOpenEmployerModal();
    }
  };

  const bgStyles = {
    blue: 'bg-gradient-to-r from-blue-700 via-blue-800 to-indigo-900 text-white',
    dark: 'bg-slate-900 text-white',
    slate: 'bg-slate-100 text-slate-900',
    white: 'bg-white text-slate-900 border-y border-slate-200'
  }[config.bgStyle || 'blue'];

  const isDark = config.bgStyle !== 'slate' && config.bgStyle !== 'white';

  return (
    <section className={`py-16 sm:py-20 relative overflow-hidden ${bgStyles}`}>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center space-y-6">
        <div className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold ${
          isDark ? 'bg-white/10 text-white border border-white/20' : 'bg-blue-50 text-blue-700 border border-blue-200'
        }`}>
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Hızlı Dağıtım & Küresel Güvence</span>
        </div>

        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight max-w-3xl mx-auto leading-tight">
          {title}
        </h2>

        <p className={`text-sm sm:text-base max-w-2xl mx-auto leading-relaxed ${
          isDark ? 'text-blue-100/90' : 'text-slate-600'
        }`}>
          {subtitle}
        </p>

        <div className="pt-2">
          <button
            onClick={handleClick}
            className={`inline-flex items-center gap-2.5 px-8 py-4 rounded-2xl text-sm font-bold shadow-xl transition-all group ${
              isDark
                ? 'bg-white text-blue-900 hover:bg-blue-50 shadow-black/20'
                : 'bg-blue-700 text-white hover:bg-blue-800 shadow-blue-700/20'
            }`}
          >
            {action === 'candidate' ? <UserPlus className="w-5 h-5" /> : <Building2 className="w-5 h-5" />}
            <span>{buttonText}</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>
    </section>
  );
}
