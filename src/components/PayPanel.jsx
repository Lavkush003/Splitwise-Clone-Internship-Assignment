import React, { useState } from 'react';
import { Banknote, Smartphone, CreditCard, Send, CheckCircle2 } from 'lucide-react';
import axios from 'axios';

const PAYMENT_METHODS = [
  { id: 'cash',          label: 'Cash',         icon: Banknote },
  { id: 'upi',           label: 'UPI',           icon: Smartphone },
  { id: 'bank_transfer', label: 'Bank Transfer', icon: CreditCard },
];

export default function PayPanel({ member, groupId, creditorId, maxAmount, onSuccess, onCancel }) {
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
