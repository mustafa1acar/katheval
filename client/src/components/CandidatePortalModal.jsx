import React, { useState, useEffect } from 'react';
import { candidateLogin, candidateSignup, fetchCandidateMe } from '../services/api';
import {
  X, User, Mail, Lock, Phone, LogIn, UserPlus, CheckCircle2,
  Clock, AlertCircle, RefreshCw, LogOut, Briefcase, MapPin, FileText
} from 'lucide-react';

const STATUS_INFO = {
  'Pending Review': {
    cls: 'bg-amber-50 text-amber-700 border-amber-200',
    desc: 'Your application has been received and is being reviewed by our recruitment team.'
  },
  'Interview Scheduled': {
    cls: 'bg-blue-50 text-blue-700 border-blue-200',
    desc: 'Your profile passed initial screening. Our coordinators will contact you for an interview.'
  },
  'Deployed': {
    cls: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    desc: 'Approved and cleared for deployment!'
  },
  'Archived': {
    cls: 'bg-slate-100 text-slate-600 border-slate-200',
    desc: 'This application has been archived.'
  }
};

export default function CandidatePortalModal({ isOpen, onClose, onOpenApplyModal, onSessionChange }) {
  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [user, setUser] = useState(null);
  const [applications, setApplications] = useState([]);
  const [token, setToken] = useState(() => localStorage.getItem('katheval_candidate_token') || '');

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadProfile = async (activeToken) => {
    if (!activeToken) return;
    setLoading(true);
    try {
      const res = await fetchCandidateMe(activeToken);
      if (res.success) {
        setUser(res.user);
        setApplications(res.applications || []);
        if (onSessionChange) onSessionChange(res.user);
      } else {
        localStorage.removeItem('katheval_candidate_token');
        setToken('');
        setUser(null);
      }
    } catch {
      // ignore transient network errors
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && token) {
      loadProfile(token);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = mode === 'signup'
        ? await candidateSignup({ full_name: fullName, email, phone, password })
        : await candidateLogin({ email, password });

      if (res.success && res.token) {
        localStorage.setItem('katheval_candidate_token', res.token);
        setToken(res.token);
        setUser(res.user);
        setApplications(res.applications || []);
        if (onSessionChange) onSessionChange(res.user);
      } else {
        setError(res.message || 'Authentication failed.');
      }
    } catch (err) {
      setError('Connection error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('katheval_candidate_token');
    setToken('');
    setUser(null);
    setApplications([]);
    if (onSessionChange) onSessionChange(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="w-full max-w-xl bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">

        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-700 text-white flex items-center justify-center shadow-sm">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900">Worker Portal</h3>
              <p className="text-xs text-slate-500">
                {user ? `Signed in as ${user.full_name}` : 'Log in or sign up to track your application status'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-5">
          {!user ? (
            <>
              {/* Mode Tabs */}
              <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl border border-slate-200">
                <button
                  type="button"
                  onClick={() => { setMode('login'); setError(''); }}
                  className={`py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                    mode === 'login' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <LogIn className="w-3.5 h-3.5" /> Worker Login
                </button>
                <button
                  type="button"
                  onClick={() => { setMode('signup'); setError(''); }}
                  className={`py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                    mode === 'signup' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <UserPlus className="w-3.5 h-3.5" /> Create Account
                </button>
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleAuthSubmit} className="space-y-3.5 text-sm">
                {mode === 'signup' && (
                  <>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Full Name *</label>
                      <div className="relative">
                        <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          required
                          placeholder="e.g. John Doe"
                          value={fullName}
                          onChange={e => setFullName(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-3 py-2.5 text-slate-900 text-sm focus:outline-none focus:border-blue-600"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Phone / WhatsApp</label>
                      <div className="relative">
                        <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          placeholder="+1 555 0192"
                          value={phone}
                          onChange={e => setPhone(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-3 py-2.5 text-slate-900 text-sm focus:outline-none focus:border-blue-600"
                        />
                      </div>
                    </div>
                  </>
                )}

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Email Address *</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      placeholder="Use the same email from your application"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-3 py-2.5 text-slate-900 text-sm focus:outline-none focus:border-blue-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Password *</label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      required
                      minLength={6}
                      placeholder={mode === 'signup' ? 'Minimum 6 characters' : 'Enter your password'}
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-3 py-2.5 text-slate-900 text-sm focus:outline-none focus:border-blue-600"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-sm shadow-lg shadow-blue-700/20 transition-all disabled:opacity-50"
                >
                  {loading
                    ? 'Please wait...'
                    : mode === 'signup'
                    ? 'Sign Up & Check My Status'
                    : 'Log In to Worker Portal'}
                </button>
              </form>
            </>
          ) : (
            <div className="space-y-5">
              {/* User Bar */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3 flex-wrap">
                <div>
                  <p className="text-sm font-black text-slate-900">{user.full_name}</p>
                  <p className="text-xs text-slate-500">{user.email}{user.phone ? ` · ${user.phone}` : ''}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => loadProfile(token)}
                    disabled={loading}
                    className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100 flex items-center gap-1.5"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
                  </button>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="px-3 py-1.5 rounded-lg bg-rose-50 border border-rose-200 text-xs font-bold text-rose-700 hover:bg-rose-100 flex items-center gap-1.5"
                  >
                    <LogOut className="w-3.5 h-3.5" /> Log Out
                  </button>
                </div>
              </div>

              {/* Applications List */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    My Applications ({applications.length})
                  </h4>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      if (onOpenApplyModal) onOpenApplyModal(user);
                    }}
                    className="text-xs font-bold text-blue-700 hover:text-blue-800 flex items-center gap-1"
                  >
                    <FileText className="w-3.5 h-3.5" /> + Submit New Application
                  </button>
                </div>

                {applications.length === 0 ? (
                  <div className="p-8 rounded-2xl border border-dashed border-slate-300 text-center space-y-3 bg-slate-50/50">
                    <Clock className="w-8 h-8 text-slate-400 mx-auto" />
                    <div>
                      <p className="text-sm font-bold text-slate-800">No applications found for {user.email}</p>
                      <p className="text-xs text-slate-500 mt-1">
                        Submit your CV & passport details using this email to track your recruitment status here.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        if (onOpenApplyModal) onOpenApplyModal(user);
                      }}
                      className="px-5 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold shadow-md"
                    >
                      Apply Now
                    </button>
                  </div>
                ) : (
                  applications.map(app => {
                    const info = STATUS_INFO[app.status] || STATUS_INFO['Pending Review'];
                    return (
                      <div key={app.id} className="p-4 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-2.5">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <span className="font-mono text-xs font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-200">
                            {app.candidate_code}
                          </span>
                          <span className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full border ${info.cls}`}>
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            {app.status}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 text-xs text-slate-600 flex-wrap">
                          <span className="font-bold text-slate-900 flex items-center gap-1.5">
                            <Briefcase className="w-3.5 h-3.5 text-blue-600" /> {app.profession}
                          </span>
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-slate-400" /> {app.desired_country || 'Any'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 bg-slate-50 rounded-xl px-3 py-2 border border-slate-100">
                          {info.desc}
                        </p>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
