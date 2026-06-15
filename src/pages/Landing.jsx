import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, CheckCircle, Users, Receipt, ArrowRightLeft,
  RefreshCw, Shield, Zap, Star, ChevronRight, Wallet,
  PieChart, Globe, Smartphone
} from 'lucide-react';

const STATS = [
  { value: '10M+', label: 'Active Users' },
  { value: '$2B+', label: 'Expenses Tracked' },
  { value: '150+', label: 'Countries' },
  { value: '4.9★', label: 'App Rating' },
];

const FEATURES = [
  {
    icon: Receipt,
    title: 'Smart Expense Splitting',
    desc: 'Split bills equally, by percentage, custom amounts, or shares. 5 flexible split modes to cover every scenario.',
    color: 'bg-emerald-50 text-emerald-600',
    accent: 'border-emerald-200',
  },
  {
    icon: ArrowRightLeft,
    title: 'Debt Simplification',
    desc: 'Our algorithm minimizes the number of transactions needed. Fewer payments, less hassle.',
    color: 'bg-blue-50 text-blue-600',
    accent: 'border-blue-200',
  },
  {
    icon: RefreshCw,
    title: 'Recurring Expenses',
    desc: 'Set up rent, subscriptions, and utilities to auto-split every month. Never forget a payment.',
    color: 'bg-violet-50 text-violet-600',
    accent: 'border-violet-200',
  },
  {
    icon: Users,
    title: 'Group Management',
    desc: 'Create groups for trips, roommates, events. Invite friends by email with one click.',
    color: 'bg-orange-50 text-orange-600',
    accent: 'border-orange-200',
  },
  {
    icon: Shield,
    title: 'Secure & Private',
    desc: 'Your financial data is encrypted and never shared. JWT authentication keeps your account safe.',
    color: 'bg-rose-50 text-rose-600',
    accent: 'border-rose-200',
  },
  {
    icon: Zap,
    title: 'Real-time Updates',
    desc: 'Balances update instantly when any member adds an expense. Always have the latest picture.',
    color: 'bg-amber-50 text-amber-600',
    accent: 'border-amber-200',
  },
];

const TESTIMONIALS = [
  {
    name: 'Priya Sharma',
    role: 'Product Designer',
    avatar: 'PS',
    color: 'bg-violet-500',
    text: 'Finally an app that actually simplifies shared expenses. Our Goa trip was stress-free because of SplitWise!',
    stars: 5,
  },
  {
    name: 'Rahul Gupta',
    role: 'Software Engineer',
    avatar: 'RG',
    color: 'bg-blue-500',
    text: 'The debt simplification feature is brilliant. Instead of 10 transactions, we only needed 3 payments.',
    stars: 5,
  },
  {
    name: 'Anjali Mehta',
    role: 'MBA Student',
    avatar: 'AM',
    color: 'bg-emerald-500',
    text: 'Managing flat expenses has never been easier. The recurring expense feature saves me time every month.',
    stars: 5,
  },
];

const HOW_IT_WORKS = [
  { step: '01', title: 'Create a Group', desc: 'Name your group and invite friends by email in seconds.' },
  { step: '02', title: 'Add Expenses', desc: 'Log expenses as they happen. Choose how to split them.' },
  { step: '03', title: 'See Balances', desc: 'Real-time balance tracking shows who owes what.' },
  { step: '04', title: 'Settle Up', desc: 'Record payments and clear debts with one tap.' },
];

export default function Landing() {
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveTestimonial(p => (p + 1) % TESTIMONIALS.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen font-sans -mt-0" style={{ background: '#f8fafc' }}>

      {/* ═══ HERO ═══ */}
      <section className="relative overflow-hidden pt-16 pb-24" style={{ background: 'linear-gradient(135deg, #ffffff 0%, #f0fdf4 40%, #eff6ff 100%)' }}>
        {/* Subtle geometric decoration */}
        <div className="absolute top-0 right-0 w-[600px] h-[600px] opacity-30 pointer-events-none">
          <div className="w-full h-full rounded-full" style={{ background: 'radial-gradient(circle, #d1fae5 0%, transparent 70%)' }}></div>
        </div>
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] opacity-20 pointer-events-none">
          <div className="w-full h-full rounded-full" style={{ background: 'radial-gradient(circle, #dbeafe 0%, transparent 70%)' }}></div>
        </div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10">
          <div>
            <div className="inline-flex items-center gap-2 bg-emerald-50 border border-emerald-200 rounded-full px-4 py-2 mb-6">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-emerald-700 text-sm font-semibold">Trusted by 10M+ users worldwide</span>
            </div>

            <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight mb-6 leading-[1.1]" style={{ color: '#0f172a' }}>
              Split expenses,<br />
              <span style={{ background: 'linear-gradient(135deg, #059669, #2563eb)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                not friendships.
              </span>
            </h1>

            <p className="text-lg text-slate-500 mb-8 max-w-lg leading-relaxed">
              The simplest way to track shared expenses with housemates, trips, groups, and friends. Fair splits, zero drama.
            </p>

            <div className="flex flex-wrap gap-4 mb-10">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-7 py-4 text-base font-bold text-white rounded-xl shadow-lg transition-all hover:-translate-y-0.5 hover:shadow-xl"
                style={{ background: 'linear-gradient(135deg, #059669, #047857)', boxShadow: '0 8px 32px rgba(5,150,105,0.3)' }}
              >
                Get Started Free <ArrowRight size={18} />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 px-7 py-4 text-base font-semibold rounded-xl border-2 border-slate-200 text-slate-700 bg-white hover:border-emerald-300 hover:text-emerald-700 transition-all"
              >
                Sign In <ChevronRight size={18} />
              </Link>
            </div>

            <div className="flex flex-wrap gap-6">
              {['No credit card needed', 'Free forever', 'Works on all devices'].map(t => (
                <span key={t} className="flex items-center gap-2 text-sm text-slate-500 font-medium">
                  <CheckCircle size={15} className="text-emerald-500" /> {t}
                </span>
              ))}
            </div>
          </div>

          {/* Hero visual — interactive balance card mockup */}
          <div className="relative flex justify-center lg:justify-end">
            <div className="relative w-full max-w-md">
              {/* Main card */}
              <div className="rounded-3xl shadow-2xl p-6 border border-slate-100" style={{ background: 'white' }}>
                <div className="flex items-center justify-between mb-5">
                  <div>
                    <p className="text-xs text-slate-400 font-medium uppercase tracking-wide">Summer Goa Trip 🏖️</p>
                    <p className="text-2xl font-bold text-slate-800 mt-0.5">₹12,450 total</p>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
                    <Wallet size={20} className="text-emerald-600" />
                  </div>
                </div>

                <div className="space-y-3 mb-5">
                  {[
                    { name: 'Priya', paid: '₹5,200', owes: null, avatar: 'P', color: 'bg-violet-500' },
                    { name: 'Rahul', paid: '₹4,100', owes: null, avatar: 'R', color: 'bg-blue-500' },
                    { name: 'Anjali', paid: '₹3,150', owes: null, avatar: 'A', color: 'bg-emerald-500' },
                  ].map((person) => (
                    <div key={person.name} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50">
                      <div className={`w-8 h-8 rounded-full ${person.color} flex items-center justify-center text-white text-xs font-bold flex-shrink-0`}>
                        {person.avatar}
                      </div>
                      <span className="text-sm font-medium text-slate-700 flex-1">{person.name}</span>
                      <span className="text-sm font-bold text-slate-800">{person.paid}</span>
                    </div>
                  ))}
                </div>

                <div className="p-4 rounded-xl border border-emerald-100" style={{ background: 'linear-gradient(135deg, #f0fdf4, #eff6ff)' }}>
                  <p className="text-xs text-slate-500 mb-2 font-medium">💡 To settle up</p>
                  <p className="text-sm text-slate-700 font-medium">Anjali owes <span className="text-emerald-600 font-bold">Priya ₹683</span></p>
                  <p className="text-sm text-slate-700 font-medium">Rahul owes <span className="text-emerald-600 font-bold">Priya ₹267</span></p>
                </div>
              </div>

              {/* Floating badges */}
              <div className="absolute -top-4 -left-4 bg-white rounded-2xl shadow-lg px-4 py-2.5 flex items-center gap-2 border border-slate-100">
                <CheckCircle size={18} className="text-emerald-500" />
                <span className="text-sm font-bold text-slate-700">Settled!</span>
              </div>
              <div className="absolute -bottom-4 -right-4 bg-white rounded-2xl shadow-lg px-4 py-2.5 flex items-center gap-2 border border-slate-100">
                <RefreshCw size={16} className="text-violet-500" />
                <span className="text-sm font-bold text-slate-700">Auto-recurring ✓</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ STATS ═══ */}
      <section className="py-12 border-y border-slate-100 bg-white">
        <div className="max-w-5xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-8">
          {STATS.map(stat => (
            <div key={stat.label} className="text-center">
              <p className="text-3xl md:text-4xl font-extrabold" style={{ background: 'linear-gradient(135deg, #059669, #2563eb)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                {stat.value}
              </p>
              <p className="text-slate-500 text-sm mt-1 font-medium">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ═══ FEATURES ═══ */}
      <section className="py-24" style={{ background: '#f8fafc' }}>
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 bg-blue-50 border border-blue-100 rounded-full px-4 py-2 mb-4">
              <Zap size={14} className="text-blue-500" />
              <span className="text-blue-600 text-sm font-semibold">Everything you need</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 mb-4">
              Powerful features,<br />
              <span style={{ background: 'linear-gradient(135deg, #059669, #2563eb)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                effortlessly simple.
              </span>
            </h2>
            <p className="text-slate-500 text-lg max-w-xl mx-auto">
              Built for real life. Whether you're splitting rent, planning a trip, or managing group dinners.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f) => (
              <div key={f.title} className={`bg-white rounded-2xl p-6 border-2 ${f.accent} shadow-sm hover:shadow-md transition-all hover:-translate-y-1`}>
                <div className={`w-12 h-12 rounded-xl ${f.color} flex items-center justify-center mb-4`}>
                  <f.icon size={22} />
                </div>
                <h3 className="text-lg font-bold text-slate-800 mb-2">{f.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ HOW IT WORKS ═══ */}
      <section className="py-24 bg-white">
        <div className="max-w-5xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-extrabold text-slate-900 mb-4">How it works</h2>
            <p className="text-slate-500 text-lg">Up and running in under 2 minutes.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative">
            {/* connector line */}
            <div className="hidden md:block absolute top-8 left-[12.5%] right-[12.5%] h-0.5 bg-gradient-to-r from-emerald-200 via-blue-200 to-emerald-200"></div>

            {HOW_IT_WORKS.map((step, i) => (
              <div key={step.step} className="relative flex flex-col items-center text-center">
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-xl font-extrabold mb-4 relative z-10 shadow-md"
                  style={{ background: 'linear-gradient(135deg, #059669, #2563eb)', color: 'white' }}>
                  {i + 1}
                </div>
                <h3 className="text-base font-bold text-slate-800 mb-2">{step.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ EXPENSE BREAKDOWN DEMO ═══ */}
      <section className="py-24" style={{ background: 'linear-gradient(135deg, #f0fdf4 0%, #eff6ff 100%)' }}>
        <div className="max-w-6xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div>
            <div className="inline-flex items-center gap-2 bg-white border border-slate-200 rounded-full px-4 py-2 mb-6">
              <PieChart size={14} className="text-violet-500" />
              <span className="text-violet-700 text-sm font-semibold">Smart splitting</span>
            </div>
            <h2 className="text-4xl font-extrabold text-slate-900 mb-4">
              5 ways to split.<br />
              <span style={{ background: 'linear-gradient(135deg, #7c3aed, #2563eb)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                You choose.
              </span>
            </h2>
            <p className="text-slate-500 text-lg mb-8 leading-relaxed">
              Every group is different. That's why we give you complete flexibility — split equally, by percentage, exact amounts, shares, or custom splits.
            </p>

            <div className="space-y-3">
              {[
                { method: 'Equal Split', desc: 'Everyone pays the same amount', badge: 'Most common', badgeColor: 'bg-emerald-100 text-emerald-700' },
                { method: 'By Percentage', desc: 'Alice 40%, Bob 60%', badge: 'Flexible', badgeColor: 'bg-blue-100 text-blue-700' },
                { method: 'By Shares', desc: 'Proportional based on share count', badge: 'Groups', badgeColor: 'bg-violet-100 text-violet-700' },
                { method: 'Exact Amounts', desc: 'You decide the precise split', badge: 'Precise', badgeColor: 'bg-orange-100 text-orange-700' },
              ].map(s => (
                <div key={s.method} className="flex items-center gap-4 bg-white rounded-xl p-4 border border-slate-100 shadow-sm">
                  <CheckCircle size={18} className="text-emerald-500 flex-shrink-0" />
                  <div className="flex-1">
                    <span className="font-bold text-slate-800 text-sm">{s.method}</span>
                    <span className="text-slate-400 text-sm"> — {s.desc}</span>
                  </div>
                  <span className={`text-xs font-bold px-2 py-1 rounded-lg ${s.badgeColor}`}>{s.badge}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Mock expense card */}
          <div className="relative">
            <div className="bg-white rounded-3xl shadow-xl border border-slate-100 p-6">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <p className="text-xs text-slate-400 uppercase tracking-wide font-medium">New Expense</p>
                  <p className="text-xl font-bold text-slate-800">Team Lunch 🍱</p>
                </div>
                <span className="text-3xl font-extrabold text-slate-900">₹2,400</span>
              </div>

              <div className="flex gap-2 mb-5">
                {['= Equal', '% Pct', '# Exact', '× Shares'].map((m, i) => (
                  <button key={m} className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${i === 0 ? 'text-white shadow' : 'text-slate-500 bg-slate-50'}`}
                    style={i === 0 ? { background: 'linear-gradient(135deg, #059669, #047857)' } : {}}>
                    {m}
                  </button>
                ))}
              </div>

              <div className="space-y-2.5">
                {[
                  { n: 'Priya (you)', a: '₹600', checked: true },
                  { n: 'Rahul', a: '₹600', checked: true },
                  { n: 'Anjali', a: '₹600', checked: true },
                  { n: 'Deepak', a: '₹600', checked: true },
                ].map(r => (
                  <div key={r.n} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50">
                    <div className="w-5 h-5 rounded bg-emerald-500 flex items-center justify-center flex-shrink-0">
                      <CheckCircle size={12} className="text-white" />
                    </div>
                    <span className="text-sm text-slate-700 flex-1">{r.n}</span>
                    <span className="text-sm font-bold text-slate-800">{r.a}</span>
                  </div>
                ))}
              </div>

              <button className="w-full mt-5 py-3.5 rounded-xl text-white font-bold text-base transition-all"
                style={{ background: 'linear-gradient(135deg, #059669, #2563eb)', boxShadow: '0 4px 20px rgba(5,150,105,0.25)' }}>
                Save Expense
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ TESTIMONIALS ═══ */}
      <section className="py-24 bg-white">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-extrabold text-slate-900 mb-4">Loved by thousands</h2>
            <div className="flex justify-center gap-1 mb-2">
              {[...Array(5)].map((_, i) => <Star key={i} size={20} className="text-amber-400 fill-amber-400" />)}
            </div>
            <p className="text-slate-500">4.9 average from 50,000+ reviews</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t, i) => (
              <div key={t.name} className={`rounded-2xl p-6 border-2 transition-all duration-300 ${i === activeTestimonial ? 'border-emerald-300 shadow-lg' : 'border-slate-100'} bg-white`}>
                <div className="flex gap-1 mb-4">
                  {[...Array(t.stars)].map((_, j) => <Star key={j} size={14} className="text-amber-400 fill-amber-400" />)}
                </div>
                <p className="text-slate-600 text-sm leading-relaxed mb-4">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full ${t.color} flex items-center justify-center text-white text-sm font-bold`}>
                    {t.avatar}
                  </div>
                  <div>
                    <p className="font-bold text-slate-800 text-sm">{t.name}</p>
                    <p className="text-slate-400 text-xs">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ CTA ═══ */}
      <section className="py-24 relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #059669 0%, #047857 40%, #1d4ed8 100%)' }}>
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-white rounded-full blur-3xl"></div>
        </div>
        <div className="max-w-3xl mx-auto px-4 text-center relative z-10">
          <div className="flex justify-center gap-4 mb-8">
            <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center">
              <Globe size={28} className="text-white" />
            </div>
            <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center">
              <Smartphone size={28} className="text-white" />
            </div>
            <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center">
              <Users size={28} className="text-white" />
            </div>
          </div>

          <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-4">
            Start splitting smarter today
          </h2>
          <p className="text-emerald-100 text-lg mb-10 max-w-xl mx-auto leading-relaxed">
            Join millions who've made shared expenses simple. Free forever, no credit card required.
          </p>

          <div className="flex flex-wrap justify-center gap-4">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 px-8 py-4 text-base font-bold text-emerald-700 bg-white rounded-xl shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all"
            >
              Sign Up Free <ArrowRight size={18} />
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 px-8 py-4 text-base font-semibold text-white border-2 border-white/40 rounded-xl hover:border-white/70 transition-all"
            >
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-slate-100 bg-white">
        <div className="max-w-6xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-slate-400 text-sm">© 2026 SplitWise Clone. Built for fairness.</p>
          <div className="flex gap-6 text-sm text-slate-400">
            <Link to="/register" className="hover:text-emerald-600 transition-colors">Sign Up</Link>
            <Link to="/login" className="hover:text-emerald-600 transition-colors">Login</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
