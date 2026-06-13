import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { X } from 'lucide-react';

export default function CreateGroup() {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [members, setMembers] = useState([{ name: '', email: '' }, { name: '', email: '' }, { name: '', email: '' }]);
  const navigate = useNavigate();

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
      const res = await axios.post('http://localhost:5000/api/groups', { name, description });
      const groupId = res.data.id;

      // Add members/invites
      for (const member of members) {
        if (member.email.trim() !== '') {
          try {
            await axios.post(`http://localhost:5000/api/groups/${groupId}/members`, { email: member.email.trim() });
          } catch (err) {
            if (err.response?.status === 404 && err.response?.data?.message === 'User not found with this email') {
              // Send invite
              await axios.post(`http://localhost:5000/api/groups/${groupId}/invites`, { email: member.email.trim() });
            }
          }
        }
      }
      
      navigate(`/group/${groupId}`);
    } catch (err) {
      console.error(err);
      alert('Error creating group');
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="flex gap-6 items-start">
        <div className="w-48 h-48 bg-gray-200 border border-gray-300 flex items-center justify-center flex-shrink-0">
          <span className="text-gray-400 font-bold text-6xl">S</span>
        </div>
        
        <div className="flex-1">
          <form onSubmit={handleSave} className="space-y-6">
            <div>
              <p className="text-xs font-bold text-gray-500 uppercase mb-1">Start a new group</p>
              <h2 className="text-xl text-sw-text mb-2">My group shall be called...</h2>
              <input 
                type="text" 
                placeholder="123 Sesame Street" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full text-2xl border border-gray-300 rounded px-3 py-2 text-sw-text focus:outline-none focus:border-sw-teal"
                required
              />
            </div>

            <div>
              <p className="text-xs font-bold text-gray-500 uppercase mb-2 mt-6 border-b border-gray-200 pb-1">Group Members</p>
              <div className="space-y-2 mt-4">
                {members.map((member, idx) => (
                  <div key={idx} className="flex gap-2 items-center">
                    <img src="/avatar-placeholder.png" alt="" className="w-6 h-6 rounded-full bg-gray-200 opacity-0" />
                    <input 
                      type="text" 
                      placeholder="Name" 
                      value={member.name}
                      onChange={(e) => handleMemberChange(idx, 'name', e.target.value)}
                      className="flex-1 border border-gray-300 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-sw-teal"
                    />
                    <input 
                      type="email" 
                      placeholder="Email address (optional)" 
                      value={member.email}
                      onChange={(e) => handleMemberChange(idx, 'email', e.target.value)}
                      className="flex-1 border border-gray-300 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-sw-teal"
                    />
                    {idx >= 3 && (
                      <button type="button" onClick={() => removeMemberRow(idx)} className="text-red-500 hover:text-red-700">
                        <X size={16} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <button 
                type="button" 
                onClick={addMemberRow}
                className="text-sm text-blue-500 hover:text-blue-700 mt-3"
              >
                + Add a person
              </button>
            </div>

            <div className="pt-4 border-t border-gray-200">
              <button 
                type="submit" 
                className="bg-sw-orange hover:bg-sw-orange-dark text-white font-bold py-2 px-6 rounded shadow transition-colors"
              >
                Save
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
