import React, { useState, useContext } from 'react';
import {
  X, ArrowRightLeft, CheckCircle2, CreditCard, Smartphone,
  Banknote, ChevronRight, Users, DollarSign, Send
} from 'lucide-react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

const PAYMENT_METHODS = [
  { id: 'cash',          label: 'Cash',         icon: Banknote },
  { id: 'upi',           label: 'UPI',           icon: Smartphone },
  { id: 'bank_transfer', label: 'Bank Transfer', icon: CreditCard },
];

/* ─── Inline Pay Panel ────────────────────────────────────────────────────── */
function PayPanel({ member, groupId, creditorId, maxAmount, onSuccess, onCancel }) {
  const [amount, setAmount]           = useState('');
  const [method, setMethod]           = useState('cash');
  const [loading, setLoading]         = useState(false);
  const [done, setDone]               = useState(false);
  const [error, setError]             = useState('');

  const config = { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } };

  const handlePay = async () => {
    const num = parseFloat(amount);
    if (!num || num <= 0)          { setError('Enter a valid amount'); return; }
    if (num > maxAmount + 0.01)    { setError(`Max you can pay is $${maxAmount.toFixed(2)}`); return; }
    setError('');
    setLoading(true);
    try {
      await axios.post('http://localhost:5000/api/settlements', {
        groupId,
        receiverId: creditorId,
        amount: num,
        method,
      }, config);
      setDone(true);
      setTimeout(() => { onSuccess(); }, 1400);
    } catch {
      setError('Payment failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <div className="mt-3 flex flex-col items-center gap-2 py-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
        <CheckCircle2 size={26} className="text-emerald-400" />
        <p className="text-emerald-400 font-semibold text-sm">Payment Recorded!</p>
      </div>
    );
  }

  return (
    <div className="mt-3 rounded-xl border border-primary/25 bg-primary/5 p-4 space-y-4 animate-fade-in">

      {/* Amount input */}
      <div>
        <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
          How much do you want to pay?
        </label>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 font-bold text-lg">$</span>
          <input
            type="number"
            step="0.01"
            min="0.01"
            max={maxAmount.toFixed(2)}
            value={amount}
            onChange={e => { setAmount(e.target.value); setError(''); }}
            placeholder={maxAmount.toFixed(2)}
            className="w-full bg-zinc-900 border border-zinc-700 rounded-xl pl-8 pr-4 py-2.5 text-white font-bold text-lg focus:outline-none focus:border-primary transition-colors"
            autoFocus
          />
        </div>
        {/* Quick-fill chips */}
        <div className="flex gap-2 mt-2">
          {[0.25, 0.5, 1].map(frac => {
            const val = parseFloat((maxAmount * frac).toFixed(2));
            return (
              <button
                key={frac}
                type="button"
                onClick={() => setAmount(String(val))}
                className="flex-1 text-xs font-semibold py-1.5 rounded-lg bg-zinc-800 border border-zinc-700 text-zinc-400 hover:border-primary/50 hover:text-primary transition-all"
              >
                {frac === 1 ? 'Full' : frac === 0.5 ? 'Half' : '¼'} ${val}
              </button>
            );
          })}
        </div>
        {error && <p className="text-red-400 text-xs mt-1.5 font-medium">{error}</p>}
      </div>

      {/* Payment method */}
      <div>
        <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
          Payment Method
        </label>
        <div className="grid grid-cols-3 gap-2">
          {PAYMENT_METHODS.map(pm => (
            <button
              key={pm.id}
              type="button"
              onClick={() => setMethod(pm.id)}
              className={`flex flex-col items-center gap-1.5 p-2.5 rounded-xl border text-xs font-semibold transition-all ${
                method === pm.id
                  ? 'bg-primary/20 border-primary text-primary'
                  : 'bg-zinc-900 border-zinc-800 text-zinc-500 hover:border-zinc-600 hover:text-zinc-300'
              }`}
            >
              <pm.icon size={16} />
              {pm.label}
            </button>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 py-2 rounded-xl text-sm font-semibold border border-zinc-700 text-zinc-400 hover:text-zinc-200 hover:border-zinc-600 transition-colors"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handlePay}
          disabled={loading || !amount}
          className="flex-1 py-2 rounded-xl text-sm font-bold bg-primary hover:bg-primary-dark text-white flex items-center justify-center gap-2 transition-colors disabled:opacity-50 active:scale-95"
        >
          {loading ? 'Sending...' : <><Send size={15} /> Confirm Pay</>}
        </button>
      </div>
    </div>
  );
}

/* ─── Main Modal ──────────────────────────────────────────────────────────── */
export default function SettleUpModal({ isOpen, onClose, group, balances, expenses, settlements = [], onSuccess }) {
  const { user } = useContext(AuthContext);
  // openPayPanelFor = member id whose inline pay panel is open
  const [openPayPanelFor, setOpenPayPanelFor] = useState(null);

  if (!isOpen || !group) return null;

  const members = group.members || [];
  const actualExpenses = expenses.filter(e => !e.isPayment);
  const totalExpenses  = actualExpenses.reduce((sum, e) => sum + Number(e.amount), 0);

  // Net balance per member: positive = creditor, negative = debtor
  const memberBalances = members.map(m => {
    // Exact share based on ExpenseSplit
    const share = actualExpenses.reduce((sum, e) => {
      const split = e.splits?.find(s => s.owedById === m.id || s.owedBy?.id === m.id);
      return sum + (split ? Number(split.amount) : 0);
    }, 0);

    let paid = actualExpenses.filter(e => e.paidById === m.id).reduce((s, e) => s + Number(e.amount), 0);
    
    // Adjust for settlements
    const sent = settlements.filter(s => s.payerId === m.id && s.status === 'completed').reduce((s, e) => s + Number(e.amount), 0);
    const received = settlements.filter(s => s.receiverId === m.id && s.status === 'completed').reduce((s, e) => s + Number(e.amount), 0);
    
    paid = paid + sent - received;
    const net = paid - share;
    return { ...m, paid, share, net };
  });

  const handlePaySuccess = () => {
    setOpenPayPanelFor(null);
    onSuccess();
    // keep modal open to show updated state
  };

  return (
    <div className="fixed inset-0 bg-zinc-950/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="glass rounded-2xl w-full max-w-lg shadow-2xl animate-scale-in flex flex-col max-h-[92vh]">

        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-zinc-800 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
              <ArrowRightLeft size={20} className="text-primary" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Settle Up</h2>
              <p className="text-zinc-500 text-xs">{group.name}</p>
            </div>
          </div>
          <button
            onClick={() => { setOpenPayPanelFor(null); onClose(); }}
            className="text-zinc-500 hover:text-zinc-300 p-2 rounded-lg hover:bg-zinc-800 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="overflow-y-auto flex-1">

          {/* ── Member Summary ─────────────────────────────────────── */}
          <div className="p-6 border-b border-zinc-800/60">
            <div className="flex items-center gap-2 mb-4">
              <Users size={15} className="text-primary" />
              <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Member Summary</p>
            </div>

            {/* Totals bar */}
            <div className="bg-zinc-900/60 rounded-xl p-4 mb-4 flex items-center justify-between">
              <div>
                <p className="text-zinc-400 text-xs">Total Expenses</p>
                <p className="text-2xl font-black text-white">${totalExpenses.toFixed(2)}</p>
              </div>
              <div className="text-right">
                <p className="text-zinc-400 text-xs">Group Members</p>
                <p className="text-2xl font-black text-primary">{members.length}</p>
              </div>
            </div>

            {/* Member rows */}
            <div className="space-y-2">
              {memberBalances.map(m => {
                const isDebtor         = m.net < -0.01;
                const panelOpen        = openPayPanelFor === m.id;
                
                // Find exactly who this person owes according to the simplified debts
                const userDebts        = balances.filter(b => b.from === m.id);
                const primaryDebt      = userDebts[0];
                const creditorId       = primaryDebt ? primaryDebt.to : null;
                const maxPayable       = primaryDebt ? primaryDebt.amount : 0;

                return (
                  <div
                    key={m.id}
                    className={`rounded-xl border transition-all ${
                      isDebtor
                        ? 'border-red-500/20 bg-red-500/5'
                        : 'border-zinc-800/50 bg-zinc-900/40'
                    }`}
                  >
                    {/* Main row */}
                    <div className="flex items-center gap-3 p-3">
                      <img
                        src={`https://ui-avatars.com/api/?name=${encodeURIComponent(m.name)}&background=27272a&color=fff`}
                        className="w-8 h-8 rounded-full flex-shrink-0"
                        alt=""
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-zinc-200 truncate">
                          {m.name}{' '}
                          {m.id === user?.id && (
                            <span className="text-primary/70 text-xs">(You)</span>
                          )}
                        </p>
                        <p className="text-xs text-zinc-500">
                          Paid ${m.paid.toFixed(2)} · Share ${m.share.toFixed(2)}
                        </p>
                      </div>

                      {/* Balance badge */}
                      <div className={`flex-shrink-0 px-2.5 py-1 rounded-lg text-sm font-bold ${
                        m.net > 0.01
                          ? 'text-emerald-400 bg-emerald-400/10'
                          : m.net < -0.01
                            ? 'text-red-400 bg-red-400/10'
                            : 'text-zinc-500 bg-zinc-800/50'
                      }`}>
                        {m.net > 0.01
                          ? `+$${m.net.toFixed(2)}`
                          : m.net < -0.01
                            ? `-$${Math.abs(m.net).toFixed(2)}`
                            : 'Settled'}
                      </div>

                      {/* Pay button — only for debtors */}
                      {isDebtor && creditorId && (
                        <button
                          onClick={() => setOpenPayPanelFor(panelOpen ? null : m.id)}
                          className={`flex-shrink-0 ml-1 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all active:scale-95 ${
                            panelOpen
                              ? 'bg-zinc-700 text-zinc-300'
                              : 'bg-primary hover:bg-primary-dark text-white'
                          }`}
                        >
                          {panelOpen ? 'Cancel' : <><Send size={12} /> Pay</>}
                        </button>
                      )}
                    </div>

                    {/* Inline pay panel */}
                    {panelOpen && creditorId && (
                      <div className="px-3 pb-3">
                        <PayPanel
                          member={m}
                          groupId={group.id}
                          creditorId={creditorId}
                          maxAmount={maxPayable}
                          onSuccess={handlePaySuccess}
                          onCancel={() => setOpenPayPanelFor(null)}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* ── Outstanding Debts ───────────────────────────────────────── */}
          <div className="p-6">
            {balances.length === 0 ? (
              <div className="flex flex-col items-center gap-3 py-6">
                <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
                  <CheckCircle2 size={28} className="text-primary" />
                </div>
                <p className="text-white font-semibold">All debts are settled!</p>
                <p className="text-zinc-500 text-sm text-center">Everyone has paid their fair share.</p>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-2 mb-4">
                  <DollarSign size={15} className="text-primary" />
                  <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Outstanding Debts</p>
                </div>
                <div className="space-y-3">
                  {balances.map((txn, idx) => {
                    const fromUser = members.find(m => m.id === txn.from);
                    const toUser   = members.find(m => m.id === txn.to);
                    const isMe     = txn.from === user?.id;
                    return (
                      <div
                        key={idx}
                        className={`rounded-xl border p-4 ${
                          isMe
                            ? 'border-primary/25 bg-primary/5'
                            : 'border-zinc-800 bg-zinc-900/40'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="flex items-center">
                              <img
                                src={`https://ui-avatars.com/api/?name=${encodeURIComponent(fromUser?.name || '')}&background=27272a&color=fff`}
                                className="w-7 h-7 rounded-full"
                                alt=""
                              />
                              <ArrowRightLeft size={12} className="text-zinc-600 mx-2" />
                              <img
                                src={`https://ui-avatars.com/api/?name=${encodeURIComponent(toUser?.name || '')}&background=10b981&color=fff`}
                                className="w-7 h-7 rounded-full"
                                alt=""
                              />
                            </div>
                            <p className="text-sm font-medium text-zinc-300 truncate">
                              <span className={isMe ? 'text-primary font-bold' : 'text-red-400'}>
                                {isMe ? 'You' : fromUser?.name}
                              </span>
                              {' '}→{' '}
                              <span className="text-emerald-400">{toUser?.name}</span>
                            </p>
                          </div>
                          <div className="flex items-center gap-3 flex-shrink-0">
                            <span className="text-lg font-black text-white">${txn.amount.toFixed(2)}</span>
                            {isMe && (
                              <button
                                onClick={() => setOpenPayPanelFor(
                                  // find this user in member balances
                                  members.find(m => m.id === txn.from)?.id || null
                                )}
                                className="bg-primary hover:bg-primary-dark text-white text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 transition-colors active:scale-95"
                              >
                                <Send size={12} /> Pay
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-zinc-800 flex-shrink-0">
          <button
            onClick={() => { setOpenPayPanelFor(null); onClose(); }}
            className="w-full btn-secondary py-2.5"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
