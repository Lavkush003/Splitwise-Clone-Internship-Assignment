import React, { useState, useContext } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Mail, Lock, User, UserPlus, Users, Receipt, TrendingUp, Mail as MailIcon } from 'lucide-react';

export default function Register() {
  const location = useLocation();
  const inviteToken = new URLSearchParams(location.search).get('token');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { register } = useContext(AuthContext);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      await register(name, email, password);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {/* Full-page background gradient */}
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{ background: 'linear-gradient(135deg, #0a1a2e 0%, #0a0f1e 40%, #1a0a1e 70%, #0a1a0a 100%)' }}
      ></div>
      {/* Animated orbs */}
      <div className="fixed top-1/4 right-1/4 w-96 h-96 bg-blue-600/20 rounded-full blur-[120px] pointer-events-none z-0 animate-pulse"></div>
      <div className="fixed bottom-1/4 left-1/4 w-96 h-96 bg-violet-600/20 rounded-full blur-[120px] pointer-events-none z-0 animate-pulse" style={{ animationDelay: '1s' }}></div>
      <div className="fixed top-1/2 right-1/3 w-64 h-64 bg-teal-600/10 rounded-full blur-[80px] pointer-events-none z-0"></div>

      <div
        className="relative z-10 w-full max-w-5xl mx-auto flex flex-col md:flex-row rounded-3xl shadow-2xl overflow-hidden"
        style={{ boxShadow: '0 0 80px rgba(37, 99, 235, 0.15), 0 0 40px rgba(124, 58, 237, 0.1)' }}
      >
        {/* ── Left: Image + Feature Highlights ── */}
        <div className="md:w-[55%] relative hidden md:flex flex-col justify-end min-h-[640px]">
          <img
            src="/core_working.png"
            alt="Friends splitting expenses"
            className="absolute inset-0 w-full h-full object-cover"
          />
          {/* Gradient overlay */}
          <div
            className="absolute inset-0"
            style={{ background: 'linear-gradient(to top, rgba(5,10,25,0.97) 0%, rgba(5,10,25,0.7) 40%, rgba(5,10,25,0.2) 100%)' }}
          ></div>

          <div className="relative z-10 p-10">
            <h2 className="text-4xl font-extrabold text-white mb-2 leading-tight drop-shadow-lg">
              Join thousands splitting<br />
              <span style={{ background: 'linear-gradient(90deg, #38bdf8, #818cf8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                smarter, not harder.
              </span>
            </h2>
            <p className="text-slate-300 mb-8 text-base">
              Create your free account and start managing shared expenses in minutes.
            </p>

            {/* Feature chips */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-3 bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl px-4 py-3">
                <div className="w-9 h-9 rounded-lg bg-blue-500/20 flex items-center justify-center flex-shrink-0">
                  <Users size={18} className="text-blue-400" />
                </div>
                <div>
                  <p className="text-white text-sm font-semibold">Create Groups</p>
                  <p className="text-slate-400 text-xs">Organize trips, homes & events</p>
                </div>
              </div>
              <div className="flex items-center gap-3 bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl px-4 py-3">
                <div className="w-9 h-9 rounded-lg bg-violet-500/20 flex items-center justify-center flex-shrink-0">
                  <Receipt size={18} className="text-violet-400" />
                </div>
                <div>
                  <p className="text-white text-sm font-semibold">Add Expenses Instantly</p>
                  <p className="text-slate-400 text-xs">Log expenses before you forget</p>
                </div>
              </div>
              <div className="flex items-center gap-3 bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl px-4 py-3">
                <div className="w-9 h-9 rounded-lg bg-teal-500/20 flex items-center justify-center flex-shrink-0">
                  <TrendingUp size={18} className="text-teal-400" />
                </div>
                <div>
                  <p className="text-white text-sm font-semibold">Smart Balances</p>
                  <p className="text-slate-400 text-xs">Automatically calculate who owes what</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Right: Register Form ── */}
        <div
          className="md:w-[45%] flex flex-col justify-center p-8 md:p-12"
          style={{ background: 'rgba(10, 15, 30, 0.85)', backdropFilter: 'blur(24px)', borderLeft: '1px solid rgba(255,255,255,0.07)' }}
        >
          <div className="mb-8">
            {inviteToken && (
              <div className="mb-5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl px-4 py-3 flex items-start gap-3">
                <MailIcon size={18} className="text-emerald-400 mt-0.5 flex-shrink-0" />
                <p className="text-emerald-300 text-sm">
                  You've been invited to join a group! Create your account to accept the invitation.
                </p>
              </div>
            )}
            <h2 className="text-3xl font-extrabold text-white mb-2">Create Account</h2>
            <p className="text-slate-400">Join to start splitting expenses with friends</p>
          </div>

          {error && (
            <div className="bg-blue-500/10 border border-blue-500/40 text-blue-400 p-3 rounded-xl mb-6 text-sm text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Full Name</label>
              <div className="relative">
                <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  id="register-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-xl text-white placeholder-slate-500 transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
                  placeholder="John Doe"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Email Address</label>
              <div className="relative">
                <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="email"
                  id="register-email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-xl text-white placeholder-slate-500 transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
                  placeholder="you@example.com"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="password"
                  id="register-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-xl text-white placeholder-slate-500 transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
                  placeholder="Min. 6 characters"
                  required
                  minLength={6}
                />
              </div>
            </div>

            <button
              type="submit"
              id="register-submit"
              disabled={isSubmitting}
              className="mt-2 flex items-center justify-center gap-2 font-bold py-3.5 px-4 rounded-xl transition-all disabled:opacity-50"
              style={{ background: 'linear-gradient(135deg, #2563eb, #7c3aed)', boxShadow: '0 4px 24px rgba(37,99,235,0.35)' }}
            >
              <UserPlus size={18} />
              {isSubmitting ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p className="mt-8 text-center text-slate-500 text-sm">
            Already have an account?{' '}
            <Link to="/login" className="text-blue-400 hover:text-blue-300 font-semibold transition-colors">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </>
  );
}
