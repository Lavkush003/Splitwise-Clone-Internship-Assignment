import React, { useContext, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { ArrowLeft, Settings, Camera, Bell } from 'lucide-react';

export default function Account() {
  const { user } = useContext(AuthContext);
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [password, setPassword] = useState('');

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const payload = { name, email };
      if (password) payload.password = password;
      const res = await axios.put('http://localhost:5000/api/users/profile', payload);
      alert(res.data.message);
    } catch (error) {
      alert(error.response?.data?.message || 'Error updating profile');
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 animate-fade-in">
      <Link to="/" className="inline-flex items-center gap-2 text-zinc-400 hover:text-white font-medium mb-8 transition-colors">
        <ArrowLeft size={18} /> Back to Dashboard
      </Link>

      <div className="glass rounded-3xl p-8 md:p-12 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl -mr-32 -mt-32"></div>
        
        <h1 className="text-3xl font-bold text-white mb-8 flex items-center gap-3">
          <Settings size={28} className="text-primary"/>
          Account Settings
        </h1>

        <div className="flex flex-col md:flex-row gap-10 items-start relative z-10">
          <div className="w-40 flex-shrink-0 flex flex-col items-center">
            <div className="relative group cursor-pointer mb-4">
              <img 
                src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=10b981&color=fff&size=200`} 
                alt="Avatar" 
                className="w-40 h-40 rounded-full shadow-lg border-4 border-zinc-800 group-hover:border-primary/50 transition-colors"
              />
              <div className="absolute inset-0 bg-black/50 rounded-full opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center transition-opacity">
                <Camera size={24} className="text-white mb-1"/>
                <span className="text-xs text-white font-medium">Change</span>
              </div>
            </div>
            <input type="file" className="hidden" id="avatar-upload" />
            <label htmlFor="avatar-upload" className="text-sm text-primary hover:text-primary-dark cursor-pointer font-medium transition-colors">
              Upload new picture
            </label>
          </div>

          <div className="flex-1 w-full">
            <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
              <div className="col-span-1">
                <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Your name</label>
                <input type="text" value={name} onChange={e => setName(e.target.value)} className="input-field" required/>
              </div>

              <div className="col-span-1">
                <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Default currency</label>
                <select className="input-field appearance-none">
                  <option>USD ($)</option>
                  <option>EUR (€)</option>
                  <option>GBP (£)</option>
                </select>
              </div>

              <div className="col-span-1">
                <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Email address</label>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="input-field" required/>
              </div>

              <div className="col-span-1">
                <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Time zone</label>
                <select className="input-field appearance-none">
                  <option>(GMT-08:00) Pacific Time</option>
                  <option>(GMT+05:30) Chennai</option>
                </select>
              </div>

              <div className="col-span-1">
                <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Change password</label>
                <input type="password" placeholder="Leave blank to keep current" value={password} onChange={e => setPassword(e.target.value)} className="input-field" />
              </div>
              
              <div className="col-span-1">
                <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Language</label>
                <select className="input-field appearance-none">
                  <option>English</option>
                </select>
              </div>

              <div className="col-span-1 md:col-span-2 flex justify-end mt-4">
                <button type="submit" className="btn-primary px-8">Save Changes</button>
              </div>
            </form>

            <div className="mt-12 pt-10 border-t border-zinc-800">
              <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                <Bell size={20} className="text-primary"/>
                Notifications
              </h2>
              <div className="bg-zinc-900/50 rounded-xl p-6 border border-zinc-800/50 flex items-center justify-between">
                <div>
                  <h4 className="font-medium text-zinc-200">Email notifications</h4>
                  <p className="text-sm text-zinc-500">Receive an email when expenses are added or settled.</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" defaultChecked />
                  <div className="w-11 h-6 bg-zinc-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
