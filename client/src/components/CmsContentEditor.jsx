import React, { useState, useEffect } from 'react';
import {
  fetchSiteContent,
  updateSiteContent,
  resetSiteContent,
  uploadContentImage
} from '../services/api';
import {
  Save, RefreshCw, Upload, CheckCircle2, AlertCircle, Eye, EyeOff,
  Sparkles, Sliders, Globe, Phone, Mail, Image, Layers,
  BarChart3, Plus, Trash2, ArrowUpRight, HelpCircle,
  LayoutGrid, ArrowUp, ArrowDown, Settings, Monitor, Smartphone,
  Tablet, ChevronRight, ChevronDown, Check, ExternalLink, ShieldCheck, FileText
} from 'lucide-react';

// Components for live preview
import Navbar from './Navbar';
import Hero from './Hero';
import StatsSection from './StatsSection';
import JobList from './JobList';
import IndustryGrid from './IndustryGrid';
import FeaturesSection from './FeaturesSection';
import CtaBannerSection from './CtaBannerSection';
import FaqSection from './FaqSection';
import Footer from './Footer';

export default function CmsContentEditor({ onContentUpdated }) {
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });
  
  // Customizer active accordion panel
  const [activePanel, setActivePanel] = useState('layout'); // 'layout' | 'hero' | 'branding' | 'contact' | 'stats' | 'features' | 'industries' | 'cta' | 'faq'
  
  // Device preview mode
  const [deviceMode, setDeviceMode] = useState('desktop'); // 'desktop' | 'tablet' | 'mobile'

  const loadContent = async () => {
    setLoading(true);
    try {
      const res = await fetchSiteContent();
      if (res.success && res.content) {
        setContent(res.content);
      }
    } catch (err) {
      setMsg({ type: 'error', text: 'Failed to load content: ' + err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadContent();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setMsg({ type: '', text: '' });
    try {
      const res = await updateSiteContent(content);
      if (res.success) {
        setMsg({ type: 'success', text: 'All changes published successfully to live website!' });
        if (onContentUpdated) onContentUpdated(content);
        setTimeout(() => setMsg({ type: '', text: '' }), 4000);
      } else {
        setMsg({ type: 'error', text: res.message || 'Failed to publish changes.' });
      }
    } catch (err) {
      setMsg({ type: 'error', text: 'Network error: ' + err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (!window.confirm('Are you sure you want to restore all website content & layout back to default settings?')) {
      return;
    }
    setSaving(true);
    try {
      const res = await resetSiteContent();
      if (res.success) {
        setContent(res.content);
        setMsg({ type: 'success', text: 'Website content restored to initial system defaults.' });
        if (onContentUpdated) onContentUpdated(res.content);
        setTimeout(() => setMsg({ type: '', text: '' }), 4000);
      }
    } catch (err) {
      setMsg({ type: 'error', text: 'Reset failed: ' + err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleImageUpload = async (e, targetPath) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please upload a valid image file (PNG, JPG, WebP, SVG).');
      return;
    }

    setUploading(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const res = await uploadContentImage(reader.result, file.name);
        if (res.success && res.url) {
          updateNestedState(targetPath, res.url);
          setMsg({ type: 'success', text: `Uploaded image: ${file.name}` });
          setTimeout(() => setMsg({ type: '', text: '' }), 3000);
        } else {
          alert(res.message || 'Image upload failed.');
        }
      } catch (err) {
        alert('Upload error: ' + err.message);
      } finally {
        setUploading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const updateNestedState = (path, value) => {
    setContent(prev => {
      const clone = JSON.parse(JSON.stringify(prev));
      const keys = path.split('.');
      let current = clone;
      for (let i = 0; i < keys.length - 1; i++) {
        if (!current[keys[i]]) current[keys[i]] = {};
        current = current[keys[i]];
      }
      current[keys[keys.length - 1]] = value;
      return clone;
    });
  };

  // Layout & Sections management
  const getSections = () => {
    return content?.layout?.sections || [
      { id: "hero", type: "hero", name: "Hero / Main Banner", enabled: true, bgStyle: "gradient" },
      { id: "stats", type: "stats", name: "Key Statistics", enabled: true, bgStyle: "white" },
      { id: "jobs", type: "jobs", name: "Job Openings Showcase", enabled: true, bgStyle: "white" },
      { id: "industries", type: "industries", name: "Job Sectors", enabled: true, bgStyle: "white" },
      { id: "features", type: "features", name: "Why Katheval Features", enabled: true, bgStyle: "slate" },
      { id: "cta_banner", type: "cta_banner", name: "Call to Action Banner", enabled: true, bgStyle: "blue", title: "Need Verified Manpower for Your Global Project?", subtitle: "Rapid 14-day mobilization, trade-tested personnel, and full consular clearance.", buttonText: "Request Manpower Now", action: "employer" },
      { id: "faq", type: "faq", name: "FAQ Knowledge Base", enabled: true, bgStyle: "white", title: "Frequently Asked Questions", subtitle: "Everything you need to know about manpower deployment and candidate visas.", items: [{ q: "How are candidate trades verified?", a: "Every worker undergoes rigorous trade testing at authorized vocational testing facilities before deployment." }] }
    ];
  };

  const moveSection = (idx, dir) => {
    const list = [...getSections()];
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= list.length) return;
    const temp = list[idx];
    list[idx] = list[targetIdx];
    list[targetIdx] = temp;
    updateNestedState('layout.sections', list);
  };

  const toggleSection = (idx) => {
    const list = [...getSections()];
    list[idx] = { ...list[idx], enabled: !list[idx].enabled };
    updateNestedState('layout.sections', list);
  };

  const updateSectionProp = (idx, prop, val) => {
    const list = [...getSections()];
    list[idx] = { ...list[idx], [prop]: val };
    updateNestedState('layout.sections', list);
  };

  const addCustomSection = (type) => {
    const list = [...getSections()];
    const id = `${type}_${Date.now()}`;
    if (type === 'cta_banner') {
      list.push({
        id,
        type: 'cta_banner',
        name: 'Custom Call to Action Banner',
        enabled: true,
        bgStyle: 'blue',
        title: 'Accelerate Your Projects with Qualified Workforce',
        subtitle: 'Contact our international talent coordinators for immediate dispatch.',
        buttonText: 'Submit Inquiry',
        action: 'employer'
      });
    } else if (type === 'faq') {
      list.push({
        id,
        type: 'faq',
        name: 'Custom FAQ Block',
        enabled: true,
        bgStyle: 'white',
        title: 'Frequently Asked Questions',
        subtitle: 'Key questions and answers',
        items: [
          { q: 'What is the mobilization turnaround time?', a: 'Standard international deployment is completed within 14 business days.' }
        ]
      });
    }
    updateNestedState('layout.sections', list);
  };

  const removeSection = (idx) => {
    const list = getSections().filter((_, i) => i !== idx);
    updateNestedState('layout.sections', list);
  };

  if (loading || !content) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[500px] text-slate-400 space-y-4">
        <RefreshCw className="w-10 h-10 animate-spin text-blue-500" />
        <p className="text-sm font-semibold tracking-wide">Loading WordPress Visual Customizer...</p>
      </div>
    );
  }

  const panels = [
    { id: 'layout', label: 'Page Layout & Blocks', icon: LayoutGrid, desc: 'Reorder sections, toggle visibility & background styles' },
    { id: 'hero', label: 'Hero Banner', icon: Sparkles, desc: 'Main headline, badge, action buttons & hero image' },
    { id: 'branding', label: 'Logo & Site Identity', icon: Globe, desc: 'Site name, tagline, branding logo' },
    { id: 'contact', label: 'Header & Contact Details', icon: Phone, desc: 'Phone, WhatsApp, support email, address' },
    { id: 'stats', label: 'Key Statistics', icon: BarChart3, desc: 'Numerical counters and milestone labels' },
    { id: 'features', label: 'Why Katheval (Features)', icon: Layers, desc: 'Enterprise reliability highlights and badges' },
    { id: 'industries', label: 'Job Sectors & Trades', icon: Sliders, desc: 'Manage industry cards, counts, and job roles' },
    { id: 'cta', label: 'CTA Banner Block', icon: ArrowUpRight, desc: 'Configure call-to-action banner text & button' },
    { id: 'faq', label: 'FAQ Accordion Block', icon: HelpCircle, desc: 'Manage frequently asked questions & answers' },
    { id: 'pages', label: 'Pages (About/Legal)', icon: FileText, desc: 'Edit About Us, Privacy Policy & Terms and Conditions' },
  ];

  const sectionsToRender = getSections();

  return (
    <div className="flex flex-col h-[calc(100vh-80px)] -m-4 sm:-m-6 bg-[#0a0f1d] text-slate-200 overflow-hidden font-sans">
      
      {/* ── WordPress Top Control Bar ── */}
      <header className="h-14 bg-[#0f172a] border-b border-white/10 px-4 sm:px-6 flex items-center justify-between shrink-0 z-30">
        {/* Left: Branding & Status */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-md">
            <LayoutGrid className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-black text-white tracking-wide">KATHEVAL CUSTOMIZER</span>
              <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 text-[10px] font-bold border border-emerald-500/30">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Live Visual Sync
              </span>
            </div>
            <p className="text-[10px] text-slate-400 hidden md:block">Real-time WordPress-style site editor</p>
          </div>
        </div>

        {/* Center: Device Switcher */}
        <div className="flex items-center gap-1 bg-white/5 border border-white/10 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setDeviceMode('desktop')}
            className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
              deviceMode === 'desktop'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
            title="Desktop Fullscreen Preview"
          >
            <Monitor className="w-4 h-4" />
            <span className="hidden md:inline">Desktop</span>
          </button>
          <button
            type="button"
            onClick={() => setDeviceMode('tablet')}
            className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
              deviceMode === 'tablet'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
            title="Tablet (768px) Preview"
          >
            <Tablet className="w-4 h-4" />
            <span className="hidden md:inline">Tablet</span>
          </button>
          <button
            type="button"
            onClick={() => setDeviceMode('mobile')}
            className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
              deviceMode === 'mobile'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
            title="Mobile (390px) Preview"
          >
            <Smartphone className="w-4 h-4" />
            <span className="hidden md:inline">Mobile</span>
          </button>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            disabled={saving}
            className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-bold border border-white/10 transition-all flex items-center gap-1.5 disabled:opacity-50"
            title="Restore initial system defaults"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-black shadow-lg shadow-blue-500/25 transition-all flex items-center gap-2 disabled:opacity-50"
          >
            {saving ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Publishing...</span>
              </>
            ) : (
              <>
                <Save className="w-3.5 h-3.5" />
                <span>Publish</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* ── Status Toast ── */}
      {msg.text && (
        <div className={`py-2 px-4 text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
          msg.type === 'success'
            ? 'bg-emerald-600/90 text-white shadow-md'
            : 'bg-rose-600/90 text-white shadow-md'
        }`}>
          {msg.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>{msg.text}</span>
        </div>
      )}

      {/* ── Split Body Area ── */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* ── Left: WordPress Customizer Sidebar ── */}
        <aside className="w-full sm:w-[420px] shrink-0 bg-[#0f172a] border-r border-white/10 flex flex-col overflow-y-auto admin-scrollbar">
          
          {/* Panel Selector Header */}
          <div className="p-4 border-b border-white/10 bg-white/3">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
              Customizer Panels:
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {panels.slice(0, 6).map(p => {
                const Icon = p.icon;
                const active = activePanel === p.id;
                return (
                  <button
                    key={p.id}
                    onClick={() => setActivePanel(p.id)}
                    className={`p-2 rounded-xl text-[11px] font-bold border transition-all flex flex-col items-center text-center gap-1 ${
                      active
                        ? 'bg-blue-600 text-white border-blue-500 shadow-md shadow-blue-500/20'
                        : 'bg-white/5 text-slate-300 border-white/8 hover:bg-white/10'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="truncate w-full leading-tight">{p.label.split(' ')[0]}</span>
                  </button>
                );
              })}
            </div>
            <div className="grid grid-cols-3 gap-1.5 mt-1.5">
              {panels.slice(6, 9).map(p => {
                const Icon = p.icon;
                const active = activePanel === p.id;
                return (
                  <button
                    key={p.id}
                    onClick={() => setActivePanel(p.id)}
                    className={`p-2 rounded-xl text-[11px] font-bold border transition-all flex flex-col items-center text-center gap-1 ${
                      active
                        ? 'bg-blue-600 text-white border-blue-500 shadow-md shadow-blue-500/20'
                        : 'bg-white/5 text-slate-300 border-white/8 hover:bg-white/10'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="truncate w-full leading-tight">{p.label.split(' ')[0]}</span>
                  </button>
                );
              })}
            </div>
            {panels.length > 9 && (
              <div className="grid grid-cols-1 gap-1.5 mt-1.5">
                {panels.slice(9).map(p => {
                  const Icon = p.icon;
                  const active = activePanel === p.id;
                  return (
                    <button
                      key={p.id}
                      onClick={() => setActivePanel(p.id)}
                      className={`p-2 rounded-xl text-[11px] font-bold border transition-all flex items-center justify-center gap-2 ${
                        active
                          ? 'bg-blue-600 text-white border-blue-500 shadow-md shadow-blue-500/20'
                          : 'bg-white/5 text-slate-300 border-white/8 hover:bg-white/10'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{p.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Active Panel Content */}
          <div className="p-4 sm:p-5 flex-1 space-y-6">

            {/* 1. LAYOUT & BLOCKS (WordPress Block Manager) */}
            {activePanel === 'layout' && (
              <div className="space-y-4">
                <div className="border-b border-white/10 pb-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                      <LayoutGrid className="w-4 h-4 text-blue-400" /> Page Blocks & Sequence
                    </h3>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Reorder homepage sections, toggle display status, or add custom action banners.
                  </p>
                </div>

                {/* Add Block Buttons */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => addCustomSection('cta_banner')}
                    className="flex-1 py-2 px-3 rounded-xl bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 text-xs font-bold border border-blue-500/30 transition-all flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" /> + CTA Banner Block
                  </button>
                  <button
                    type="button"
                    onClick={() => addCustomSection('faq')}
                    className="flex-1 py-2 px-3 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 text-xs font-bold border border-purple-500/30 transition-all flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" /> + FAQ Block
                  </button>
                </div>

                {/* Section List Cards */}
                <div className="space-y-2.5">
                  {sectionsToRender.map((sec, idx) => {
                    const isFirst = idx === 0;
                    const isLast = idx === sectionsToRender.length - 1;
                    return (
                      <div
                        key={sec.id || idx}
                        className={`p-3 rounded-xl border transition-all ${
                          sec.enabled
                            ? 'bg-white/5 border-white/10 shadow-sm'
                            : 'bg-white/2 border-white/5 opacity-50'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="w-6 h-6 rounded-lg bg-white/10 text-slate-300 flex items-center justify-center text-[11px] font-bold shrink-0">
                              #{idx + 1}
                            </span>
                            <div className="truncate">
                              <p className="text-xs font-bold text-white truncate">{sec.name}</p>
                              <span className="text-[10px] text-blue-400 font-mono">{sec.type}</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            {/* Move Up */}
                            <button
                              type="button"
                              disabled={isFirst}
                              onClick={() => moveSection(idx, -1)}
                              className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-slate-300 disabled:opacity-20"
                              title="Move Up"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>

                            {/* Move Down */}
                            <button
                              type="button"
                              disabled={isLast}
                              onClick={() => moveSection(idx, 1)}
                              className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-slate-300 disabled:opacity-20"
                              title="Move Down"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>

                            {/* Visibility Toggle */}
                            <button
                              type="button"
                              onClick={() => toggleSection(idx)}
                              className={`p-1.5 rounded-lg border text-xs font-bold ${
                                sec.enabled
                                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                                  : 'bg-white/5 text-slate-500 border-white/10'
                              }`}
                              title={sec.enabled ? 'Section is Live' : 'Section is Hidden'}
                            >
                              {sec.enabled ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                            </button>

                            {/* Delete custom section */}
                            {(sec.type === 'cta_banner' || sec.type === 'faq' || sec.id.includes('_')) && (
                              <button
                                type="button"
                                onClick={() => removeSection(idx)}
                                className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/10"
                                title="Remove Block"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Background Theme Selector */}
                        <div className="mt-2.5 pt-2 border-t border-white/5 flex items-center justify-between text-[11px]">
                          <span className="text-slate-400">Background:</span>
                          <select
                            value={sec.bgStyle || 'white'}
                            onChange={e => updateSectionProp(idx, 'bgStyle', e.target.value)}
                            className="bg-slate-800 border border-white/10 rounded-lg px-2 py-1 text-xs text-white focus:outline-none"
                          >
                            <option value="white">Clean White</option>
                            <option value="slate">Soft Gray</option>
                            <option value="blue">Executive Blue</option>
                            <option value="dark">Dark Theme</option>
                            <option value="gradient">Subtle Gradient</option>
                          </select>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 2. HERO BANNER */}
            {activePanel === 'hero' && (
              <div className="space-y-4">
                <div className="border-b border-white/10 pb-3">
                  <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-blue-400" /> Hero & Welcome Banner
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-1">Edit primary headlines, action button text and hero media.</p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Top Badge Text</label>
                  <input
                    type="text"
                    value={content.hero?.badge || ''}
                    onChange={e => updateNestedState('hero.badge', e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Headline Part 1</label>
                  <input
                    type="text"
                    value={content.hero?.titlePart1 || ''}
                    onChange={e => updateNestedState('hero.titlePart1', e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Highlighted Title (Gradient Text)</label>
                  <input
                    type="text"
                    value={content.hero?.titleHighlight || ''}
                    onChange={e => updateNestedState('hero.titleHighlight', e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Subtitle Description</label>
                  <textarea
                    rows={3}
                    value={content.hero?.subtitle || ''}
                    onChange={e => updateNestedState('hero.subtitle', e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 resize-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 mb-1">Worker CTA Button</label>
                    <input
                      type="text"
                      value={content.hero?.ctaCandidateText || ''}
                      onChange={e => updateNestedState('hero.ctaCandidateText', e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 mb-1">Employer CTA Button</label>
                    <input
                      type="text"
                      value={content.hero?.ctaEmployerText || ''}
                      onChange={e => updateNestedState('hero.ctaEmployerText', e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                {/* Hero Highlight Pills */}
                <div className="pt-2 border-t border-white/10 space-y-2">
                  <label className="block text-xs font-bold text-slate-300">Highlight Badges (3 Pills)</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[0, 1, 2].map(idx => {
                      const defaults = ['Job', 'Visa', 'Tour'];
                      const currentList = content.hero?.highlights && content.hero.highlights.length > 0
                        ? content.hero.highlights
                        : defaults.map((label, i) => ({ label, color: ['blue', 'amber', 'emerald'][i] }));
                      const item = currentList[idx] || { label: defaults[idx], color: ['blue', 'amber', 'emerald'][idx] };
                      return (
                        <input
                          key={idx}
                          type="text"
                          value={item.label || ''}
                          placeholder={defaults[idx]}
                          onChange={e => {
                            const copy = [...currentList];
                            while (copy.length < 3) {
                              const i = copy.length;
                              copy.push({ label: defaults[i], color: ['blue', 'amber', 'emerald'][i] });
                            }
                            copy[idx] = { ...copy[idx], label: e.target.value };
                            updateNestedState('hero.highlights', copy);
                          }}
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500"
                        />
                      );
                    })}
                  </div>
                </div>

                {/* Hero Image Upload */}
                <div className="pt-2 border-t border-white/10 space-y-2">
                  <label className="block text-xs font-bold text-slate-300">Custom Hero Banner / Graphic (Optional)</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={content.hero?.heroImageUrl || ''}
                      placeholder="Image URL or upload"
                      onChange={e => updateNestedState('hero.heroImageUrl', e.target.value)}
                      className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none"
                    />
                    <label className="px-3 py-1.5 rounded-xl bg-blue-600/30 hover:bg-blue-600/50 text-blue-300 border border-blue-500/40 text-xs font-bold cursor-pointer transition-all flex items-center gap-1 shrink-0">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{uploading ? 'Uploading...' : 'Upload'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={e => handleImageUpload(e, 'hero.heroImageUrl')}
                      />
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* 3. LOGO & SITE IDENTITY */}
            {activePanel === 'branding' && (
              <div className="space-y-4">
                <div className="border-b border-white/10 pb-3">
                  <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                    <Globe className="w-4 h-4 text-blue-400" /> Logo & Site Identity
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-1">Official agency branding and logo configuration.</p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Company / Site Name</label>
                  <input
                    type="text"
                    value={content.general?.siteName || ''}
                    onChange={e => updateNestedState('general.siteName', e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Tagline</label>
                  <input
                    type="text"
                    value={content.general?.tagline || ''}
                    onChange={e => updateNestedState('general.tagline', e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                {/* Logo Preview and Upload */}
                <div className="pt-2 space-y-2">
                  <label className="block text-xs font-bold text-slate-300">Brand Logo</label>
                  <div className="p-3 bg-white/5 border border-white/10 rounded-xl flex items-center gap-4">
                    <div className="w-24 h-14 bg-white rounded-lg flex items-center justify-center p-1 border border-slate-200 shrink-0">
                      <img
                        src={content.general?.logoUrl || '/logo.jpeg'}
                        alt="Logo Preview"
                        className="max-h-12 max-w-[90px] object-contain"
                        onError={e => { e.target.src = '/logo.jpeg'; }}
                      />
                    </div>
                    <div className="flex-1 space-y-2">
                      <label className="w-full py-1.5 px-3 rounded-lg bg-blue-600/30 hover:bg-blue-600/50 text-blue-300 border border-blue-500/40 text-xs font-bold cursor-pointer transition-all flex items-center justify-center gap-1.5">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload New Logo</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={e => handleImageUpload(e, 'general.logoUrl')}
                        />
                      </label>
                      <input
                        type="text"
                        value={content.general?.logoUrl || ''}
                        placeholder="/logo.jpeg or https://..."
                        onChange={e => updateNestedState('general.logoUrl', e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-[11px] text-white focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 4. HEADER & CONTACT DETAILS */}
            {activePanel === 'contact' && (
              <div className="space-y-4">
                <div className="border-b border-white/10 pb-3">
                  <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                    <Phone className="w-4 h-4 text-blue-400" /> Header & Contact Info
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-1">Telephone, WhatsApp, operations email, and footer address.</p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={content.general?.phone || ''}
                    onChange={e => updateNestedState('general.phone', e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">WhatsApp Number (with country code)</label>
                  <input
                    type="text"
                    value={content.general?.whatsappNumber || ''}
                    placeholder="e.g. 919733621111"
                    onChange={e => updateNestedState('general.whatsappNumber', e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Support Email</label>
                  <input
                    type="email"
                    value={content.general?.supportEmail || ''}
                    onChange={e => updateNestedState('general.supportEmail', e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Operations Email</label>
                  <input
                    type="email"
                    value={content.general?.email || ''}
                    onChange={e => updateNestedState('general.email', e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Headquarters & Office Address</label>
                  <input
                    type="text"
                    value={content.general?.address || ''}
                    onChange={e => updateNestedState('general.address', e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Footer Copyright Notice</label>
                  <input
                    type="text"
                    value={content.general?.copyrightText || ''}
                    onChange={e => updateNestedState('general.copyrightText', e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>
            )}

            {/* 5. KEY STATISTICS */}
            {activePanel === 'stats' && (
              <div className="space-y-4">
                <div className="border-b border-white/10 pb-3">
                  <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                    <BarChart3 className="w-4 h-4 text-emerald-400" /> Milestone Counters
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-1">4 prominent counter boxes displayed across the site.</p>
                </div>

                <div className="space-y-3">
                  {(content.stats || []).map((s, idx) => (
                    <div key={idx} className="p-3 bg-white/5 border border-white/10 rounded-xl space-y-2">
                      <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">Stat #{idx + 1}</span>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[10px] text-slate-400 mb-0.5">Value (e.g. 12,500+)</label>
                          <input
                            type="text"
                            value={s.value || ''}
                            onChange={e => {
                              const copy = [...content.stats];
                              copy[idx] = { ...copy[idx], value: e.target.value };
                              updateNestedState('stats', copy);
                            }}
                            className="w-full bg-white/5 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-slate-400 mb-0.5">Label Title</label>
                          <input
                            type="text"
                            value={s.label || ''}
                            onChange={e => {
                              const copy = [...content.stats];
                              copy[idx] = { ...copy[idx], label: e.target.value };
                              updateNestedState('stats', copy);
                            }}
                            className="w-full bg-white/5 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 6. WHY KATHEVAL FEATURES */}
            {activePanel === 'features' && (
              <div className="space-y-4">
                <div className="border-b border-white/10 pb-3">
                  <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-violet-400" /> Why Katheval (Features)
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-1">Enterprise reliability badges and capability descriptions.</p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Section Badge</label>
                  <input
                    type="text"
                    value={content.features?.badge || ''}
                    onChange={e => updateNestedState('features.badge', e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Main Headline</label>
                  <input
                    type="text"
                    value={content.features?.headline || ''}
                    onChange={e => updateNestedState('features.headline', e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                  />
                </div>

                <div className="space-y-3 pt-2">
                  {(content.features?.items || []).map((feat, idx) => (
                    <div key={idx} className="p-3 bg-white/5 border border-white/10 rounded-xl space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-violet-300">Feature Card #{idx + 1}</span>
                        <input
                          type="text"
                          value={feat.badge || ''}
                          placeholder="Badge"
                          onChange={e => {
                            const copy = [...content.features.items];
                            copy[idx] = { ...copy[idx], badge: e.target.value };
                            updateNestedState('features.items', copy);
                          }}
                          className="w-24 bg-white/10 rounded px-2 py-0.5 text-[10px] text-right text-violet-300"
                        />
                      </div>
                      <input
                        type="text"
                        value={feat.title || ''}
                        placeholder="Feature Title"
                        onChange={e => {
                          const copy = [...content.features.items];
                          copy[idx] = { ...copy[idx], title: e.target.value };
                          updateNestedState('features.items', copy);
                        }}
                        className="w-full bg-white/5 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white font-bold"
                      />
                      <textarea
                        rows={2}
                        value={feat.desc || ''}
                        placeholder="Description..."
                        onChange={e => {
                          const copy = [...content.features.items];
                          copy[idx] = { ...copy[idx], desc: e.target.value };
                          updateNestedState('features.items', copy);
                        }}
                        className="w-full bg-white/5 border border-white/10 rounded-lg px-2.5 py-1 text-[11px] text-slate-300 resize-none"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 7. JOB SECTORS */}
            {activePanel === 'industries' && (
              <div className="space-y-4">
                <div className="border-b border-white/10 pb-3 flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                      <Sliders className="w-4 h-4 text-amber-400" /> Job Sectors & Trades
                    </h3>
                    <p className="text-[11px] text-slate-400 mt-1">Primary industries supplied with manpower.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const copy = [...(content.industries?.sectors || [])];
                      copy.push({
                        id: 'sector_' + Date.now(),
                        name: 'New Industry Sector',
                        count: '500+ Deployed',
                        roles: 'Key positions & technical trades'
                      });
                      updateNestedState('industries.sectors', copy);
                    }}
                    className="p-1.5 rounded-lg bg-blue-600/30 text-blue-300 text-xs font-bold border border-blue-500/30 flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add
                  </button>
                </div>

                <div className="space-y-3">
                  {(content.industries?.sectors || []).map((sec, idx) => (
                    <div key={idx} className="p-3 bg-white/5 border border-white/10 rounded-xl space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-amber-400 uppercase">Sector #{idx + 1}</span>
                        <button
                          type="button"
                          onClick={() => {
                            const copy = content.industries.sectors.filter((_, i) => i !== idx);
                            updateNestedState('industries.sectors', copy);
                          }}
                          className="text-slate-500 hover:text-rose-400"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                      <input
                        type="text"
                        value={sec.name || ''}
                        placeholder="Sector Name"
                        onChange={e => {
                          const copy = [...content.industries.sectors];
                          copy[idx] = { ...copy[idx], name: e.target.value };
                          updateNestedState('industries.sectors', copy);
                        }}
                        className="w-full bg-white/5 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white font-bold"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={sec.count || ''}
                          placeholder="Deployed Count (e.g. 1,420+)"
                          onChange={e => {
                            const copy = [...content.industries.sectors];
                            copy[idx] = { ...copy[idx], count: e.target.value };
                            updateNestedState('industries.sectors', copy);
                          }}
                          className="w-full bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-[11px] text-white"
                        />
                        <input
                          type="text"
                          value={sec.roles || ''}
                          placeholder="Roles summary"
                          onChange={e => {
                            const copy = [...content.industries.sectors];
                            copy[idx] = { ...copy[idx], roles: e.target.value };
                            updateNestedState('industries.sectors', copy);
                          }}
                          className="w-full bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-[11px] text-white"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 8. CTA BANNER SETTINGS */}
            {activePanel === 'cta' && (
              <div className="space-y-4">
                <div className="border-b border-white/10 pb-3">
                  <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                    <ArrowUpRight className="w-4 h-4 text-blue-400" /> Call-to-Action Banner Settings
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-1">High-converting full-width banner configuration.</p>
                </div>

                {sectionsToRender.filter(s => s.type === 'cta_banner').map((sec, idx) => {
                  const originalIdx = sectionsToRender.findIndex(s => s.id === sec.id);
                  return (
                    <div key={sec.id} className="space-y-3 bg-white/3 p-3.5 rounded-xl border border-white/10">
                      <div>
                        <label className="block text-xs font-bold text-slate-300 mb-1">Banner Title</label>
                        <input
                          type="text"
                          value={sec.title || ''}
                          onChange={e => updateSectionProp(originalIdx, 'title', e.target.value)}
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-300 mb-1">Subtitle</label>
                        <textarea
                          rows={2}
                          value={sec.subtitle || ''}
                          onChange={e => updateSectionProp(originalIdx, 'subtitle', e.target.value)}
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white resize-none"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-300 mb-1">Button Text</label>
                          <input
                            type="text"
                            value={sec.buttonText || ''}
                            onChange={e => updateSectionProp(originalIdx, 'buttonText', e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-2.5 py-1.5 text-xs text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-300 mb-1">Action Form</label>
                          <select
                            value={sec.action || 'employer'}
                            onChange={e => updateSectionProp(originalIdx, 'action', e.target.value)}
                            className="w-full bg-slate-800 border border-white/10 rounded-xl px-2 py-1.5 text-xs text-white"
                          >
                            <option value="employer">Open Employer Request</option>
                            <option value="candidate">Open Candidate Application</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* 9. FAQ ACCORDION SETTINGS */}
            {activePanel === 'faq' && (
              <div className="space-y-4">
                <div className="border-b border-white/10 pb-3">
                  <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                    <HelpCircle className="w-4 h-4 text-violet-400" /> FAQ Knowledge Base
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-1">Frequently asked questions and detailed answers.</p>
                </div>

                {sectionsToRender.filter(s => s.type === 'faq').map((sec, sIdx) => {
                  const originalIdx = sectionsToRender.findIndex(s => s.id === sec.id);
                  return (
                    <div key={sec.id} className="space-y-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-300 mb-1">Section Title</label>
                        <input
                          type="text"
                          value={sec.title || ''}
                          onChange={e => updateSectionProp(originalIdx, 'title', e.target.value)}
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                        />
                      </div>

                      <div className="space-y-2 pt-1">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-slate-400">Questions ({sec.items?.length || 0})</span>
                          <button
                            type="button"
                            onClick={() => {
                              const items = [...(sec.items || [])];
                              items.push({ q: 'New question title?', a: 'Detailed answer response.' });
                              updateSectionProp(originalIdx, 'items', items);
                            }}
                            className="px-2 py-1 rounded bg-violet-600/30 text-violet-300 text-[11px] font-bold"
                          >
                            + Add Question
                          </button>
                        </div>

                        {(sec.items || []).map((faqItem, fIdx) => (
                          <div key={fIdx} className="p-3 bg-white/5 border border-white/10 rounded-xl space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <input
                                type="text"
                                value={faqItem.q || ''}
                                placeholder="Question text..."
                                onChange={e => {
                                  const items = [...sec.items];
                                  items[fIdx] = { ...items[fIdx], q: e.target.value };
                                  updateSectionProp(originalIdx, 'items', items);
                                }}
                                className="flex-1 bg-transparent border-b border-white/10 text-xs font-bold text-white pb-1 focus:outline-none"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  const items = sec.items.filter((_, i) => i !== fIdx);
                                  updateSectionProp(originalIdx, 'items', items);
                                }}
                                className="text-slate-500 hover:text-rose-400"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <textarea
                              rows={2}
                              value={faqItem.a || ''}
                              placeholder="Answer explanation..."
                              onChange={e => {
                                const items = [...sec.items];
                                items[fIdx] = { ...items[fIdx], a: e.target.value };
                                updateSectionProp(originalIdx, 'items', items);
                              }}
                              className="w-full bg-transparent text-[11px] text-slate-300 resize-none focus:outline-none"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* 10. ABOUT US, PRIVACY POLICY & TERMS */}
            {activePanel === 'pages' && (
              <div className="space-y-5">
                <div className="border-b border-white/10 pb-3">
                  <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-blue-400" /> About Us, Privacy Policy & Terms
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Edit your company About page, Privacy Policy, and Terms & Conditions.
                  </p>
                </div>

                {[
                  { key: 'about', label: 'About Us Page' },
                  { key: 'privacy', label: 'Privacy Policy' },
                  { key: 'terms', label: 'Terms & Conditions' }
                ].map(pg => (
                  <div key={pg.key} className="p-3.5 bg-white/5 border border-white/10 rounded-xl space-y-2.5">
                    <span className="text-[11px] font-bold text-blue-400 uppercase tracking-wider block">
                      {pg.label}
                    </span>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-300 mb-1">Page Title</label>
                      <input
                        type="text"
                        value={content.pages?.[pg.key]?.title || ''}
                        onChange={e => updateNestedState(`pages.${pg.key}.title`, e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-300 mb-1">Subtitle</label>
                      <input
                        type="text"
                        value={content.pages?.[pg.key]?.subtitle || ''}
                        onChange={e => updateNestedState(`pages.${pg.key}.subtitle`, e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-300 mb-1">Content Body</label>
                      <textarea
                        rows={5}
                        value={content.pages?.[pg.key]?.body || ''}
                        onChange={e => updateNestedState(`pages.${pg.key}.body`, e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-lg px-2.5 py-2 text-xs text-slate-200 focus:outline-none focus:border-blue-500 resize-y"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

          </div>
        </aside>

        {/* ── Right: Live Interactive Responsive Preview ── */}
        <main className="flex-1 bg-[#070b14] overflow-y-auto flex flex-col items-center p-3 sm:p-6 admin-scrollbar">
          
          <div className="w-full flex items-center justify-between pb-3 text-xs text-slate-400 border-b border-white/5 mb-4">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span>Live Website Preview</span>
            </span>
            <span className="text-[11px] text-slate-500 font-mono">
              Viewport: {deviceMode === 'desktop' ? '100% Fluid' : deviceMode === 'tablet' ? '768px (Tablet)' : '390px (Mobile)'}
            </span>
          </div>

          {/* Device Frame */}
          <div
            className={`w-full bg-white text-slate-900 shadow-2xl transition-all duration-300 origin-top overflow-hidden ${
              deviceMode === 'desktop'
                ? 'max-w-full rounded-2xl border border-slate-200'
                : deviceMode === 'tablet'
                ? 'max-w-[768px] rounded-3xl border-8 border-slate-800 shadow-2xl my-auto'
                : 'max-w-[390px] rounded-[40px] border-[10px] border-slate-800 shadow-2xl my-auto'
            }`}
            style={{ minHeight: '600px' }}
          >
            {/* Device mock browser top bar */}
            <div className="bg-slate-100 border-b border-slate-200 px-4 py-2 flex items-center justify-between text-[11px] text-slate-500 rounded-t-xl select-none">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-400/80 inline-block" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80 inline-block" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80 inline-block" />
              </div>
              <div className="bg-white px-4 py-0.5 rounded-md border border-slate-200 font-mono text-[10px] text-slate-600 shadow-sm flex items-center gap-1">
                <span>🔒 katheval.al</span>
              </div>
              <div className="w-6" />
            </div>

            {/* Live Render Tree */}
            <div className="overflow-x-hidden overflow-y-auto" style={{ maxHeight: deviceMode === 'desktop' ? 'none' : '720px' }}>
              <div
                style={
                  deviceMode === 'mobile'
                    ? {
                        transform: 'scale(0.45)',
                        transformOrigin: 'top left',
                        width: '222.22%'
                      }
                    : deviceMode === 'tablet'
                    ? {
                        transform: 'scale(0.65)',
                        transformOrigin: 'top left',
                        width: '153.85%'
                      }
                    : {}
                }
              >
              {/* Navbar */}
              <Navbar
                general={content.general}
                activeTab="home"
                setActiveTab={() => {}}
                onOpenCandidateModal={() => {}}
                onOpenEmployerModal={() => {}}
                onOpenAdminModal={() => {}}
              />

              {/* Dynamic Ordered Sections */}
              {sectionsToRender.map((sec) => {
                if (sec.enabled === false) return null;

                switch (sec.type) {
                  case 'hero':
                    return (
                      <Hero
                        key={sec.id}
                        content={content.hero}
                        stats={content.stats}
                        onOpenCandidateModal={() => {}}
                        onOpenEmployerModal={() => {}}
                      />
                    );
                  case 'stats':
                    return <StatsSection key={sec.id} stats={content.stats} />;
                  case 'jobs':
                    return <JobList key={sec.id} onApplyJob={() => {}} />;
                  case 'industries':
                    return (
                      <IndustryGrid
                        key={sec.id}
                        content={content.industries}
                        onSelectIndustry={() => {}}
                      />
                    );
                  case 'features':
                    return <FeaturesSection key={sec.id} content={content.features} />;
                  case 'cta_banner':
                    return (
                      <CtaBannerSection
                        key={sec.id}
                        config={sec}
                        onOpenEmployerModal={() => {}}
                        onOpenCandidateModal={() => {}}
                      />
                    );
                  case 'faq':
                    return <FaqSection key={sec.id} config={sec} />;
                  default:
                    return null;
                }
              })}

              {/* Footer */}
              <Footer
                general={content.general}
                onOpenCandidateModal={() => {}}
                onOpenEmployerModal={() => {}}
                onOpenAdminModal={() => {}}
              />
              </div>
            </div>
          </div>
        </main>
      </div>

    </div>
  );
}
