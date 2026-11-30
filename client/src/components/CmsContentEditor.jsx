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
  LayoutGrid, ArrowUp, ArrowDown, Settings, Move, Check, PlusCircle
} from 'lucide-react';

export default function CmsContentEditor({ onContentUpdated }) {
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [subTab, setSubTab] = useState('layout'); // 'layout' | 'general' | 'hero' | 'stats' | 'features' | 'industries' | 'preview'

  const loadContent = async () => {
    setLoading(true);
    try {
      const res = await fetchSiteContent();
      if (res.success && res.content) {
        setContent(res.content);
      }
    } catch (err) {
      setMsg({ type: 'error', text: 'İçerik yüklenemedi: ' + err.message });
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
        setMsg({ type: 'success', text: 'Tebrikler! Değişiklikler başarıyla kaydedildi ve sitede yayına alındı.' });
        if (onContentUpdated) onContentUpdated(content);
        setTimeout(() => setMsg({ type: '', text: '' }), 5000);
      } else {
        setMsg({ type: 'error', text: res.message || 'Kaydedilirken hata oluştu.' });
      }
    } catch (err) {
      setMsg({ type: 'error', text: 'Bağlantı hatası: ' + err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (!window.confirm('Tüm metin ve ayarları varsayılan fabrika ayarlarına döndürmek istediğinize emin misiniz?')) {
      return;
    }
    setSaving(true);
    try {
      const res = await resetSiteContent();
      if (res.success) {
        setContent(res.content);
        setMsg({ type: 'success', text: 'İçerikler varsayılan orijinal haline getirildi.' });
        if (onContentUpdated) onContentUpdated(res.content);
        setTimeout(() => setMsg({ type: '', text: '' }), 5000);
      }
    } catch (err) {
      setMsg({ type: 'error', text: 'Sıfırlama başarısız: ' + err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleImageUpload = async (e, targetPath) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Lütfen geçerli bir resim dosyası seçin (PNG, JPG, SVG, WebP).');
      return;
    }

    setUploading(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const res = await uploadContentImage(reader.result, file.name);
        if (res.success && res.url) {
          updateNestedState(targetPath, res.url);
          setMsg({ type: 'success', text: `Resim yüklendi: ${file.name}` });
          setTimeout(() => setMsg({ type: '', text: '' }), 4000);
        } else {
          alert(res.message || 'Resim yüklenemedi.');
        }
      } catch (err) {
        alert('Görsel yüklenirken hata oluştu: ' + err.message);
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

  // ── Layout (Page Builder) Handlers ──
  const getSections = () => {
    return content.layout?.sections || [
      { id: "hero", type: "hero", name: "Hero / Ana Banner", enabled: true, bgStyle: "gradient" },
      { id: "stats", type: "stats", name: "İstatistik Sayaçları", enabled: true, bgStyle: "white" },
      { id: "jobs", type: "jobs", name: "Açık İş Pozisyonları Vitrini", enabled: true, bgStyle: "white" },
      { id: "industries", type: "industries", name: "İşgücü Sektörleri (Labor Sectors)", enabled: true, bgStyle: "white" },
      { id: "features", type: "features", name: "Neden Katheval (Kurumsal Özellikler)", enabled: true, bgStyle: "slate" },
      { id: "cta_banner", type: "cta_banner", name: "Özel Eylem Çağrısı (CTA Banner)", enabled: true, bgStyle: "blue", title: "Uluslararası Projeniz İçin Kalifiye İşgücüne mi İhtiyacınız Var?", subtitle: "Trade testlerinden geçmiş hazır personellerimiz ve hızlı vize sürecimizle 14 günde sahanızdayız.", buttonText: "Hemen İşveren Talebi Oluştur", action: "employer" },
      { id: "faq", type: "faq", name: "Sıkça Sorulan Sorular (FAQ)", enabled: true, bgStyle: "white", title: "Sıkça Sorulan Sorular", subtitle: "İşgücü temini, vize işlemleri ve aday süreçleri hakkında merak edilenler", items: [{ q: "İşçilerin mesleki yeterlilikleri nasıl doğrulanıyor?", a: "Tüm adaylarımız pratik meslek testlerine tabi tutulur." }] }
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
        name: 'Yeni Eylem Çağrısı (CTA Banner)',
        enabled: true,
        bgStyle: 'blue',
        title: 'Özel Başlık: Uluslararası İşgücü Fırsatları',
        subtitle: 'Projeniz için hemen teklif ve hazır personel listesi alın.',
        buttonText: 'Hemen İletişime Geç',
        action: 'employer'
      });
    } else if (type === 'faq') {
      list.push({
        id,
        type: 'faq',
        name: 'Yeni SSS (FAQ) Alanı',
        enabled: true,
        bgStyle: 'white',
        title: 'Sıkça Sorulan Sorular',
        subtitle: 'Merak ettiğiniz tüm konular',
        items: [
          { q: 'Yeni soru başlığı?', a: 'Bu sorunun detaylı yanıtı buraya yazılır.' }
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
      <div className="flex flex-col items-center justify-center p-16 text-slate-400 space-y-3">
        <RefreshCw className="w-8 h-8 animate-spin text-blue-500" />
        <p className="text-sm">Sayfa içerikleri ve editör ayarları yükleniyor...</p>
      </div>
    );
  }

  const subTabs = [
    { id: 'layout', label: '🧱 Sayfa Alanları & Düzeni (Builder)', icon: LayoutGrid },
    { id: 'hero', label: 'Hero / Banner', icon: Sparkles },
    { id: 'general', label: 'Genel & İletişim', icon: Globe },
    { id: 'stats', label: 'İstatistikler', icon: BarChart3 },
    { id: 'features', label: 'Neden Katheval', icon: Layers },
    { id: 'industries', label: 'Sektörler', icon: Sliders },
    { id: 'preview', label: 'Canlı Önizleme', icon: Eye },
  ];

  return (
    <div className="space-y-6">
      {/* ── Header Toolbar ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-lg bg-blue-500/20 text-blue-300 border border-blue-500/30 text-xs font-bold flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-blue-400" /> WordPress Benzeri CMS Editörü
            </span>
            <span className="text-xs text-slate-400 hidden md:inline">· Kod yazmadan anında canlı yayın</span>
          </div>
          <h2 className="text-xl font-black text-white mt-1.5 tracking-tight">
            Web Sitesi Tasarım & İçerik Yönetimi
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Metinleri, logoyu, iletişim bilgilerini ve ana sayfa vitrinini buradan düzenleyip anında yayınlayabilirsiniz.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleReset}
            disabled={saving}
            className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 text-xs font-bold transition-all flex items-center gap-1.5 disabled:opacity-50"
            title="Tüm içerikleri orijinal fabrika ayarlarına döndür"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Varsayılana Dön</span>
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-black shadow-lg shadow-blue-500/25 transition-all flex items-center gap-2 disabled:opacity-50"
          >
            {saving ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Yayınlanıyor...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Değişiklikleri Yayınla</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* ── Status Message Alert ── */}
      {msg.text && (
        <div
          className={`p-4 rounded-xl border flex items-center gap-3 text-xs font-semibold transition-all ${
            msg.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300 shadow-lg shadow-emerald-500/10'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-300 shadow-lg shadow-rose-500/10'
          }`}
        >
          {msg.type === 'success' ? <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-400" /> : <AlertCircle className="w-5 h-5 shrink-0 text-rose-400" />}
          <span>{msg.text}</span>
        </div>
      )}

      {/* ── Navigation Tabs ── */}
      <div className="flex gap-1.5 p-1 rounded-2xl bg-white/5 border border-white/10 overflow-x-auto">
        {subTabs.map(t => {
          const Icon = t.icon;
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setSubTab(t.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
                active
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* ── 0. Tab: Sayfa Alanları & Düzeni (WordPress Page Builder) ── */}
      {subTab === 'layout' && (
        <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
            <div>
              <h3 className="text-base font-black text-white flex items-center gap-2">
                <LayoutGrid className="w-5 h-5 text-blue-400" /> Sayfa Blokları & Alan Sıralaması (Page Builder)
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Tıpkı WordPress / Elementor mantığıyla: Bölümlerin yerini yukarı/aşağı taşıyın, istemediğiniz alanları tek tıkla gizleyin veya yeni bloklar ekleyin.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => addCustomSection('cta_banner')}
                className="px-3 py-1.5 rounded-xl bg-blue-600/20 hover:bg-blue-600/40 text-blue-300 border border-blue-500/30 text-xs font-bold transition-all flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" /> + CTA Banner Bloğu
              </button>
              <button
                type="button"
                onClick={() => addCustomSection('faq')}
                className="px-3 py-1.5 rounded-xl bg-violet-600/20 hover:bg-violet-600/40 text-violet-300 border border-violet-500/30 text-xs font-bold transition-all flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" /> + SSS (FAQ) Bloğu
              </button>
            </div>
          </div>

          {/* Section Cards List */}
          <div className="space-y-3.5">
            {getSections().map((sec, idx) => {
              const isFirst = idx === 0;
              const isLast = idx === getSections().length - 1;
              return (
                <div
                  key={sec.id || idx}
                  className={`rounded-2xl border p-4.5 transition-all ${
                    sec.enabled
                      ? 'bg-white/5 border-white/12 shadow-sm'
                      : 'bg-white/2 border-white/5 opacity-60'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    {/* Left: Drag Index & Name */}
                    <div className="flex items-center gap-3">
                      <span className="w-7 h-7 rounded-xl bg-white/10 text-slate-300 flex items-center justify-center text-xs font-bold shrink-0">
                        #{idx + 1}
                      </span>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-bold text-white">{sec.name}</h4>
                          <span className="px-2 py-0.5 rounded-md bg-blue-500/20 text-blue-300 border border-blue-500/30 text-[10px] font-mono">
                            {sec.type}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {sec.enabled ? '🟢 Sitede aktif ve yayında' : '⚪ Gizli (Ziyaretçilere gösterilmez)'}
                        </p>
                      </div>
                    </div>

                    {/* Right: Controls (Move Up/Down, Toggle, Background, Delete) */}
                    <div className="flex items-center gap-2 shrink-0">
                      {/* Theme / BG Style */}
                      <select
                        value={sec.bgStyle || 'white'}
                        onChange={e => updateSectionProp(idx, 'bgStyle', e.target.value)}
                        className="bg-white/10 border border-white/10 rounded-xl px-2.5 py-1.5 text-xs text-slate-300 focus:outline-none"
                        title="Bölüm Arka Plan Teması"
                      >
                        <option value="white" className="bg-slate-900 text-white">Zemin: Beyaz</option>
                        <option value="slate" className="bg-slate-900 text-white">Zemin: Açık Gri</option>
                        <option value="blue" className="bg-slate-900 text-white">Zemin: Kurumsal Mavi</option>
                        <option value="dark" className="bg-slate-900 text-white">Zemin: Gece / Koyu</option>
                        <option value="gradient" className="bg-slate-900 text-white">Zemin: Degrade</option>
                      </select>

                      {/* Move Up */}
                      <button
                        type="button"
                        disabled={isFirst}
                        onClick={() => moveSection(idx, -1)}
                        className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                        title="Yukarı Taşı"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>

                      {/* Move Down */}
                      <button
                        type="button"
                        disabled={isLast}
                        onClick={() => moveSection(idx, 1)}
                        className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                        title="Aşağı Taşı"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>

                      {/* Toggle Visibility */}
                      <button
                        type="button"
                        onClick={() => toggleSection(idx)}
                        className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all flex items-center gap-1.5 ${
                          sec.enabled
                            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/30'
                            : 'bg-white/5 text-slate-400 border-white/10 hover:bg-white/10 hover:text-white'
                        }`}
                        title="Alanı Göster / Gizle"
                      >
                        {sec.enabled ? (
                          <>
                            <Eye className="w-3.5 h-3.5" />
                            <span>Açık</span>
                          </>
                        ) : (
                          <>
                            <EyeOff className="w-3.5 h-3.5" />
                            <span>Gizli</span>
                          </>
                        )}
                      </button>

                      {/* Delete Custom Block */}
                      {(sec.type === 'cta_banner' || sec.type === 'faq' || sec.id.includes('_')) && (
                        <button
                          type="button"
                          onClick={() => removeSection(idx)}
                          className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 border border-white/5 transition-all"
                          title="Bu Bloğu Sil"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Inline settings for CTA Banner */}
                  {sec.type === 'cta_banner' && (
                    <div className="mt-4 pt-4 border-t border-white/8 space-y-3 bg-white/3 p-3.5 rounded-xl">
                      <div className="text-[11px] font-bold text-blue-400 uppercase tracking-wider">
                        Eylem Çağrısı (CTA) Ayarları
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] text-slate-400 font-semibold mb-1">Banner Başlığı</label>
                          <input
                            type="text"
                            value={sec.title || ''}
                            onChange={e => updateSectionProp(idx, 'title', e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-slate-400 font-semibold mb-1">Buton Yazısı</label>
                          <input
                            type="text"
                            value={sec.buttonText || ''}
                            onChange={e => updateSectionProp(idx, 'buttonText', e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-[11px] text-slate-400 font-semibold mb-1">Alt Açıklama</label>
                          <input
                            type="text"
                            value={sec.subtitle || ''}
                            onChange={e => updateSectionProp(idx, 'subtitle', e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-slate-400 font-semibold mb-1">Buton Aksiyonu</label>
                          <select
                            value={sec.action || 'employer'}
                            onChange={e => updateSectionProp(idx, 'action', e.target.value)}
                            className="w-full bg-white/10 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none"
                          >
                            <option value="employer" className="bg-slate-900">İşveren Talep Formunu Aç</option>
                            <option value="candidate" className="bg-slate-900">Aday Başvuru Formunu Aç</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Inline settings for FAQ */}
                  {sec.type === 'faq' && (
                    <div className="mt-4 pt-4 border-t border-white/8 space-y-3 bg-white/3 p-3.5 rounded-xl">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-violet-400 uppercase tracking-wider">
                          Sıkça Sorulan Sorular (FAQ) Ayarları
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            const items = [...(sec.items || [])];
                            items.push({ q: 'Yeni soru başlığı?', a: 'Detaylı cevap açıklaması.' });
                            updateSectionProp(idx, 'items', items);
                          }}
                          className="px-2 py-1 rounded-md bg-violet-600/30 text-violet-300 text-[11px] font-bold border border-violet-500/30"
                        >
                          + Soru Ekle
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] text-slate-400 font-semibold mb-1">Bölüm Başlığı</label>
                          <input
                            type="text"
                            value={sec.title || ''}
                            onChange={e => updateSectionProp(idx, 'title', e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-slate-400 font-semibold mb-1">Alt Başlık</label>
                          <input
                            type="text"
                            value={sec.subtitle || ''}
                            onChange={e => updateSectionProp(idx, 'subtitle', e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500"
                          />
                        </div>
                      </div>

                      {/* Items */}
                      <div className="space-y-2 pt-2">
                        {(sec.items || []).map((faqItem, fIdx) => (
                          <div key={fIdx} className="p-2.5 rounded-lg bg-white/5 border border-white/8 space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <input
                                type="text"
                                value={faqItem.q || ''}
                                placeholder="Soru metni..."
                                onChange={e => {
                                  const items = [...sec.items];
                                  items[fIdx] = { ...items[fIdx], q: e.target.value };
                                  updateSectionProp(idx, 'items', items);
                                }}
                                className="flex-1 bg-transparent border-b border-white/10 text-xs font-bold text-white focus:outline-none focus:border-blue-500 pb-1"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  const items = sec.items.filter((_, i) => i !== fIdx);
                                  updateSectionProp(idx, 'items', items);
                                }}
                                className="text-slate-500 hover:text-rose-400 p-1"
                                title="Soruyu Sil"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                            <textarea
                              rows={2}
                              value={faqItem.a || ''}
                              placeholder="Cevap açıklaması..."
                              onChange={e => {
                                const items = [...sec.items];
                                items[fIdx] = { ...items[fIdx], a: e.target.value };
                                updateSectionProp(idx, 'items', items);
                              }}
                              className="w-full bg-transparent text-xs text-slate-300 focus:outline-none resize-none"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── 1. Tab: Genel & İletişim (General & Contact) ── */}
      {subTab === 'general' && (
        <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-6">
          <div className="border-b border-white/10 pb-4">
            <h3 className="text-base font-black text-white flex items-center gap-2">
              <Globe className="w-4 h-4 text-blue-400" /> Site Kimliği & İletişim Bilgileri
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Sitenin adı, kurumsal sloganı, iletişim telefonları ve logo görselini güncelleyin.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">Site Adı</label>
              <input
                type="text"
                value={content.general?.siteName || ''}
                onChange={e => updateNestedState('general.siteName', e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">Kurumsal Slogan (Tagline)</label>
              <input
                type="text"
                value={content.general?.tagline || ''}
                onChange={e => updateNestedState('general.tagline', e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">Telefon Numarası</label>
              <input
                type="text"
                value={content.general?.phone || ''}
                onChange={e => updateNestedState('general.phone', e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">WhatsApp Numarası (Ülke kodu ile)</label>
              <input
                type="text"
                value={content.general?.whatsappNumber || ''}
                placeholder="örn: 919733621111"
                onChange={e => updateNestedState('general.whatsappNumber', e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">Genel E-posta (Operasyon)</label>
              <input
                type="email"
                value={content.general?.email || ''}
                onChange={e => updateNestedState('general.email', e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">Destek E-postası (Navbar / İletişim)</label>
              <input
                type="email"
                value={content.general?.supportEmail || ''}
                onChange={e => updateNestedState('general.supportEmail', e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-300 mb-1.5">Ofis / Merkez Adresi</label>
              <input
                type="text"
                value={content.general?.address || ''}
                onChange={e => updateNestedState('general.address', e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-300 mb-1.5">Footer Telif Metni (Copyright)</label>
              <input
                type="text"
                value={content.general?.copyrightText || ''}
                onChange={e => updateNestedState('general.copyrightText', e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {/* Logo Management */}
          <div className="border-t border-white/10 pt-5 space-y-3">
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
              <Image className="w-3.5 h-3.5 text-blue-400" /> Logo Yönetimi
            </h4>
            <div className="flex flex-col sm:flex-row items-center gap-4 bg-white/5 p-4 rounded-xl border border-white/10">
              <div className="bg-white p-2 rounded-xl border border-slate-200 shadow-sm shrink-0 flex items-center justify-center w-36 h-16">
                <img
                  src={content.general?.logoUrl || '/logo.jpeg'}
                  alt="Site Logo Önizleme"
                  className="max-h-12 max-w-[120px] object-contain"
                  onError={e => { e.target.src = '/logo.jpeg'; }}
                />
              </div>
              <div className="flex-1 w-full space-y-2">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={content.general?.logoUrl || ''}
                    placeholder="/logo.jpeg veya https://..."
                    onChange={e => updateNestedState('general.logoUrl', e.target.value)}
                    className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                  <label className="px-3 py-2 rounded-xl bg-blue-600/30 hover:bg-blue-600/50 text-blue-300 border border-blue-500/40 text-xs font-bold cursor-pointer transition-all flex items-center gap-1.5 shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploading ? 'Yükleniyor...' : 'Yeni Logo Seç'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={e => handleImageUpload(e, 'general.logoUrl')}
                    />
                  </label>
                </div>
                <p className="text-[11px] text-slate-400">
                  Bilgisayarınızdan yeni bir logo yükleyebilir veya doğrudan harici bir resim linki girebilirsiniz.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── 2. Tab: Hero & Karşılama Banner (Hero Banner) ── */}
      {subTab === 'hero' && (
        <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-6">
          <div className="border-b border-white/10 pb-4">
            <h3 className="text-base font-black text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-blue-400" /> Hero & Karşılama Alanı (Banner)
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Ziyaretçilerin siteye girdiğinde ilk gördüğü dev başlık, slogan ve aksiyon butonlarını düzenleyin.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">Üst Rozet Metni (Badge)</label>
              <input
                type="text"
                value={content.hero?.badge || ''}
                onChange={e => updateNestedState('hero.badge', e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">Ana Başlık (1. Kısım)</label>
                <input
                  type="text"
                  value={content.hero?.titlePart1 || ''}
                  onChange={e => updateNestedState('hero.titlePart1', e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">Renkli Vurgulu Başlık (2. Kısım)</label>
                <input
                  type="text"
                  value={content.hero?.titleHighlight || ''}
                  onChange={e => updateNestedState('hero.titleHighlight', e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">Alt Açıklama (Subtitle Paragrafı)</label>
              <textarea
                rows={3}
                value={content.hero?.subtitle || ''}
                onChange={e => updateNestedState('hero.subtitle', e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500 resize-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">Aday Buton Yazısı (Sol Buton)</label>
                <input
                  type="text"
                  value={content.hero?.ctaCandidateText || ''}
                  onChange={e => updateNestedState('hero.ctaCandidateText', e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">İşveren Buton Yazısı (Sağ Buton)</label>
                <input
                  type="text"
                  value={content.hero?.ctaEmployerText || ''}
                  onChange={e => updateNestedState('hero.ctaEmployerText', e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            {/* Hero Highlights */}
            <div className="border-t border-white/10 pt-4">
              <label className="block text-xs font-bold text-slate-300 mb-2">Öne Çıkan 3 Rozet (Pills)</label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {(content.hero?.highlights || []).map((h, idx) => (
                  <div key={idx} className="bg-white/5 p-3 rounded-xl border border-white/10 space-y-2">
                    <span className="text-[10px] text-slate-400 font-bold">Rozet #{idx + 1}</span>
                    <input
                      type="text"
                      value={h.label || ''}
                      onChange={e => {
                        const copy = [...content.hero.highlights];
                        copy[idx] = { ...copy[idx], label: e.target.value };
                        updateNestedState('hero.highlights', copy);
                      }}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Optional Banner Image */}
            <div className="border-t border-white/10 pt-4 space-y-2">
              <label className="block text-xs font-bold text-slate-300">Özel Hero Arka Planı / Görseli (Opsiyonel)</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={content.hero?.heroImageUrl || ''}
                  placeholder="Görsel linki veya boş bırakabilirsiniz"
                  onChange={e => updateNestedState('hero.heroImageUrl', e.target.value)}
                  className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                />
                <label className="px-3.5 py-2 rounded-xl bg-blue-600/30 hover:bg-blue-600/50 text-blue-300 border border-blue-500/40 text-xs font-bold cursor-pointer transition-all flex items-center gap-1.5 shrink-0">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Resim Yükle</span>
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
        </div>
      )}

      {/* ── 3. Tab: İstatistikler (Stats) ── */}
      {subTab === 'stats' && (
        <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-6">
          <div className="border-b border-white/10 pb-4">
            <h3 className="text-base font-black text-white flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-emerald-400" /> Ana Sayfa İstatistik Sayaçları
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Ana sayfada gösterilen 4 büyük güven metriğini (Rakam ve Başlık) güncelleyin.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {(content.stats || []).map((s, idx) => (
              <div key={idx} className="bg-white/5 p-4 rounded-xl border border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-slate-400">Metrik #{idx + 1}</span>
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 font-semibold mb-1">Rakam / Değer</label>
                  <input
                    type="text"
                    value={s.value || ''}
                    placeholder="örn: 12,500+"
                    onChange={e => {
                      const copy = [...content.stats];
                      copy[idx] = { ...copy[idx], value: e.target.value };
                      updateNestedState('stats', copy);
                    }}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm font-black text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 font-semibold mb-1">Açıklama Başlığı</label>
                  <input
                    type="text"
                    value={s.label || ''}
                    placeholder="örn: Deployed Worldwide"
                    onChange={e => {
                      const copy = [...content.stats];
                      copy[idx] = { ...copy[idx], label: e.target.value };
                      updateNestedState('stats', copy);
                    }}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── 4. Tab: Neden Katheval (Features / About) ── */}
      {subTab === 'features' && (
        <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-6">
          <div className="border-b border-white/10 pb-4">
            <h3 className="text-base font-black text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-violet-400" /> Neden Katheval? (Kurumsal Özellikler)
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Şirketin güvenilirlik özelliklerini, sertifikalarını ve kurumsal avantajlarını düzenleyin.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">Bölüm Rozeti</label>
              <input
                type="text"
                value={content.features?.badge || ''}
                onChange={e => updateNestedState('features.badge', e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">Bölüm Ana Başlığı</label>
              <input
                type="text"
                value={content.features?.headline || ''}
                onChange={e => updateNestedState('features.headline', e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            {(content.features?.items || []).map((feat, idx) => (
              <div key={idx} className="bg-white/5 p-4 rounded-xl border border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-300">Özellik Kartı #{idx + 1}</span>
                  <input
                    type="text"
                    value={feat.badge || ''}
                    placeholder="Rozet (örn: Certified)"
                    onChange={e => {
                      const copy = [...content.features.items];
                      copy[idx] = { ...copy[idx], badge: e.target.value };
                      updateNestedState('features.items', copy);
                    }}
                    className="w-28 bg-white/10 border border-white/10 rounded-md px-2 py-1 text-[11px] text-right text-violet-300 focus:outline-none"
                  />
                </div>
                <div>
                  <input
                    type="text"
                    value={feat.title || ''}
                    placeholder="Kart Başlığı"
                    onChange={e => {
                      const copy = [...content.features.items];
                      copy[idx] = { ...copy[idx], title: e.target.value };
                      updateNestedState('features.items', copy);
                    }}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-sm font-bold text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <textarea
                    rows={2}
                    value={feat.desc || ''}
                    placeholder="Açıklama metni"
                    onChange={e => {
                      const copy = [...content.features.items];
                      copy[idx] = { ...copy[idx], desc: e.target.value };
                      updateNestedState('features.items', copy);
                    }}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-blue-500 resize-none"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── 5. Tab: Sektörler & Hizmetler (Industries) ── */}
      {subTab === 'industries' && (
        <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-6">
          <div className="border-b border-white/10 pb-4">
            <h3 className="text-base font-black text-white flex items-center gap-2">
              <Sliders className="w-4 h-4 text-amber-400" /> İşgücü Temini Sektörleri & Hizmetler
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              İşverenlere sunduğunuz sektör kartlarını düzenleyin, yenilerini ekleyin veya silin.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">Bölüm Rozeti</label>
              <input
                type="text"
                value={content.industries?.badge || ''}
                onChange={e => updateNestedState('industries.badge', e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">Bölüm Başlığı</label>
              <input
                type="text"
                value={content.industries?.headline || ''}
                onChange={e => updateNestedState('industries.headline', e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-300 mb-1.5">Alt Açıklama (Subtitle)</label>
              <input
                type="text"
                value={content.industries?.subtitle || ''}
                onChange={e => updateNestedState('industries.subtitle', e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {/* Dynamic Sectors List */}
          <div className="space-y-3 pt-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Aktif Sektör Kartları</h4>
              <button
                type="button"
                onClick={() => {
                  const copy = [...(content.industries?.sectors || [])];
                  copy.push({
                    id: 'sector_' + Date.now(),
                    name: 'Yeni Sektör Başlığı',
                    count: '500+ Deployed',
                    roles: 'Pozisyonlar ve Branşlar'
                  });
                  updateNestedState('industries.sectors', copy);
                }}
                className="px-3 py-1.5 rounded-xl bg-blue-600/30 hover:bg-blue-600/50 text-blue-300 border border-blue-500/40 text-xs font-bold transition-all flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" /> Yeni Sektör Ekle
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(content.industries?.sectors || []).map((sec, idx) => (
                <div key={idx} className="bg-white/5 p-4 rounded-xl border border-white/10 space-y-3 relative group">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-400">Sektör #{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() => {
                        const copy = content.industries.sectors.filter((_, i) => i !== idx);
                        updateNestedState('industries.sectors', copy);
                      }}
                      className="p-1 rounded-md text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                      title="Sektörü Kaldır"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div>
                    <label className="block text-[11px] text-slate-400 font-semibold mb-1">Sektör Adı</label>
                    <input
                      type="text"
                      value={sec.name || ''}
                      onChange={e => {
                        const copy = [...content.industries.sectors];
                        copy[idx] = { ...copy[idx], name: e.target.value };
                        updateNestedState('industries.sectors', copy);
                      }}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-sm font-bold text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] text-slate-400 font-semibold mb-1">İşçi Sayısı / Metrik</label>
                      <input
                        type="text"
                        value={sec.count || ''}
                        onChange={e => {
                          const copy = [...content.industries.sectors];
                          copy[idx] = { ...copy[idx], count: e.target.value };
                          updateNestedState('industries.sectors', copy);
                        }}
                        className="w-full bg-white/5 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 font-semibold mb-1">Sektör ID / Kod</label>
                      <input
                        type="text"
                        value={sec.id || ''}
                        onChange={e => {
                          const copy = [...content.industries.sectors];
                          copy[idx] = { ...copy[idx], id: e.target.value };
                          updateNestedState('industries.sectors', copy);
                        }}
                        className="w-full bg-white/5 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-slate-400 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] text-slate-400 font-semibold mb-1">Meslekler / Roller</label>
                    <input
                      type="text"
                      value={sec.roles || ''}
                      onChange={e => {
                        const copy = [...content.industries.sectors];
                        copy[idx] = { ...copy[idx], roles: e.target.value };
                        updateNestedState('industries.sectors', copy);
                      }}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── 6. Tab: Canlı Önizleme (Live Preview) ── */}
      {subTab === 'preview' && (
        <div className="space-y-6">
          <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-300 text-xs flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Eye className="w-4 h-4 text-blue-400" />
              <span>Bu alan, yaptığınız metin ve görsel değişikliklerinin ana sayfadaki canlı yansımasını gösterir.</span>
            </span>
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs"
            >
              {saving ? 'Kaydediliyor...' : 'Şimdi Yayınla'}
            </button>
          </div>

          {/* Mini Mockup Preview */}
          <div className="bg-white rounded-3xl p-6 sm:p-10 text-slate-900 border border-slate-200 shadow-2xl space-y-10">
            {/* Mockup Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <img
                  src={content.general?.logoUrl || '/logo.jpeg'}
                  alt="Logo"
                  className="h-8 w-auto object-contain"
                  onError={e => { e.target.src = '/logo.jpeg'; }}
                />
                <span className="font-bold text-sm text-slate-800">{content.general?.siteName}</span>
              </div>
              <div className="text-xs text-slate-500 font-medium hidden sm:flex items-center gap-3">
                <span>{content.general?.phone}</span>
                <span>·</span>
                <span>{content.general?.email}</span>
              </div>
            </div>

            {/* Mockup Hero */}
            <div className="text-center space-y-5 max-w-2xl mx-auto py-6">
              <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
                {content.hero?.badge}
              </span>
              <h1 className="text-3xl sm:text-4xl font-black text-slate-900 leading-tight">
                {content.hero?.titlePart1}{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-700 via-sky-600 to-emerald-600">
                  {content.hero?.titleHighlight}
                </span>
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed">
                {content.hero?.subtitle}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <span className="px-5 py-2.5 rounded-xl bg-blue-600 text-white font-bold text-xs shadow-md shadow-blue-500/30">
                  {content.hero?.ctaCandidateText}
                </span>
                <span className="px-5 py-2.5 rounded-xl bg-slate-900 text-white font-bold text-xs shadow-md">
                  {content.hero?.ctaEmployerText}
                </span>
              </div>
            </div>

            {/* Mockup Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-slate-100">
              {(content.stats || []).map((s, i) => (
                <div key={i} className="text-center p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <p className="text-xl font-black text-slate-900">{s.value}</p>
                  <p className="text-[11px] text-slate-500 font-medium mt-0.5">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
