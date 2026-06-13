import React, { useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Mail, Lock, LogIn, Users, Receipt, TrendingUp } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login } = useContext(AuthContext);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {/* Full-page background gradient */}
      <div className="fixed inset-0 bg-gradient-to-135 pointer-events-none z-0"
        style={{ background: 'linear-gradient(135deg, #1a0a1e 0%, #0a0f1e 40%, #0a1a2e 70%, #1a0a0a 100%)' }}
      ></div>
      {/* Animated orbs */}
      <div className="fixed top-1/4 left-1/4 w-96 h-96 bg-rose-600/20 rounded-full blur-[120px] pointer-events-none z-0 animate-pulse"></div>
      <div className="fixed bottom-1/4 right-1/4 w-96 h-96 bg-blue-600/20 rounded-full blur-[120px] pointer-events-none z-0 animate-pulse" style={{ animationDelay: '1.5s' }}></div>
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-violet-600/10 rounded-full blur-[80px] pointer-events-none z-0"></div>

      <div className="relative z-10 w-full max-w-5xl mx-auto flex flex-col md:flex-row rounded-3xl shadow-2xl overflow-hidden"
        style={{ boxShadow: '0 0 80px rgba(225, 29, 72, 0.15), 0 0 40px rgba(37, 99, 235, 0.1)' }}
      >
        {/* ── Left: Image + Feature Highlights ── */}
        <div className="md:w-[55%] relative hidden md:flex flex-col justify-end min-h-[600px]">
          <img
            src="/core_working.png"
            alt="Friends splitting expenses"
            className="absolute inset-0 w-full h-full object-cover"
          />
          {/* Gradient overlay */}
          <div className="absolute inset-0"
            style={{ background: 'linear-gradient(to top, rgba(10,5,20,0.97) 0%, rgba(10,5,20,0.7) 40%, rgba(10,5,20,0.2) 100%)' }}
          ></div>

          <div className="relative z-10 p-10">
            <h2 className="text-4xl font-extrabold text-white mb-2 leading-tight drop-shadow-lg">
              Split expenses.<br />
              <span style={{ background: 'linear-gradient(90deg, #f43f5e, #818cf8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                Share more. Stress less.
              </span>
            </h2>
            <p className="text-slate-300 mb-8 text-base">
              Add expenses, split fairly, and settle up with friends effortlessly.
            </p>

            {/* Feature chips */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-3 bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl px-4 py-3">
                <div className="w-9 h-9 rounded-lg bg-rose-500/20 flex items-center justify-center flex-shrink-0">
                  <Users size={18} className="text-rose-400" />
                </div>
                <div>
                  <p className="text-white text-sm font-semibold">Group Expenses</p>
                  <p className="text-slate-400 text-xs">Split bills with any group effortlessly</p>
                </div>
              </div>
              <div className="flex items-center gap-3 bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl px-4 py-3">
                <div className="w-9 h-9 rounded-lg bg-blue-500/20 flex items-center justify-center flex-shrink-0">
                  <Receipt size={18} className="text-blue-400" />
                </div>
                <div>
                  <p className="text-white text-sm font-semibold">Track Balances</p>
                  <p className="text-slate-400 text-xs">Always know who owes who</p>
                </div>
              </div>
              <div className="flex items-center gap-3 bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl px-4 py-3">
                <div className="w-9 h-9 rounded-lg bg-violet-500/20 flex items-center justify-center flex-shrink-0">
                  <TrendingUp size={18} className="text-violet-400" />
                </div>
                <div>
                  <p className="text-white text-sm font-semibold">Settle Up Fast</p>
                  <p className="text-slate-400 text-xs">One-click settlement with friends</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Right: Login Form ── */}
        <div className="md:w-[45%] flex flex-col justify-center p-8 md:p-12"
          style={{ background: 'rgba(15, 10, 30, 0.85)', backdropFilter: 'blur(24px)', borderLeft: '1px solid rgba(255,255,255,0.07)' }}
        >
          <div className="mb-8">
            <h2 className="text-3xl font-extrabold text-white mb-2">Welcome Back</h2>
            <p className="text-slate-400">Sign in to manage your shared expenses</p>
          </div>

          {error && (
            <div className="bg-rose-500/10 border border-rose-500/40 text-rose-400 p-3 rounded-xl mb-6 text-sm text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Email Address</label>
              <div className="relative">
                <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="email"
                  id="login-email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-xl text-white placeholder-slate-500 transition-all focus:outline-none focus:ring-2 focus:ring-rose-500/40"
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
                  id="login-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-xl text-white placeholder-slate-500 transition-all focus:outline-none focus:ring-2 focus:ring-rose-500/40"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              id="login-submit"
              disabled={isSubmitting}
              className="mt-2 flex items-center justify-center gap-2 font-bold py-3.5 px-4 rounded-xl transition-all disabled:opacity-50"
              style={{ background: 'linear-gradient(135deg, #f43f5e, #7c3aed)', boxShadow: '0 4px 24px rgba(244,63,94,0.35)' }}
            >
              <LogIn size={18} />
              {isSubmitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="mt-8 text-center text-slate-500 text-sm">
            Don't have an account?{' '}
            <Link to="/register" className="text-rose-400 hover:text-rose-300 font-semibold transition-colors">
              Sign up for free
            </Link>
          </p>
        </div>
      </div>
    </>
  );
}
