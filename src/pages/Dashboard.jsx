import React, { useEffect, useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Flag, List, AlignJustify, User as UserIcon, Plus, Send, Activity, DollarSign, Wallet, X, ChevronRight } from 'lucide-react';

export default function Dashboard() {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [groups, setGroups] = useState([]);
  const [friends, setFriends] = useState([]);
  const [balances, setBalances] = useState({ totalOwed: 0, totalOwedToUser: 0, totalBalance: 0 });
  const [loading, setLoading] = useState(true);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteMsg, setInviteMsg] = useState('');
  const [showGroupSelector, setShowGroupSelector] = useState(false);
  const [selectorTitle, setSelectorTitle] = useState('');

  const fetchData = async () => {
    try {
      const p1 = axios.get('http://localhost:5000/api/groups', { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }).catch(e => ({ data: [] }));
      const p2 = axios.get('http://localhost:5000/api/users/dashboard', { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }).catch(e => ({ data: { totalOwed: 0, totalOwedToUser: 0, totalBalance: 0 } }));
      const p3 = axios.get('http://localhost:5000/api/friends', { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }).catch(e => ({ data: [] }));

      const [groupsRes, balancesRes, friendsRes] = await Promise.all([p1, p2, p3]);

      setGroups(groupsRes.data);
      setBalances(balancesRes.data);
      setFriends(friendsRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleInvite = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5000/api/friends/invite', { email: inviteEmail }, { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } });
      setInviteMsg(res.data.message);
      setInviteEmail('');
      setTimeout(() => setInviteMsg(''), 3000);
      fetchData();
    } catch (err) {
      setInviteMsg(err.response?.data?.message || 'Error sending invite');
      setTimeout(() => setInviteMsg(''), 3000);
    }
  };

  if (loading) return (
    <div className="min-h-[calc(100vh-72px)] flex items-center justify-center">
      <div className="animate-spin w-10 h-10 border-4 border-primary border-t-transparent rounded-full"></div>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 animate-fade-in">
      <div className="flex flex-col lg:flex-row gap-8">
        
        {/* LEFT SIDEBAR */}
        <div className="w-full lg:w-64 flex-shrink-0 space-y-6">
          <div className="glass rounded-2xl p-4 space-y-2">
            <Link to="/" className="flex items-center gap-3 px-4 py-2.5 bg-primary/10 text-primary font-medium rounded-xl transition-all">
              <Activity size={18} />
              Dashboard
            </Link>
            <Link to="#" className="flex items-center gap-3 px-4 py-2.5 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/50 rounded-xl transition-all">
              <Flag size={18} /> Recent activity
            </Link>
            <Link to="#" className="flex items-center gap-3 px-4 py-2.5 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/50 rounded-xl transition-all">
              <AlignJustify size={18} /> All expenses
            </Link>
          </div>

          <div className="glass rounded-2xl p-4">
            <div className="flex justify-between items-center mb-4 px-2">
              <span className="text-xs font-bold text-zinc-500 tracking-wider">GROUPS</span>
              <Link to="/groups/new" className="text-primary hover:text-primary-dark text-sm flex items-center gap-1 transition-colors"><Plus size={14}/> add</Link>
            </div>
            {groups.length === 0 ? (
              <p className="text-sm text-zinc-500 px-2">No groups yet.</p>
            ) : (
              <ul className="space-y-1">
                {groups.map(g => (
                  <li key={g.id}>
                    <Link to={`/group/${g.id}`} className="flex items-center gap-3 px-3 py-2 text-zinc-300 hover:text-white hover:bg-zinc-800/50 rounded-xl transition-all">
                      <div className="w-6 h-6 rounded-md bg-zinc-800 flex items-center justify-center text-primary"><List size={12} /></div>
                      <span className="truncate text-sm">{g.name}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="glass rounded-2xl p-4">
            <div className="flex justify-between items-center mb-4 px-2">
              <span className="text-xs font-bold text-zinc-500 tracking-wider">FRIENDS</span>
              <button className="text-primary hover:text-primary-dark text-sm flex items-center gap-1 transition-colors"><Plus size={14}/> add</button>
            </div>
            {friends.length === 0 ? (
              <p className="text-sm text-zinc-500 px-2">No friends yet.</p>
            ) : (
              <ul className="space-y-1">
                {friends.map(f => (
                  <li key={f.id} className="flex items-center gap-3 px-3 py-2 text-zinc-300 hover:text-white hover:bg-zinc-800/50 rounded-xl transition-all cursor-pointer">
                    <div className="w-6 h-6 rounded-full bg-zinc-800 flex items-center justify-center text-zinc-400"><UserIcon size={12} /></div>
                    <span className="truncate text-sm">{f.name}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="glass rounded-2xl p-5 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl -mr-16 -mt-16"></div>
            <h3 className="font-semibold text-zinc-100 mb-3 relative z-10 flex items-center gap-2"><Send size={16} className="text-primary"/> Invite friends</h3>
            <form onSubmit={handleInvite} className="space-y-3 relative z-10">
              <input 
                type="email" 
                placeholder="Friend's email" 
                className="input-field text-sm py-2 px-3"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                required
              />
              <button type="submit" className="w-full btn-primary py-2 text-sm">
                Send invite
              </button>
              {inviteMsg && <p className="text-xs text-primary mt-2 text-center">{inviteMsg}</p>}
            </form>
          </div>
        </div>

        {/* CENTER COLUMN */}
        <div className="flex-1 flex flex-col gap-6">
          <div className="glass rounded-3xl p-8 relative overflow-hidden flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 rounded-full blur-3xl -mr-32 -mt-32"></div>
            <div className="relative z-10">
              <h1 className="text-3xl font-bold text-white mb-2 tracking-tight">Dashboard</h1>
              <p className="text-zinc-400">Welcome back, {user?.name}</p>
            </div>
            <div className="flex gap-3 relative z-10">
              <button 
                onClick={() => { setSelectorTitle('Settle Up'); setShowGroupSelector(true); }}
                className="btn-secondary flex items-center gap-2 shadow-lg shadow-black/50"
              >
                <Wallet size={18} /> Settle up
              </button>
              <button 
                onClick={() => { setSelectorTitle('Add Expense'); setShowGroupSelector(true); }}
                className="btn-primary flex items-center gap-2"
              >
                <Plus size={18} /> Add expense
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass rounded-3xl p-6 relative overflow-hidden group hover:border-zinc-700 transition-colors">
              <p className="text-xs text-zinc-400 font-semibold uppercase tracking-wider mb-2">Total Balance</p>
              <p className={`text-3xl font-bold tracking-tight ${balances.totalBalance > 0 ? 'text-primary' : balances.totalBalance < 0 ? 'text-danger' : 'text-zinc-300'}`}>
                {balances.totalBalance > 0 ? '+' : ''}{balances.totalBalance < 0 ? '-' : ''}${Math.abs(balances.totalBalance).toFixed(2)}
              </p>
            </div>
            <div className="glass rounded-3xl p-6 relative overflow-hidden group hover:border-zinc-700 transition-colors">
              <div className="absolute top-0 right-0 w-24 h-24 bg-danger/10 rounded-full blur-2xl -mr-10 -mt-10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <p className="text-xs text-zinc-400 font-semibold uppercase tracking-wider mb-2">You Owe</p>
              <p className="text-3xl font-bold text-danger tracking-tight">${balances.totalOwed.toFixed(2)}</p>
            </div>
            <div className="glass rounded-3xl p-6 relative overflow-hidden group hover:border-zinc-700 transition-colors">
              <div className="absolute top-0 right-0 w-24 h-24 bg-primary/10 rounded-full blur-2xl -mr-10 -mt-10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <p className="text-xs text-zinc-400 font-semibold uppercase tracking-wider mb-2">You are Owed</p>
              <p className="text-3xl font-bold text-primary tracking-tight">${balances.totalOwedToUser.toFixed(2)}</p>
            </div>
          </div>
          
          <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-6 min-h-[300px]">
            <div className="glass rounded-3xl p-6">
              <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-danger"></span> You owe
              </h3>
              {balances.totalOwed === 0 ? (
                <div className="h-40 flex flex-col items-center justify-center text-zinc-500">
                  <p className="text-sm">You do not owe anything</p>
                </div>
              ) : (
                <p className="text-zinc-400 text-sm">Debts will be listed here</p>
              )}
            </div>
            <div className="glass rounded-3xl p-6">
              <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-primary"></span> You are owed
              </h3>
              {balances.totalOwedToUser === 0 ? (
                <div className="h-40 flex flex-col items-center justify-center text-zinc-500">
                  <p className="text-sm">You are not owed anything</p>
                </div>
              ) : (
                <p className="text-zinc-400 text-sm">Credits will be listed here</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Global Group Selector Modal */}
      {showGroupSelector && (
        <div className="fixed inset-0 bg-zinc-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass border-zinc-800 rounded-2xl p-6 w-full max-w-sm shadow-2xl animate-scale-in flex flex-col max-h-[80vh]">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-white">Select Group</h2>
              <button onClick={() => setShowGroupSelector(false)} className="text-zinc-500 hover:text-white">
                <X size={20} />
              </button>
            </div>
            <p className="text-zinc-400 text-sm mb-4">Choose a group to {selectorTitle.toLowerCase()}.</p>
            
            <div className="overflow-y-auto space-y-2">
              {groups.length === 0 ? (
                <div className="text-center py-6">
                  <p className="text-zinc-500 text-sm mb-3">You aren't in any groups yet.</p>
                  <Link to="/groups/new" className="btn-primary py-2 text-sm inline-block w-full">Create a Group</Link>
                </div>
              ) : (
                groups.map(g => (
                  <button
                    key={g.id}
                    onClick={() => { setShowGroupSelector(false); navigate(`/group/${g.id}`); }}
                    className="w-full flex items-center justify-between p-3 rounded-xl bg-zinc-900/50 border border-zinc-800 hover:border-primary/50 hover:bg-primary/5 transition-all text-left group"
                  >
                    <span className="font-semibold text-zinc-200 group-hover:text-white">{g.name}</span>
                    <ChevronRight size={18} className="text-zinc-600 group-hover:text-primary" />
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
