import React, { useEffect, useState, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, Plus, UserPlus, Receipt, ArrowRightLeft } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

export default function GroupView() {
  const { id } = useParams();
  const { user } = useContext(AuthContext);
  const [group, setGroup] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [balances, setBalances] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals state
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [showMemberModal, setShowMemberModal] = useState(false);
  
  // Member Form
  const [newMemberEmail, setNewMemberEmail] = useState('');
  const [invitePrompt, setInvitePrompt] = useState(false);
  const [notFoundEmail, setNotFoundEmail] = useState('');
  
  // Expense Form
  const [expDesc, setExpDesc] = useState('');
  const [expAmount, setExpAmount] = useState('');

  const [error, setError] = useState(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      // Fetch group first so members + invites load even if expenses fail
      const grpRes = await axios.get(`http://localhost:5000/api/groups/${id}`);
      setGroup(grpRes.data);

      // Fetch expenses and balances (non-blocking — fail gracefully)
      try {
        const [expRes, balRes] = await Promise.all([
          axios.get(`http://localhost:5000/api/expenses/group/${id}`),
          axios.get(`http://localhost:5000/api/groups/${id}/balances`)
        ]);
        setExpenses(expRes.data);
        setBalances(balRes.data);
      } catch (subErr) {
        console.error('Could not load expenses/balances:', subErr);
      }
    } catch (err) {
      console.error('fetchData error:', err);
      setError(err.response?.data?.message || 'Could not load group. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  const handleAddMember = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`http://localhost:5000/api/groups/${id}/members`, { email: newMemberEmail });
      setNewMemberEmail('');
      setShowMemberModal(false);
      setInvitePrompt(false);
      fetchData();
    } catch (err) {
      console.error(err);
      if (err.response?.status === 404 && err.response?.data?.message === 'User not found with this email') {
        setNotFoundEmail(newMemberEmail);
        setInvitePrompt(true);
      } else {
        alert(err.response?.data?.message || 'Error adding member');
      }
    }
  };

  const handleSendInvite = async () => {
    try {
      await axios.post(`http://localhost:5000/api/groups/${id}/invites`, { email: notFoundEmail });
      setNewMemberEmail('');
      setNotFoundEmail('');
      setInvitePrompt(false);
      setShowMemberModal(false);
      fetchData();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Error sending invite');
    }
  };

  const handleAddExpense = async (e) => {
    e.preventDefault();
    try {
      // For simplicity, we implement Equal Split among all current members
      const amount = parseFloat(expAmount);
      const splitAmount = (amount / group.members.length).toFixed(2);
      
      let splits = group.members.map(m => ({ userId: m.id, amount: splitAmount }));
      const totalSplits = splits.reduce((sum, s) => sum + Number(s.amount), 0);
      if (Math.abs(totalSplits - amount) > 0.001) {
          splits[0].amount = (Number(splits[0].amount) + (amount - totalSplits)).toFixed(2);
      }

      await axios.post(`http://localhost:5000/api/expenses`, {
        groupId: id,
        description: expDesc,
        amount,
        splits
      });
      
      setExpDesc('');
      setExpAmount('');
      setShowExpenseModal(false);
      fetchData();
    } catch (err) {
      console.error(err);
      alert('Error adding expense');
    }
  };

  const handleSettle = async (txn) => {
    if (window.confirm(`Record a payment of $${txn.amount.toFixed(2)} to settle this debt?`)) {
      try {
        await axios.post(`http://localhost:5000/api/expenses/settle`, {
          groupId: id,
          owedById: txn.to,
          amount: txn.amount
        });
        fetchData();
      } catch (err) {
        console.error(err);
        alert('Error settling up');
      }
    }
  };

  if (loading) return <div className="text-white text-center py-20">Loading group details...</div>;
  if (error || !group) return (
    <div className="text-center py-20">
      <p className="text-red-400 text-lg font-medium mb-2">{error || 'Group not found'}</p>
      <button onClick={fetchData} className="mt-4 text-emerald-400 hover:text-emerald-300 underline text-sm">Try again</button>
    </div>
  );

  return (
    <div className="animate-in fade-in duration-500">
      <Link to="/" className="inline-flex items-center gap-2 text-emerald-400 hover:text-emerald-300 font-medium mb-6 transition-colors">
        <ArrowLeft size={18} /> Back to Dashboard
      </Link>

      <div className="bg-gradient-to-br from-slate-800 to-slate-900 border border-white/5 rounded-3xl p-8 shadow-2xl mb-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl -mr-16 -mt-16"></div>
        <div className="flex justify-between items-start relative z-10">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2 tracking-tight">{group.name}</h1>
            <p className="text-slate-400 text-lg max-w-2xl">{group.description}</p>
          </div>
          <div className="flex gap-3">
            <button 
              onClick={() => { setShowMemberModal(true); setInvitePrompt(false); setNewMemberEmail(''); }}
              className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 text-white px-4 py-2.5 rounded-xl font-medium transition-colors border border-white/5 shadow-sm"
            >
              <UserPlus size={18} /> Add Member
            </button>
            <button 
              onClick={() => setShowExpenseModal(true)}
              className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-4 py-2.5 rounded-xl font-semibold transition-all shadow-lg shadow-emerald-500/20"
            >
              <Receipt size={18} /> Add Expense
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <Receipt size={24} className="text-emerald-400" />
            Recent Activity
          </h2>
          {expenses.length === 0 ? (
            <div className="bg-slate-900/50 border border-dashed border-white/10 rounded-2xl p-10 text-center">
              <p className="text-slate-400">No expenses recorded yet.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {expenses.map(exp => (
                <div key={exp.id} className="bg-slate-800/50 border border-white/5 rounded-2xl p-5 flex justify-between items-center hover:bg-slate-800 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className={`${exp.isPayment ? 'bg-amber-500/10' : 'bg-emerald-500/10'} p-3 rounded-xl`}>
                      {exp.isPayment ? <ArrowRightLeft size={24} className="text-amber-400" /> : <Receipt size={24} className="text-emerald-400" />}
                    </div>
                    <div>
                      <h4 className="font-bold text-lg text-white">{exp.description}</h4>
                      <p className="text-sm text-slate-400">
                        {exp.isPayment ? (
                           <span><span className="text-amber-400">{exp.paidBy?.name}</span> paid <span className="text-emerald-400">{exp.splits[0]?.owedBy?.name}</span></span>
                        ) : (
                           <span>Paid by <span className="text-emerald-400">{exp.paidBy?.name}</span></span>
                        )} on {new Date(exp.date).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`text-2xl font-bold ${exp.isPayment ? 'text-amber-400' : 'text-white'}`}>${Number(exp.amount).toFixed(2)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-8">
          <div>
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <ArrowRightLeft size={20} className="text-amber-400" />
              How to Settle Up
            </h2>
            {balances.length === 0 ? (
              <p className="text-slate-400 bg-slate-800/50 p-4 rounded-xl border border-white/5 text-sm">All debts are settled!</p>
            ) : (
              <div className="space-y-3">
                {balances.map((txn, idx) => {
                  const fromUser = group.members.find(m => m.id === txn.from)?.name || 'Unknown';
                  const toUser = group.members.find(m => m.id === txn.to)?.name || 'Unknown';
                  return (
                    <div key={idx} className="bg-slate-800/50 border border-white/5 rounded-xl p-4 flex flex-col gap-3">
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="text-slate-300 font-medium text-sm">
                            <span className="text-red-400">{fromUser}</span> owes <span className="text-emerald-400">{toUser}</span>
                          </p>
                        </div>
                        <div className="font-bold text-white">${txn.amount.toFixed(2)}</div>
                      </div>
                      {txn.from === user?.id && (
                        <button 
                          onClick={() => handleSettle(txn)}
                          className="bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 font-medium py-1.5 px-3 rounded-lg text-sm transition-colors border border-emerald-500/30"
                        >
                          Settle Up
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div>
            <h2 className="text-xl font-bold text-white mb-4">Members</h2>
            <div className="flex flex-wrap gap-2">
              {group.members.map(m => (
                <span key={m.id} className="bg-slate-800 border border-white/10 px-3 py-1.5 rounded-lg text-slate-300 text-sm font-medium flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                  {m.name}
                  {m.id === user?.id && <span className="text-emerald-500/50 ml-1">(You)</span>}
                </span>
              ))}
              {group.invites && group.invites.map(inv => (
                <span key={inv.id} className="bg-slate-800/50 border border-dashed border-white/20 px-3 py-1.5 rounded-lg text-slate-400 text-sm font-medium flex items-center gap-2" title="Pending Invite">
                  <div className="w-2 h-2 rounded-full bg-amber-500"></div>
                  {inv.email}
                  <span className="text-amber-500/50 ml-1">(Pending)</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {showMemberModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-white/10 rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <h2 className="text-2xl font-bold text-white mb-4">Add Member</h2>
            {!invitePrompt ? (
              <form onSubmit={handleAddMember} className="flex flex-col gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">User Email</label>
                  <input 
                    type="email" 
                    value={newMemberEmail}
                    onChange={(e) => setNewMemberEmail(e.target.value)}
                    className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                    required
                  />
                </div>
                <div className="flex gap-3 mt-4">
                  <button type="button" onClick={() => setShowMemberModal(false)} className="flex-1 px-4 py-2.5 rounded-xl font-medium text-slate-300 hover:bg-slate-800 transition-colors">Cancel</button>
                  <button type="submit" className="flex-1 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-2.5 px-4 rounded-xl transition-all">Add</button>
                </div>
              </form>
            ) : (
              <div className="flex flex-col gap-4 bg-slate-950 rounded-xl p-6 border border-white/5">
                <p className="text-slate-300 font-medium text-center">User not found with email <br/><span className="text-emerald-400 font-bold">{notFoundEmail}</span></p>
                <p className="text-slate-400 text-sm text-center">Would you like to send an invite?</p>
                <div className="flex gap-3 mt-2">
                  <button type="button" onClick={() => { setInvitePrompt(false); setShowMemberModal(false); }} className="flex-1 px-4 py-2.5 rounded-xl font-medium text-slate-300 hover:bg-slate-800 transition-colors">Cancel</button>
                  <button type="button" onClick={handleSendInvite} className="flex-1 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-2.5 px-4 rounded-xl transition-all">Invite</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {showExpenseModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-white/10 rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <h2 className="text-2xl font-bold text-white mb-4">Add Expense</h2>
            <form onSubmit={handleAddExpense} className="flex flex-col gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Description</label>
                <input 
                  type="text" 
                  value={expDesc}
                  onChange={(e) => setExpDesc(e.target.value)}
                  className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Amount ($)</label>
                <input 
                  type="number" 
                  step="0.01"
                  value={expAmount}
                  onChange={(e) => setExpAmount(e.target.value)}
                  className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                  required
                />
              </div>
              <p className="text-xs text-slate-400 mt-2">Note: For MVP, expenses are split equally among all members.</p>
              <div className="flex gap-3 mt-4">
                <button type="button" onClick={() => setShowExpenseModal(false)} className="flex-1 px-4 py-2.5 rounded-xl font-medium text-slate-300 hover:bg-slate-800 transition-colors">Cancel</button>
                <button type="submit" className="flex-1 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-2.5 px-4 rounded-xl transition-all">Add</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
