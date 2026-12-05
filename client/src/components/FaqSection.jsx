import React, { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';

export default function FaqSection({ config }) {
  if (!config || config.enabled === false) return null;

  const title = config.title || 'Frequently Asked Questions';
  const subtitle = config.subtitle || 'Everything about workforce deployment, visas, and worker certification.';
  const items = config.items || [];

  const [openIndex, setOpenIndex] = useState(0);

  const toggle = (idx) => {
    setOpenIndex(prev => (prev === idx ? -1 : idx));
  };

  const bgStyles = {
    white: 'bg-white text-slate-900 border-b border-slate-200',
    slate: 'bg-slate-50 text-slate-900 border-b border-slate-200',
    dark: 'bg-slate-900 text-white'
  }[config.bgStyle || 'white'];

  return (
    <section className={`py-16 sm:py-20 ${bgStyles}`}>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="text-center space-y-3">
          <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest font-bold text-blue-700 bg-blue-50 border border-blue-200 px-3.5 py-1.5 rounded-full">
            <HelpCircle className="w-3.5 h-3.5" /> FAQ & Guide
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900">
            {title}
          </h2>
          <p className="text-sm text-slate-600 max-w-xl mx-auto">
            {subtitle}
          </p>
        </div>

        <div className="space-y-3">
          {items.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={idx}
                className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden transition-all"
              >
                <button
                  type="button"
                  onClick={() => toggle(idx)}
                  className="w-full p-5 text-left flex items-center justify-between gap-4 font-bold text-slate-900 hover:text-blue-700 transition-colors"
                >
                  <span className="text-sm sm:text-base leading-snug">{item.q}</span>
                  <ChevronDown
                    className={`w-5 h-5 shrink-0 text-slate-400 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-blue-600' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 bg-slate-50/50">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
