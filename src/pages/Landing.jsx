import React from 'react';
import { Link } from 'react-router-dom';
import { Plane, Home, Heart, Activity, CheckCircle, PieChart, Shield, ArrowRight, Sparkles, Users, Receipt, BarChart3 } from 'lucide-react';

export default function Landing() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-indigo-500/30 -mt-8">

      {/* ═══════════════════════════════════════════
          HERO SECTION
      ═══════════════════════════════════════════ */}
      <section className="relative overflow-hidden pt-20 pb-32">
        {/* Background orbs */}
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-indigo-500/10 rounded-full blur-3xl -mr-64 -mt-64 pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-teal-500/10 rounded-full blur-3xl -ml-32 -mb-32 pointer-events-none"></div>

        <div className="max-w-6xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10">
          {/* Left text */}
          <div>
            <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight mb-6 leading-tight">
              Less stress when <br />
              sharing expenses <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-teal-400">with your partner.</span>
            </h1>

            <div className="flex gap-4 mb-6 text-slate-400">
              <Plane size={32} className="text-teal-400" />
              <Home size={32} className="text-indigo-400" />
              <Heart size={32} className="text-rose-400" />
              <Activity size={32} className="text-amber-400" />
            </div>

            <p className="text-lg text-slate-300 mb-10 max-w-lg leading-relaxed">
              Keep track of your shared expenses and balances with housemates, trips, groups, friends, and family.
            </p>

            <Link
              to="/register"
              className="inline-flex items-center gap-2 justify-center px-8 py-4 text-lg font-bold text-white bg-gradient-to-r from-indigo-500 to-teal-500 rounded-2xl shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 hover:-translate-y-1 transition-all"
            >
              Sign up free
              <ArrowRight size={20} />
            </Link>
          </div>

          {/* Right: Hero image */}
          <div className="relative flex items-center justify-center">
            <div className="relative w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl border border-white/10"
              style={{ boxShadow: '0 0 80px rgba(99,102,241,0.15), 0 0 40px rgba(20,184,166,0.1)' }}
            >
              <img
                src="/mockup_expense_tracker.png"
                alt="Expense splitting app screens"
                className="w-full h-auto block"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/50 via-transparent to-transparent pointer-events-none"></div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          FEATURES SHOWCASE — Bill Splitting
      ═══════════════════════════════════════════ */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, #0c1220 0%, #0a1628 50%, #0d1117 100%)' }}></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-600/8 rounded-full blur-[100px] pointer-events-none"></div>

        <div className="max-w-6xl mx-auto px-4 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            {/* Left: Image */}
            <div className="relative group">
              <div className="absolute -inset-4 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 rounded-3xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
              <div className="relative rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
                <img
                  src="/mockup_bill_split.png"
                  alt="Bill splitting app UI mockup"
                  className="w-full h-auto block"
                />
              </div>
            </div>

            {/* Right: Text */}
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-500/10 border border-blue-500/20 rounded-full mb-6">
                <Receipt size={16} className="text-blue-400" />
                <span className="text-blue-400 text-sm font-semibold">Bill Splitting</span>
              </div>
              <h2 className="text-4xl font-extrabold text-white mb-6 leading-tight">
                Split bills with friends<br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">in seconds.</span>
              </h2>
              <p className="text-slate-400 text-lg mb-8 leading-relaxed">
                Add any expense, split it equally or by custom amounts, and everyone knows exactly what they owe. No more awkward money conversations.
              </p>

              <div className="space-y-4">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-blue-500/15 flex items-center justify-center flex-shrink-0 mt-1">
                    <Users size={20} className="text-blue-400" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white mb-1">Group any way you like</h4>
                    <p className="text-slate-400 text-sm">Trips, roommates, couples, work teams — create groups for any occasion.</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-cyan-500/15 flex items-center justify-center flex-shrink-0 mt-1">
                    <BarChart3 size={20} className="text-cyan-400" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white mb-1">Real-time balances</h4>
                    <p className="text-slate-400 text-sm">Balances update instantly. Always know who owes who, down to the cent.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          FEATURES SHOWCASE — Group Balances & Overview
      ═══════════════════════════════════════════ */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-slate-950"></div>
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-violet-600/8 rounded-full blur-[100px] pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-emerald-600/8 rounded-full blur-[100px] pointer-events-none"></div>

        <div className="max-w-6xl mx-auto px-4 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            {/* Left: Text */}
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-violet-500/10 border border-violet-500/20 rounded-full mb-6">
                <Sparkles size={16} className="text-violet-400" />
                <span className="text-violet-400 text-sm font-semibold">Smart Overview</span>
              </div>
              <h2 className="text-4xl font-extrabold text-white mb-6 leading-tight">
                Your finances,<br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-fuchsia-400">beautifully organized.</span>
              </h2>
              <p className="text-slate-400 text-lg mb-8 leading-relaxed">
                Get a bird's-eye view of all your groups, balances, and spending patterns. Charts, graphs, and a clean overview that makes financial clarity effortless.
              </p>

              <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="bg-slate-900/60 border border-white/5 rounded-xl p-4">
                  <p className="text-2xl font-extrabold text-violet-400">100+</p>
                  <p className="text-slate-400 text-sm">Currencies supported</p>
                </div>
                <div className="bg-slate-900/60 border border-white/5 rounded-xl p-4">
                  <p className="text-2xl font-extrabold text-emerald-400">∞</p>
                  <p className="text-slate-400 text-sm">Unlimited groups</p>
                </div>
                <div className="bg-slate-900/60 border border-white/5 rounded-xl p-4">
                  <p className="text-2xl font-extrabold text-blue-400">7+</p>
                  <p className="text-slate-400 text-sm">Languages</p>
                </div>
                <div className="bg-slate-900/60 border border-white/5 rounded-xl p-4">
                  <p className="text-2xl font-extrabold text-amber-400">24/7</p>
                  <p className="text-slate-400 text-sm">Cloud sync</p>
                </div>
              </div>
            </div>

            {/* Right: Image */}
            <div className="relative group">
              <div className="absolute -inset-4 bg-gradient-to-r from-violet-500/20 to-fuchsia-500/20 rounded-3xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
              <div className="relative rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
                <img
                  src="/mockup_group_balances.png"
                  alt="Group balances overview screens"
                  className="w-full h-auto block"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          ADD & SETTLE — Two Column with Friend Image
      ═══════════════════════════════════════════ */}
      <section className="grid grid-cols-1 md:grid-cols-2">
        <div className="relative overflow-hidden group min-h-[500px]"
          style={{ background: 'linear-gradient(135deg, #ea580c 0%, #f59e0b 100%)' }}
        >
          <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          <div className="relative z-10 p-12 md:p-16 flex flex-col justify-center h-full">
            <h2 className="text-4xl font-extrabold text-white mb-4">Add expenses easily</h2>
            <p className="text-white/80 text-lg mb-8 max-w-sm">
              Quickly add expenses on the go before you forget who paid. Split equally or by custom amounts.
            </p>
            <Link
              to="/register"
              className="inline-flex items-center gap-2 self-start px-6 py-3 bg-white/20 backdrop-blur-sm text-white font-bold rounded-xl border border-white/30 hover:bg-white/30 transition-all"
            >
              Get Started <ArrowRight size={18} />
            </Link>
          </div>
        </div>

        <div className="relative overflow-hidden group min-h-[500px]"
          style={{ background: 'linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)' }}
        >
          <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          <div className="relative z-10 p-12 md:p-16 flex flex-col justify-center h-full">
            <h2 className="text-4xl font-extrabold text-white mb-4">Pay friends back</h2>
            <p className="text-white/80 text-lg mb-8 max-w-sm">
              Settle up with a friend and record any cash or online payment. Keep everyone happy, keep it fair.
            </p>
            <Link
              to="/register"
              className="inline-flex items-center gap-2 self-start px-6 py-3 bg-white/20 backdrop-blur-sm text-white font-bold rounded-xl border border-white/30 hover:bg-white/30 transition-all"
            >
              Start Splitting <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          PRO SECTION with Friends Image
      ═══════════════════════════════════════════ */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%)' }}></div>
        <div className="absolute top-1/3 right-0 w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none"></div>

        <div className="max-w-6xl mx-auto px-4 py-24 relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Left: Image */}
          <div className="relative group">
            <div className="absolute -inset-4 bg-gradient-to-r from-indigo-500/20 to-teal-500/20 rounded-3xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
            <div className="relative rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
              <img
                src="/core_working.png"
                alt="Friends sharing expenses together"
                className="w-full h-auto block"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent pointer-events-none"></div>
            </div>
          </div>

          {/* Right: Pro text */}
          <div>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-amber-500/10 border border-amber-500/20 rounded-full mb-6">
              <Sparkles size={16} className="text-amber-400" />
              <span className="text-amber-400 text-sm font-semibold">PRO Features</span>
            </div>
            <h2 className="text-4xl font-extrabold text-white mb-4">Get even more with PRO</h2>
            <p className="text-lg text-slate-400 mb-8 max-w-md leading-relaxed">
              Get even more organized with receipt scanning, charts and graphs, currency conversion, and more!
            </p>

            <div className="bg-slate-900/60 border border-white/5 rounded-2xl p-6 mb-8">
              <div className="flex items-center gap-4 mb-4">
                <PieChart size={32} className="text-indigo-400" />
                <h4 className="text-xl font-bold text-white">Spending by category</h4>
              </div>
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-slate-400">Dining out</span>
                    <span className="text-indigo-400 font-semibold">$102.71</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
                    <div className="w-3/4 h-full bg-gradient-to-r from-indigo-500 to-indigo-400 rounded-full"></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-slate-400">Transport</span>
                    <span className="text-teal-400 font-semibold">$48.30</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
                    <div className="w-1/2 h-full bg-gradient-to-r from-teal-500 to-teal-400 rounded-full"></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-slate-400">Groceries</span>
                    <span className="text-amber-400 font-semibold">$31.40</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
                    <div className="w-1/3 h-full bg-gradient-to-r from-amber-500 to-amber-400 rounded-full"></div>
                  </div>
                </div>
              </div>
            </div>

            <Link
              to="/register"
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-bold text-white bg-gradient-to-r from-indigo-500 to-violet-500 rounded-xl shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 hover:-translate-y-0.5 transition-all"
            >
              Try PRO free <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          THE WHOLE NINE YARDS — Features List
      ═══════════════════════════════════════════ */}
      <section className="py-24 bg-slate-950">
        <div className="max-w-5xl mx-auto px-4">
          <h2 className="text-4xl font-extrabold text-center mb-4 text-white">The whole nine yards</h2>
          <p className="text-slate-400 text-center mb-16 text-lg max-w-xl mx-auto">Everything you need to split expenses, track balances, and settle up with friends.</p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
            <div className="space-y-4">
              {[
                'Add groups and friends',
                'Split expenses, record debts',
                'Equal or unequal splits',
                'Split by % or shares',
                'Calculate total balances',
                'Simplify debts',
                'Recurring expenses',
                'Offline mode'
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 group/item">
                  <CheckCircle size={18} className="text-teal-500 group-hover/item:scale-110 transition-transform" />
                  <span className="text-slate-300 group-hover/item:text-white transition-colors">{item}</span>
                </div>
              ))}
            </div>
            <div className="space-y-4">
              {[
                'Cloud sync',
                'Spending totals',
                'Categorize expenses',
                '7+ languages',
                '100+ currencies',
                'Payment integrations',
                'Unlimited expenses',
                'Transaction import'
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 group/item">
                  {i < 6 ? (
                    <CheckCircle size={18} className="text-teal-500 group-hover/item:scale-110 transition-transform" />
                  ) : (
                    <Shield size={18} className="text-indigo-400 group-hover/item:scale-110 transition-transform" />
                  )}
                  <span className="text-slate-300 group-hover/item:text-white transition-colors">{item}</span>
                </div>
              ))}
            </div>
            <div className="space-y-4">
              {[
                'Currency conversion',
                'Receipt scanning',
                'Itemization',
                'Charts and graphs',
                'Expense search',
                'Save default splits',
                'Ad-free experience',
                'Early access'
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 group/item">
                  <Shield size={18} className="text-indigo-400 group-hover/item:scale-110 transition-transform" />
                  <span className="text-slate-300 group-hover/item:text-white transition-colors">{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-center gap-8 text-sm">
            <div className="flex items-center gap-2">
              <CheckCircle size={16} className="text-teal-500" />
              <span className="text-slate-400">Core features</span>
            </div>
            <div className="flex items-center gap-2">
              <Shield size={16} className="text-indigo-400" />
              <span className="text-slate-400">Pro features</span>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          CTA FOOTER
      ═══════════════════════════════════════════ */}
      <section className="relative overflow-hidden py-24">
        <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #134e4a 100%)' }}></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-500/15 rounded-full blur-[120px] pointer-events-none"></div>

        <div className="max-w-3xl mx-auto px-4 text-center relative z-10">
          <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-6">Ready to stop worrying about shared expenses?</h2>
          <p className="text-lg text-slate-300 mb-10 max-w-lg mx-auto">
            Join millions of people who use SplitClone to split costs and track balances with friends and family.
          </p>
          <Link
            to="/register"
            className="inline-flex items-center gap-3 px-10 py-5 text-lg font-bold text-white bg-gradient-to-r from-indigo-500 via-violet-500 to-teal-500 rounded-2xl shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/50 hover:-translate-y-1 transition-all"
          >
            Sign up — it's free
            <ArrowRight size={22} />
          </Link>
        </div>
      </section>
    </div>
  );
}
