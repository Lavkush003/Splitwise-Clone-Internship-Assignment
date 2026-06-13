import React, { useEffect, useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Flag, List, AlignJustify, User as UserIcon } from 'lucide-react';

export default function Dashboard() {
  const { user } = useContext(AuthContext);
  const [groups, setGroups] = useState([]);
  const [friends, setFriends] = useState([]);
  const [balances, setBalances] = useState({ totalOwed: 0, totalOwedToUser: 0, totalBalance: 0 });
  const [loading, setLoading] = useState(true);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteMsg, setInviteMsg] = useState('');

  const fetchData = async () => {
    try {
      // Execute all independently to prevent one failure breaking the whole dashboard
      const p1 = axios.get('http://localhost:5000/api/groups').catch(e => ({ data: [] }));
      const p2 = axios.get('http://localhost:5000/api/users/dashboard').catch(e => ({ data: { totalOwed: 0, totalOwedToUser: 0, totalBalance: 0 } }));
      const p3 = axios.get('http://localhost:5000/api/friends').catch(e => ({ data: [] }));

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
      const res = await axios.post('http://localhost:5000/api/friends/invite', { email: inviteEmail });
      setInviteMsg(res.data.message);
      setInviteEmail('');
      setTimeout(() => setInviteMsg(''), 3000);
      fetchData();
    } catch (err) {
      setInviteMsg(err.response?.data?.message || 'Error sending invite');
      setTimeout(() => setInviteMsg(''), 3000);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row gap-6">
        
        {/* LEFT SIDEBAR */}
        <div className="w-full md:w-56 flex-shrink-0">
          <div className="space-y-1 mb-6">
            <Link to="/" className="flex items-center gap-2 px-3 py-1.5 text-sw-teal font-bold bg-gray-100 rounded border-l-4 border-sw-teal transition-colors">
              <img src="/splitclone-icon.png" alt="" className="w-4 h-4 opacity-0" /> {/* stub */}
              Dashboard
            </Link>
            <Link to="#" className="flex items-center gap-2 px-3 py-1.5 text-gray-500 hover:text-sw-text transition-colors">
              <Flag size={16} /> Recent activity
            </Link>
            <Link to="#" className="flex items-center gap-2 px-3 py-1.5 text-gray-500 hover:text-sw-text transition-colors">
              <AlignJustify size={16} /> All expenses
            </Link>
          </div>

          <div className="mb-6">
            <div className="flex justify-between items-center px-3 mb-1 bg-gray-100 py-1 rounded">
              <span className="text-xs font-bold text-gray-500 tracking-wider">GROUPS</span>
              <Link to="/groups/new" className="text-gray-400 hover:text-gray-600 text-xs flex items-center gap-1">+ add</Link>
            </div>
            {groups.length === 0 ? (
              <p className="text-xs text-gray-400 px-3 py-1">You do not have any groups yet.</p>
            ) : (
              <ul className="space-y-1">
                {groups.map(g => (
                  <li key={g.id}>
                    <Link to={`/group/${g.id}`} className="block px-3 py-1 text-gray-600 hover:text-gray-900 text-sm truncate">
                      <List size={14} className="inline mr-2 text-gray-400" />
                      {g.name}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="mb-6">
            <div className="flex justify-between items-center px-3 mb-1 bg-gray-100 py-1 rounded">
              <span className="text-xs font-bold text-gray-500 tracking-wider">FRIENDS</span>
              <button className="text-gray-400 hover:text-gray-600 text-xs flex items-center gap-1">+ add</button>
            </div>
            {friends.length === 0 ? (
              <p className="text-xs text-gray-400 px-3 py-1">You have not added any friends yet.</p>
            ) : (
              <ul className="space-y-1">
                {friends.map(f => (
                  <li key={f.id}>
                    <span className="block px-3 py-1 text-gray-600 text-sm truncate flex items-center gap-2">
                      <UserIcon size={14} className="text-gray-400" />
                      {f.name}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="bg-white border border-gray-200 rounded p-4 mb-6">
            <h3 className="font-bold text-sm text-gray-600 mb-2">Invite friends</h3>
            <form onSubmit={handleInvite} className="space-y-2">
              <input 
                type="email" 
                placeholder="Enter an email address" 
                className="w-full text-sm border border-gray-300 rounded px-2 py-1.5 focus:outline-none focus:border-sw-teal"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                required
              />
              <button type="submit" className="text-sm bg-gray-100 border border-gray-300 text-gray-700 px-3 py-1.5 rounded hover:bg-gray-200 transition-colors">
                Send invite
              </button>
              {inviteMsg && <p className="text-xs text-sw-teal mt-1">{inviteMsg}</p>}
            </form>
          </div>
        </div>

        {/* CENTER COLUMN */}
        <div className="flex-1 bg-white border border-gray-200 rounded shadow-sm overflow-hidden flex flex-col min-h-[500px]">
          <div className="bg-gray-100 px-5 py-4 border-b border-gray-200 flex justify-between items-center">
            <h1 className="text-2xl font-bold text-sw-text">Dashboard</h1>
            <div className="flex gap-2">
              <button className="bg-sw-orange hover:bg-sw-orange-dark text-white font-bold py-1.5 px-4 rounded text-sm transition-colors shadow">
                Add an expense
              </button>
              <button className="bg-sw-teal hover:bg-sw-teal-dark text-white font-bold py-1.5 px-4 rounded text-sm transition-colors shadow">
                Settle up
              </button>
            </div>
          </div>
          <div className="bg-gray-200 border-b border-gray-300 flex text-center divide-x divide-gray-300">
            <div className="flex-1 py-2">
              <p className="text-xs text-gray-500 font-medium uppercase">total balance</p>
              <p className={`text-lg font-bold ${balances.totalBalance > 0 ? 'text-sw-teal' : balances.totalBalance < 0 ? 'text-sw-orange' : 'text-gray-500'}`}>
                {balances.totalBalance > 0 ? '+' : ''}{balances.totalBalance < 0 ? '-' : ''}${Math.abs(balances.totalBalance).toFixed(2)}
              </p>
            </div>
            <div className="flex-1 py-2">
              <p className="text-xs text-gray-500 font-medium uppercase">you owe</p>
              <p className="text-lg font-bold text-sw-orange">${balances.totalOwed.toFixed(2)}</p>
            </div>
            <div className="flex-1 py-2">
              <p className="text-xs text-gray-500 font-medium uppercase">you are owed</p>
              <p className="text-lg font-bold text-sw-teal">${balances.totalOwedToUser.toFixed(2)}</p>
            </div>
          </div>
          
          <div className="flex-1 flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-gray-200">
            <div className="flex-1 p-4">
              <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-3">You owe</h3>
              {balances.totalOwed === 0 ? (
                <p className="text-gray-400 text-sm">You do not owe anything</p>
              ) : (
                <p className="text-gray-400 text-sm">Debts will be listed here</p>
              )}
            </div>
            <div className="flex-1 p-4">
              <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-3">You are owed</h3>
              {balances.totalOwedToUser === 0 ? (
                <p className="text-gray-400 text-sm">You are not owed anything</p>
              ) : (
                <p className="text-gray-400 text-sm">Credits will be listed here</p>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT SIDEBAR */}
        <div className="w-full md:w-48 hidden lg:block">
          {/* Ad space or extra info */}
        </div>
      </div>
    </div>
  );
}
