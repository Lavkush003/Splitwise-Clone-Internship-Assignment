import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { X, ArrowLeft, Users, Camera } from 'lucide-react';

export default function CreateGroup() {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [members, setMembers] = useState([{ name: '', email: '' }, { name: '', email: '' }, { name: '', email: '' }]);
  const navigate = useNavigate();
  const config = { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } };

  const handleMemberChange = (index, field, value) => {
    const newMembers = [...members];
    newMembers[index][field] = value;
    setMembers(newMembers);
  };

  const addMemberRow = () => {
    setMembers([...members, { name: '', email: '' }]);
  };

  const removeMemberRow = (index) => {
    const newMembers = [...members];
    newMembers.splice(index, 1);
    setMembers(newMembers);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5000/api/groups', { name, description }, config);
      const groupId = res.data.id;

      // Add members/invites
      for (const member of members) {
        if (member.email.trim() !== '') {
          try {
            await axios.post(`http://localhost:5000/api/groups/${groupId}/members`, { email: member.email.trim() }, config);
          } catch (err) {
            if (err.response?.status === 404) {
              // Send invite if user not found
              await axios.post(`http://localhost:5000/api/groups/${groupId}/invites`, { email: member.email.trim() }, config);
            }
          }
        }
      }
      
      navigate(`/group/${groupId}`);
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Error creating group');
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-12 animate-fade-in">
      <Link to="/" className="inline-flex items-center gap-2 text-zinc-400 hover:text-white font-medium mb-8 transition-colors">
        <ArrowLeft size={18} /> Back to Dashboard
      </Link>
      
      <div className="glass rounded-3xl p-8 md:p-10 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl -mr-32 -mt-32"></div>
        <div className="relative z-10 flex flex-col md:flex-row gap-10">
          <div className="w-32 h-32 md:w-48 md:h-48 rounded-2xl bg-zinc-900 border border-zinc-800 flex flex-col items-center justify-center flex-shrink-0 group cursor-pointer hover:border-primary/50 transition-colors">
            <Camera size={32} className="text-zinc-600 group-hover:text-primary transition-colors mb-2" />
            <span className="text-xs text-zinc-500 group-hover:text-primary/70 transition-colors font-medium">Add Cover</span>
          </div>
          
          <div className="flex-1">
            <form onSubmit={handleSave} className="space-y-8">
              <div>
                <p className="text-xs font-bold text-primary uppercase tracking-wider mb-2 flex items-center gap-2">
                  <Users size={14} /> Start a new group
                </p>
                <h2 className="text-2xl text-white mb-4 font-semibold">My group shall be called...</h2>
                <input 
                  type="text" 
                  placeholder="e.g. Summer Trip 2026" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full text-2xl bg-transparent border-b-2 border-zinc-800 px-0 py-2 text-white focus:outline-none focus:border-primary placeholder-zinc-700 transition-colors"
                  required
                />
              </div>

              <div>
                <p className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-4 border-b border-zinc-800 pb-2">Group Members</p>
                <div className="space-y-3 mt-4">
                  {members.map((member, idx) => (
                    <div key={idx} className="flex gap-3 items-center group">
                      <img src={`https://ui-avatars.com/api/?name=${encodeURIComponent(member.name || 'User')}&background=27272a&color=fff`} alt="" className="w-8 h-8 rounded-full shadow-sm" />
                      <input 
                        type="text" 
                        placeholder="Name" 
                        value={member.name}
                        onChange={(e) => handleMemberChange(idx, 'name', e.target.value)}
                        className="flex-1 input-field py-2 px-3 text-sm"
                      />
                      <input 
                        type="email" 
                        placeholder="Email address (optional)" 
                        value={member.email}
                        onChange={(e) => handleMemberChange(idx, 'email', e.target.value)}
                        className="flex-1 input-field py-2 px-3 text-sm"
                      />
                      {idx >= 3 ? (
                        <button type="button" onClick={() => removeMemberRow(idx)} className="text-zinc-600 hover:text-danger p-2 transition-colors">
                          <X size={18} />
                        </button>
                      ) : <div className="w-[34px]"></div>}
                    </div>
                  ))}
                </div>
                <button 
                  type="button" 
                  onClick={addMemberRow}
                  className="text-sm font-medium text-primary hover:text-primary-dark mt-4 flex items-center gap-1 transition-colors"
                >
                  + Add a person
                </button>
              </div>

              <div className="pt-6 border-t border-zinc-800 flex justify-end">
                <button 
                  type="submit" 
                  className="btn-primary px-8"
                >
                  Save Group
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
