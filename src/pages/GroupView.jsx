import React, { useEffect, useState, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, UserPlus, Receipt, ArrowRightLeft, CheckCircle2, Trash2, RefreshCw, Pencil, Users, Download, Plus, Upload } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import ExpenseModal from '../components/ExpenseModal';
import RecurringExpenseModal from '../components/RecurringExpenseModal';
import SettleUpModal from '../components/SettleUpModal';
import PayPanel from '../components/PayPanel';
import CSVImportTab from '../components/CSVImportTab';

export default function GroupView() {
  const { id } = useParams();
  const { user } = useContext(AuthContext);
  const [group, setGroup] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [balances, setBalances] = useState([]);
  const [recurring, setRecurring] = useState([]);
  const [settlements, setSettlements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('expenses'); // 'expenses' | 'recurring' | 'import'

  // Modals state
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [showRecurringModal, setShowRecurringModal] = useState(false);
  const [showSettleModal, setShowSettleModal] = useState(false);
  const [openPayPanelFor, setOpenPayPanelFor] = useState(null);
  const [editingExpense, setEditingExpense] = useState(null);

  // Member Form
  const [newMemberEmail, setNewMemberEmail] = useState('');
  const [memberMsg, setMemberMsg] = useState(null);
  const [error, setError] = useState(null);

  const config = { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } };

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      const grpRes = await axios.get(`http://localhost:5000/api/groups/${id}`, config);
      setGroup(grpRes.data);

      try {
        const [expRes, balRes, recRes, setRes] = await Promise.all([
          axios.get(`http://localhost:5000/api/expenses/group/${id}`, config),
          axios.get(`http://localhost:5000/api/groups/${id}/balances`, config),
          axios.get(`http://localhost:5000/api/recurring/group/${id}`, config),
          axios.get(`http://localhost:5000/api/settlements/group/${id}`, config),
        ]);
        
        const rawExpenses = expRes.data.map(e => ({ ...e, isPayment: false }));
        const rawSettlements = setRes.data.map(s => ({
          ...s,
          isPayment: true,
          description: 'Payment',
          paidBy: s.payer,
          splits: [{ owedBy: s.receiver }]
        }));
        
        const mergedTimeline = [...rawExpenses, ...rawSettlements].sort((a, b) => new Date(b.date) - new Date(a.date));
        
        setExpenses(mergedTimeline);
        setBalances(balRes.data);
        setRecurring(recRes.data);
        setSettlements(setRes.data);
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

  useEffect(() => { fetchData(); }, [id]);

  const handleAddMember = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`http://localhost:5000/api/groups/${id}/invites`, { email: newMemberEmail }, config);
      setMemberMsg({ type: 'success', text: res.data.message });
      setNewMemberEmail('');
      setTimeout(() => { setShowMemberModal(false); setMemberMsg(null); fetchData(); }, 1500);
    } catch (err) {
      setMemberMsg({ type: 'error', text: err.response?.data?.message || 'Error processing request' });
    }
  };

  const handleResendInvite = async (email) => {
    try {
      await axios.post(`http://localhost:5000/api/groups/${id}/invites/resend`, { email }, config);
      alert(`Invite resent to ${email}`);
    } catch {
      alert(`Could not resend invite to ${email}`);
    }
  };

  const downloadCSV = () => {
    try {
      if (!expenses || expenses.length === 0) return;
      const header = ['Date', 'Description', 'Amount', 'Type', 'Paid By', 'Splits'].join(',');
      const rows = expenses.map(exp => {
        const type = exp.isPayment ? 'Payment' : 'Expense';
        const paidBy = exp.paidBy?.name || 'Unknown';
        let splitsDesc = '';
        if (exp.splits && Array.isArray(exp.splits)) {
           splitsDesc = exp.splits.map(s => `${s.owedBy?.name || s.owedById || 'Unknown'} owes ${s.amount}`).join('; ');
        }
        return [
          new Date(exp.date).toLocaleDateString(),
          `"${(exp.description || '').replace(/"/g, '""')}"`,
          exp.amount,
          type,
          `"${paidBy}"`,
          `"${splitsDesc.replace(/"/g, '""')}"`
        ].join(',');
      });
      const csvData = [header, ...rows].join('\n');
      const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
      
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `${group?.name?.replace(/\s+/g, '_') || 'group'}_expenses.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('CSV Export Error:', error);
      alert('Could not export CSV data. Please try again.');
    }
  };

  const handleDeleteExpense = async (expId) => {
    if (!window.confirm('Delete this expense?')) return;
    try {
      await axios.delete(`http://localhost:5000/api/expenses/${expId}`, config);
      fetchData();
    } catch {
      alert('Error deleting expense');
    }
  };

  const handleDeleteRecurring = async (recId) => {
    if (!window.confirm('Stop this recurring expense?')) return;
    try {
      await axios.delete(`http://localhost:5000/api/recurring/${recId}`, config);
      fetchData();
    } catch {
      alert('Error deleting recurring expense');
    }
  };

  if (loading) return (
    <div className="min-h-[calc(100vh-72px)] flex items-center justify-center">
      <div className="animate-spin w-10 h-10 border-4 border-primary border-t-transparent rounded-full"></div>
    </div>
  );

  if (error || !group) return (
    <div className="text-center py-20">
      <p className="text-danger text-lg font-medium mb-2">{error || 'Group not found'}</p>
      <button onClick={fetchData} className="mt-4 text-primary hover:text-primary-dark underline text-sm">Try again</button>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 animate-fade-in">
      <Link to="/" className="inline-flex items-center gap-2 text-zinc-400 hover:text-white font-medium mb-6 transition-colors">
        <ArrowLeft size={18} /> Back to Dashboard
      </Link>

      {/* Header */}
      <div className="glass rounded-3xl p-8 mb-8 relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 rounded-full blur-3xl -mr-32 -mt-32"></div>
        <div className="relative z-10">
          <h1 className="text-4xl font-bold text-white mb-2 tracking-tight">{group.name}</h1>
          <p className="text-zinc-400 text-lg max-w-2xl">{group.description || 'No description provided.'}</p>
        </div>
        <div className="flex gap-3 relative z-10 w-full md:w-auto flex-wrap">
          <button onClick={() => { setShowMemberModal(true); setNewMemberEmail(''); }} className="flex-1 md:flex-none btn-secondary flex items-center justify-center gap-2">
            <UserPlus size={18} /> Add Member
          </button>
          <button onClick={() => setShowRecurringModal(true)} className="flex-1 md:flex-none btn-secondary flex items-center justify-center gap-2">
            <RefreshCw size={18} /> Recurring
          </button>
          <button onClick={downloadCSV} className="flex-1 md:flex-none btn-secondary flex items-center justify-center gap-2">
            <Download size={18} /> CSV
          </button>
          <button onClick={() => setShowExpenseModal(true)} className="flex-1 md:flex-none btn-primary flex items-center justify-center gap-2">
            <Plus size={18} /> Add Expense
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-5">
          {/* Tab bar */}
          <div className="flex gap-1 bg-zinc-900/70 p-1 rounded-xl w-fit flex-wrap">
            <button
              onClick={() => setActiveTab('expenses')}
              className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all ${activeTab === 'expenses' ? 'bg-primary text-white shadow' : 'text-zinc-400 hover:text-white'}`}
            >
              Expenses ({expenses.length})
            </button>
            <button
              onClick={() => setActiveTab('recurring')}
              className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all flex items-center gap-2 ${activeTab === 'recurring' ? 'bg-primary text-white shadow' : 'text-zinc-400 hover:text-white'}`}
            >
              <RefreshCw size={14} /> Recurring ({recurring.length})
            </button>
            <button
              onClick={() => setActiveTab('import')}
              className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all flex items-center gap-2 ${activeTab === 'import' ? 'bg-primary text-white shadow' : 'text-zinc-400 hover:text-white'}`}
            >
              <Upload size={14} /> Import CSV
            </button>
          </div>

          {/* Expenses tab */}
          {activeTab === 'expenses' && (
            <>
              {expenses.length === 0 ? (
                <div className="glass rounded-2xl p-10 text-center border-dashed">
                  <Receipt size={40} className="text-zinc-700 mx-auto mb-3" />
                  <p className="text-zinc-500">No expenses recorded yet.</p>
                  <button onClick={() => setShowExpenseModal(true)} className="mt-4 btn-primary text-sm px-5">Add First Expense</button>
                </div>
              ) : (
                <div className="space-y-3">
                  {expenses.map(exp => (
                    <div key={exp.id} className="glass rounded-2xl p-5 flex justify-between items-center hover:bg-zinc-800/80 transition-colors group">
                      <div className="flex items-center gap-4">
                        <div className={`${exp.isPayment ? 'bg-primary/10 text-primary' : 'bg-zinc-800 text-zinc-300'} p-3 rounded-xl`}>
                          {exp.isPayment ? <ArrowRightLeft size={22} /> : <Receipt size={22} />}
                        </div>
                        <div>
                          <h4 className="font-bold text-lg text-white">{exp.description}</h4>
                          <p className="text-sm text-zinc-400">
                            {exp.isPayment ? (
                              <span><span className="text-primary">{exp.paidBy?.name}</span> paid <span className="text-zinc-300">{exp.splits[0]?.owedBy?.name}</span></span>
                            ) : (
                              <span>Paid by <span className="text-primary">{exp.paidBy?.name}</span></span>
                            )} &bull; {new Date(exp.date).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <p className={`text-2xl font-bold ${exp.isPayment ? 'text-primary' : 'text-white'}`}>
                          ${Number(exp.amount).toFixed(2)}
                        </p>
                        {!exp.isPayment && exp.paidBy?.id === user?.id && (
                          <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={() => setEditingExpense(exp)}
                              className="p-2 text-zinc-500 hover:text-primary transition-colors rounded-lg hover:bg-primary/10"
                              title="Edit"
                            >
                              <Pencil size={16} />
                            </button>
                            <button
                              onClick={() => handleDeleteExpense(exp.id)}
                              className="p-2 text-zinc-500 hover:text-danger transition-colors rounded-lg hover:bg-danger/10"
                              title="Delete"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {/* Recurring tab */}
          {activeTab === 'recurring' && (
            <>
              {recurring.length === 0 ? (
                <div className="glass rounded-2xl p-10 text-center border-dashed">
                  <RefreshCw size={40} className="text-zinc-700 mx-auto mb-3" />
                  <p className="text-zinc-500">No recurring expenses set up yet.</p>
                  <button onClick={() => setShowRecurringModal(true)} className="mt-4 btn-primary text-sm px-5">Set Up Recurring</button>
                </div>
              ) : (
                <div className="space-y-3">
                  {recurring.map(rec => (
                    <div key={rec.id} className="glass rounded-2xl p-5 flex justify-between items-center hover:bg-zinc-800/80 transition-colors group">
                      <div className="flex items-center gap-4">
                        <div className="bg-zinc-800 text-primary p-3 rounded-xl">
                          <RefreshCw size={22} />
                        </div>
                        <div>
                          <h4 className="font-bold text-lg text-white">{rec.description}</h4>
                          <p className="text-sm text-zinc-400">
                            Every <span className="text-zinc-300 font-medium capitalize">{rec.interval}</span> &bull; Next: {new Date(rec.nextOccurrence).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <p className="text-2xl font-bold text-white">${Number(rec.amount).toFixed(2)}</p>
                        <button
                          onClick={() => handleDeleteRecurring(rec.id)}
                          className="p-2 text-zinc-500 hover:text-danger transition-colors rounded-lg hover:bg-danger/10 opacity-0 group-hover:opacity-100"
                          title="Stop recurring"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {/* Import CSV tab */}
          {activeTab === 'import' && (
            <CSVImportTab
              groupId={id}
              members={group?.members || []}
              onSuccess={() => { fetchData(); setActiveTab('expenses'); }}
            />
          )}
        </div>

        {/* Right sidebar */}
        <div className="space-y-8">
          
          {/* Equal Split Summary (Dashboard view) */}
          <div>
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Users size={20} className="text-primary" /> Member Summary
            </h2>
            <div className="glass rounded-xl p-5 space-y-4">
              <div className="flex justify-between items-center border-b border-zinc-800/60 pb-4">
                <div>
                  <p className="text-zinc-400 text-xs uppercase tracking-wider mb-1">Total Expenses</p>
                  <p className="text-2xl font-black text-white">
                    ${(expenses || []).filter(e => !e.isPayment).reduce((sum, e) => sum + Number(e.amount || 0), 0).toFixed(2)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-zinc-400 text-xs uppercase tracking-wider mb-1">
                    Group Members
                  </p>
                  <p className="text-2xl font-black text-primary">
                    {(group.members || []).length}
                  </p>
                </div>
              </div>
              <div className="space-y-2">
                {(group.members || []).map(m => {
                  const actualExpenses = (expenses || []).filter(e => !e.isPayment);
                  
                  // Share based on actual splits
                  const share = actualExpenses.reduce((sum, e) => {
                    const split = e.splits?.find(s => s.owedById === m.id || s.owedBy?.id === m.id);
                    return sum + (split ? Number(split.amount) : 0);
                  }, 0);
                  
                  // Paid for actual expenses
                  let paid = actualExpenses.filter(e => e.paidById === m.id || e.paidBy?.id === m.id).reduce((s, e) => s + Number(e.amount || 0), 0);
                  
                  // Adjust for settlements
                  const sent = (settlements || []).filter(s => (s.payerId === m.id || s.payer?.id === m.id) && s.status === 'completed').reduce((s, e) => s + Number(e.amount || 0), 0);
                  const received = (settlements || []).filter(s => (s.receiverId === m.id || s.receiver?.id === m.id) && s.status === 'completed').reduce((s, e) => s + Number(e.amount || 0), 0);
                  
                  paid = paid + sent - received;
                  const net = paid - share;

                  return (
                    <div key={m.id} className="flex items-center justify-between p-2 rounded-lg bg-zinc-900/50">
                      <div className="flex items-center gap-2">
                        <img src={`https://ui-avatars.com/api/?name=${encodeURIComponent(m.name)}&background=27272a&color=fff`} className="w-6 h-6 rounded-full" alt="" />
                        <span className="text-sm font-medium text-zinc-300">
                          {m.name} {m.id === user?.id && <span className="text-primary/70 text-xs">(You)</span>}
                        </span>
                      </div>
                      <span className={`text-sm font-bold ${net > 0.01 ? 'text-emerald-400' : net < -0.01 ? 'text-red-400' : 'text-zinc-500'}`}>
                        {net > 0.01 ? `+$${net.toFixed(2)}` : net < -0.01 ? `-$${Math.abs(net).toFixed(2)}` : 'Settled'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Settle Up */}
          <div>
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <ArrowRightLeft size={20} className="text-primary" /> How to Settle Up
            </h2>
            {(!balances || balances.length === 0) ? (
              <div className="glass rounded-xl p-4 flex flex-col gap-3">
                <div className="flex items-center gap-3 text-primary">
                  <CheckCircle2 size={20} />
                  <span className="font-medium text-sm">All debts are settled!</span>
                </div>
                <button
                  onClick={() => setShowSettleModal(true)}
                  className="w-full text-xs text-zinc-500 hover:text-primary transition-colors text-left underline"
                >
                  View expense breakdown →
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {(balances || []).map((txn, idx) => {
                  const fromUser = (group.members || []).find(m => m.id === txn.from)?.name || 'Unknown';
                  const toUser   = (group.members || []).find(m => m.id === txn.to)?.name || 'Unknown';
                  const isMe     = txn.from === user?.id;
                  return (
                    <div key={idx} className={`glass rounded-xl p-4 flex flex-col gap-3 ${isMe ? 'border-primary/30' : ''}`}>
                      <div className="flex justify-between items-center">
                        <p className="text-zinc-300 font-medium text-sm">
                          <span className={isMe ? 'text-primary' : 'text-danger'}>{isMe ? 'You' : fromUser}</span>
                          {' '}owe{isMe ? '' : 's'}{' '}
                          <span className="text-emerald-400">{toUser}</span>
                        </p>
                        <div className="font-bold text-white">${txn.amount.toFixed(2)}</div>
                      </div>
                      {/* Settle Up Action */}
                      {isMe && openPayPanelFor !== txn.to ? (
                        <button
                          onClick={() => setOpenPayPanelFor(txn.to)}
                          className="bg-primary hover:bg-primary-dark text-white font-semibold py-2 px-3 rounded-lg text-sm transition-colors active:scale-95 flex items-center justify-center gap-2"
                        >
                          <ArrowRightLeft size={15} /> Settle Up
                        </button>
                      ) : isMe && openPayPanelFor === txn.to ? (
                        <PayPanel 
                           member={user}
                           groupId={id}
                           creditorId={txn.to}
                           maxAmount={txn.amount}
                           onSuccess={() => { setOpenPayPanelFor(null); fetchData(); }}
                           onCancel={() => setOpenPayPanelFor(null)}
                        />
                      ) : null}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Members */}
          <div>
            <h2 className="text-xl font-bold text-white mb-4">Members</h2>
            <div className="flex flex-wrap gap-2">
              {(group.members || []).map(m => (
                <span key={m.id} className="bg-zinc-900 border border-zinc-800 px-3 py-1.5 rounded-lg text-zinc-300 text-sm font-medium flex items-center gap-2">
                  <img src={`https://ui-avatars.com/api/?name=${encodeURIComponent(m.name)}&background=27272a&color=fff`} className="w-5 h-5 rounded-full" alt="" />
                  {m.name}
                  {m.id === user?.id && <span className="text-primary/70 ml-1">(You)</span>}
                </span>
              ))}
              {(group.invites || []).map(inv => (
                <div key={inv.id} className="glass border-dashed border-zinc-700 px-3 py-1.5 rounded-lg text-zinc-400 text-sm font-medium flex items-center gap-2 group/invite">
                  <div className="w-2 h-2 rounded-full bg-zinc-600 animate-pulse"></div>
                  <span className="truncate max-w-[120px]" title={inv.email}>{inv.email}</span>
                  <span className="text-zinc-500 text-xs">(Pending)</span>
                  <button
                    onClick={() => handleResendInvite(inv.email)}
                    className="ml-1 text-xs text-primary hover:text-primary-dark opacity-0 group-hover/invite:opacity-100 transition-opacity underline"
                  >
                    Resend
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Add Member Modal */}
      {showMemberModal && (
        <div className="fixed inset-0 bg-zinc-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass border-zinc-800 rounded-2xl p-6 w-full max-w-md shadow-2xl animate-scale-in">
            <h2 className="text-2xl font-bold text-white mb-1">Add or Invite Member</h2>
            <p className="text-zinc-400 text-sm mb-4">If registered, they'll be added directly. Otherwise, they'll receive an invite.</p>
            {memberMsg && (
              <div className={`rounded-xl px-4 py-3 mb-4 text-sm font-medium ${memberMsg.type === 'success' ? 'bg-primary/10 border border-primary/30 text-primary' : 'bg-danger/10 border border-danger/30 text-danger'}`}>
                {memberMsg.text}
              </div>
            )}
            <form onSubmit={handleAddMember} className="flex flex-col gap-4">
              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-1.5">Email Address</label>
                <input type="email" value={newMemberEmail} onChange={e => setNewMemberEmail(e.target.value)} className="input-field" placeholder="friend@example.com" required />
              </div>
              <div className="flex gap-3 mt-2">
                <button type="button" onClick={() => { setShowMemberModal(false); setMemberMsg(null); setNewMemberEmail(''); }} className="flex-1 btn-secondary">Cancel</button>
                <button type="submit" className="flex-1 btn-primary">Add / Invite</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Expense Modal */}
      <ExpenseModal
        isOpen={showExpenseModal}
        onClose={() => setShowExpenseModal(false)}
        groupId={id}
        members={group?.members}
        onSuccess={fetchData}
      />

      {/* Edit Expense Modal */}
      <ExpenseModal
        isOpen={!!editingExpense}
        onClose={() => setEditingExpense(null)}
        groupId={id}
        members={group?.members}
        onSuccess={fetchData}
        editExpense={editingExpense}
      />

      {/* Recurring Expense Modal */}
      <RecurringExpenseModal
        isOpen={showRecurringModal}
        onClose={() => setShowRecurringModal(false)}
        groupId={id}
        onSuccess={fetchData}
      />

      {/* Settle Up Modal */}
      <SettleUpModal
        isOpen={showSettleModal}
        onClose={() => setShowSettleModal(false)}
        group={group}
        balances={balances}
        expenses={expenses}
        settlements={settlements}
        onSuccess={fetchData}
      />
    </div>
  );
}
