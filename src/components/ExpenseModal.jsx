import React, { useState, useEffect } from 'react';
import { X, SplitSquareHorizontal, Percent, Hash, Calculator, Users, Pencil, Plus } from 'lucide-react';
import axios from 'axios';

const config = { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } };

export default function ExpenseModal({ isOpen, onClose, groupId, members, onSuccess, editExpense }) {
  const isEditing = !!editExpense;

  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [splitMethod, setSplitMethod] = useState('EQUAL');
  const [splitData, setSplitData] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Init / re-init when modal opens or editExpense changes
  useEffect(() => {
    if (!isOpen) return;

    if (isEditing) {
      setDescription(editExpense.description || '');
      setAmount(String(editExpense.amount || ''));
      setSplitMethod(editExpense.splitMethod || 'EQUAL');
    } else {
      setDescription('');
      setAmount('');
      setSplitMethod('EQUAL');
    }
    setError('');
  }, [isOpen, editExpense]);

  // Re-init split data when members or splitMethod changes
  useEffect(() => {
    if (!members) return;
    const init = {};
    members.forEach(m => {
      const existingSplit = isEditing
        ? editExpense?.splits?.find(s => s.owedById === m.id)
        : null;
      init[m.id] = {
        included: existingSplit ? true : !isEditing,
        value: existingSplit ? String(existingSplit.amount) : ''
      };
    });
    setSplitData(init);
  }, [members, isOpen]);

  if (!isOpen) return null;

  const handleSplitDataChange = (userId, field, val) => {
    setSplitData(prev => ({ ...prev, [userId]: { ...prev[userId], [field]: val } }));
  };

  const calculateFinalSplits = () => {
    const totalAmount = parseFloat(amount);
    if (isNaN(totalAmount) || totalAmount <= 0) throw new Error('Enter a valid amount');
    let finalSplits = [];
    const activeMembers = members.filter(m => splitData[m.id]?.included);
    if (activeMembers.length === 0) throw new Error('Must include at least one member');

    if (splitMethod === 'EQUAL') {
      const perPerson = totalAmount / activeMembers.length;
      finalSplits = activeMembers.map(m => ({ userId: m.id, amount: perPerson.toFixed(2) }));
      const sum = finalSplits.reduce((a, c) => a + Number(c.amount), 0);
      if (Math.abs(sum - totalAmount) > 0.001) finalSplits[0].amount = (Number(finalSplits[0].amount) + (totalAmount - sum)).toFixed(2);
    } else if (splitMethod === 'EXACT' || splitMethod === 'UNEQUAL') {
      let sum = 0;
      finalSplits = activeMembers.map(m => {
        const val = parseFloat(splitData[m.id].value) || 0;
        sum += val;
        return { userId: m.id, amount: val.toFixed(2) };
      });
      if (Math.abs(sum - totalAmount) > 0.01) throw new Error(`Amounts must add up to $${totalAmount.toFixed(2)}`);
    } else if (splitMethod === 'PERCENTAGE') {
      let sumPct = 0;
      finalSplits = activeMembers.map(m => {
        const pct = parseFloat(splitData[m.id].value) || 0;
        sumPct += pct;
        return { userId: m.id, amount: ((totalAmount * pct) / 100).toFixed(2) };
      });
      if (Math.abs(sumPct - 100) > 0.01) throw new Error('Percentages must add up to 100%');
      const sum = finalSplits.reduce((a, c) => a + Number(c.amount), 0);
      if (Math.abs(sum - totalAmount) > 0.001) finalSplits[0].amount = (Number(finalSplits[0].amount) + (totalAmount - sum)).toFixed(2);
    } else if (splitMethod === 'SHARES') {
      let totalShares = 0;
      activeMembers.forEach(m => totalShares += (parseFloat(splitData[m.id].value) || 0));
      if (totalShares <= 0) throw new Error('Total shares must be > 0');
      finalSplits = activeMembers.map(m => {
        const shares = parseFloat(splitData[m.id].value) || 0;
        return { userId: m.id, amount: ((totalAmount * shares) / totalShares).toFixed(2) };
      });
      const sum = finalSplits.reduce((a, c) => a + Number(c.amount), 0);
      if (Math.abs(sum - totalAmount) > 0.001) finalSplits[0].amount = (Number(finalSplits[0].amount) + (totalAmount - sum)).toFixed(2);
    }
    return finalSplits.filter(s => Number(s.amount) > 0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const splits = calculateFinalSplits();
      if (isEditing) {
        await axios.put(`http://localhost:5000/api/expenses/${editExpense.id}`, {
          description, amount: parseFloat(amount), splits, splitMethod
        }, config);
      } else {
        await axios.post('http://localhost:5000/api/expenses', {
          groupId, description, amount: parseFloat(amount), splits, splitMethod
        }, config);
      }
      onSuccess();
      onClose();
    } catch (err) {
      setError(err.message || err.response?.data?.message || 'Error saving expense');
    } finally {
      setLoading(false);
    }
  };

  const SPLIT_METHODS = [
    { id: 'EQUAL', icon: SplitSquareHorizontal, label: '=', title: 'Equal' },
    { id: 'EXACT', icon: Hash, label: '1.23', title: 'Exact Amounts' },
    { id: 'PERCENTAGE', icon: Percent, label: '%', title: 'By Percentage' },
    { id: 'SHARES', icon: Calculator, label: 'x', title: 'By Shares' },
    { id: 'UNEQUAL', icon: Users, label: '+-', title: 'Unequal' },
  ];

  return (
    <div className="fixed inset-0 bg-zinc-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="glass rounded-2xl w-full max-w-lg shadow-2xl flex flex-col max-h-[90vh] animate-scale-in">
        <div className="flex justify-between items-center p-6 border-b border-zinc-800">
          <h2 className="text-xl font-bold text-zinc-100 flex items-center gap-2">
            {isEditing ? <Pencil size={18} className="text-primary" /> : <Plus size={18} className="text-primary" />}
            {isEditing ? 'Edit Expense' : 'Add Expense'}
          </h2>
          <button onClick={onClose} className="text-zinc-500 hover:text-zinc-300 transition-colors"><X size={20} /></button>
        </div>

        <div className="overflow-y-auto p-6 flex-1">
          {error && <div className="bg-danger/10 border border-danger/30 text-danger px-4 py-3 rounded-xl mb-4 text-sm">{error}</div>}

          <form id="expense-form" onSubmit={handleSubmit} className="space-y-5">
            <div className="flex gap-4">
              <div className="flex-1">
                <label className="block text-xs font-semibold text-zinc-400 mb-1.5 uppercase tracking-wider">Description</label>
                <input type="text" value={description} onChange={e => setDescription(e.target.value)} required placeholder="e.g. Dinner" className="input-field" />
              </div>
              <div className="w-1/3">
                <label className="block text-xs font-semibold text-zinc-400 mb-1.5 uppercase tracking-wider">Amount ($)</label>
                <input type="number" step="0.01" value={amount} onChange={e => setAmount(e.target.value)} required placeholder="0.00" className="input-field" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-400 mb-2 uppercase tracking-wider">Split Method</label>
              <div className="grid grid-cols-5 gap-2">
                {SPLIT_METHODS.map(method => (
                  <button
                    key={method.id}
                    type="button"
                    onClick={() => setSplitMethod(method.id)}
                    title={method.title}
                    className={`flex flex-col items-center justify-center p-2 rounded-xl border transition-all ${splitMethod === method.id ? 'bg-primary/20 border-primary text-primary' : 'bg-zinc-900 border-zinc-800 text-zinc-500 hover:border-zinc-700 hover:text-zinc-300'}`}
                  >
                    <method.icon size={18} className="mb-1" />
                    <span className="text-[10px] font-bold">{method.label}</span>
                  </button>
                ))}
              </div>
              <p className="text-xs text-zinc-600 mt-1.5">{SPLIT_METHODS.find(m => m.id === splitMethod)?.title}</p>
            </div>

            <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4 space-y-3">
              <h3 className="text-sm font-semibold text-zinc-300">Split details</h3>
              {members?.map(m => (
                <div key={m.id} className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={splitData[m.id]?.included || false}
                    onChange={(e) => handleSplitDataChange(m.id, 'included', e.target.checked)}
                    className="w-4 h-4 rounded bg-zinc-800 border-zinc-700 text-primary focus:ring-primary accent-primary"
                  />
                  <img src={`https://ui-avatars.com/api/?name=${encodeURIComponent(m.name)}&background=27272a&color=fff`} className="w-6 h-6 rounded-full" alt="" />
                  <span className={`text-sm flex-1 ${!splitData[m.id]?.included ? 'text-zinc-600 line-through' : 'text-zinc-300'}`}>{m.name}</span>
                  {splitMethod !== 'EQUAL' && splitData[m.id]?.included && (
                    <input
                      type="number"
                      step={splitMethod === 'SHARES' ? '1' : '0.01'}
                      placeholder={splitMethod === 'PERCENTAGE' ? '%' : splitMethod === 'SHARES' ? 'shares' : '$'}
                      value={splitData[m.id]?.value || ''}
                      onChange={(e) => handleSplitDataChange(m.id, 'value', e.target.value)}
                      className="w-24 bg-zinc-800 border border-zinc-700 rounded-lg px-2 py-1 text-sm text-right text-zinc-200 outline-none focus:border-primary transition-colors"
                      required
                    />
                  )}
                </div>
              ))}
            </div>
          </form>
        </div>

        <div className="p-6 border-t border-zinc-800 flex gap-3">
          <button onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          <button type="submit" form="expense-form" disabled={loading} className="btn-primary flex-1 disabled:opacity-60">
            {loading ? 'Saving...' : isEditing ? 'Update Expense' : 'Save Expense'}
          </button>
        </div>
      </div>
    </div>
  );
}
