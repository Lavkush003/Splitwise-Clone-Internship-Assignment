import React, { useContext, useState } from 'react';
import { AuthContext } from '../context/AuthContext';

export default function Account() {
  const { user } = useContext(AuthContext);
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [password, setPassword] = useState('********');

  const handleSave = (e) => {
    e.preventDefault();
    alert("Account updating is not yet fully implemented on the backend!");
  };

  if (!user) return null;

  return (
    <div className="bg-sw-gray min-h-screen pb-12">
      <div className="bg-sw-teal h-12 w-full"></div>
      <div className="max-w-4xl mx-auto px-4 -mt-6">
        <div className="bg-white border border-gray-200 rounded shadow-sm p-8 flex flex-col gap-8">
          
          <h1 className="text-3xl text-sw-text">Your account</h1>

          <div className="flex flex-col md:flex-row gap-8 items-start">
            <div className="w-48 flex-shrink-0">
              <img 
                src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=random&size=200`} 
                alt="Avatar" 
                className="w-full h-auto bg-gray-200"
              />
              <p className="text-xs text-gray-500 mt-2 text-center">Change your avatar</p>
              <input type="file" className="text-xs text-gray-500 w-full mt-1" />
            </div>

            <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
              <form onSubmit={handleSave} className="contents">
                <div className="col-span-1">
                  <label className="block text-xs font-bold text-gray-500 mb-1">Your name</label>
                  <input type="text" value={name} onChange={e => setName(e.target.value)} className="w-full border border-gray-300 rounded px-2 py-1.5 text-sm focus:border-sw-teal focus:outline-none" />
                </div>

                <div className="col-span-1">
                  <label className="block text-xs font-bold text-gray-500 mb-1">Your default currency</label>
                  <select className="w-full border border-gray-300 rounded px-2 py-1.5 text-sm focus:border-sw-teal focus:outline-none bg-white">
                    <option>USD ($)</option>
                    <option>EUR (€)</option>
                    <option>GBP (£)</option>
                  </select>
                </div>

                <div className="col-span-1">
                  <label className="block text-xs font-bold text-gray-500 mb-1">Your email address</label>
                  <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full border border-gray-300 rounded px-2 py-1.5 text-sm focus:border-sw-teal focus:outline-none" />
                </div>

                <div className="col-span-1">
                  <label className="block text-xs font-bold text-gray-500 mb-1">Your time zone</label>
                  <select className="w-full border border-gray-300 rounded px-2 py-1.5 text-sm focus:border-sw-teal focus:outline-none bg-white">
                    <option>(GMT+05:30) Chennai</option>
                    <option>(GMT-08:00) Pacific Time</option>
                  </select>
                </div>

                <div className="col-span-1">
                  <label className="block text-xs font-bold text-gray-500 mb-1">Your password</label>
                  <input type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full border border-gray-300 rounded px-2 py-1.5 text-sm focus:border-sw-teal focus:outline-none" />
                </div>
                
                <div className="col-span-1">
                  <label className="block text-xs font-bold text-gray-500 mb-1">Language</label>
                  <select className="w-full border border-gray-300 rounded px-2 py-1.5 text-sm focus:border-sw-teal focus:outline-none bg-white">
                    <option>English</option>
                  </select>
                </div>

                <div className="col-span-2 flex justify-end mt-4">
                  <button type="submit" className="bg-sw-orange hover:bg-sw-orange-dark text-white font-bold py-1.5 px-6 rounded transition-colors shadow">Save</button>
                </div>
              </form>
            </div>
          </div>

          <hr className="border-gray-200" />
          
          {/* Notifications Stub */}
          <div>
            <h2 className="text-2xl text-sw-text mb-4">Notifications</h2>
            <div className="text-sm text-gray-500">Settings go here...</div>
            <div className="flex justify-end mt-4">
              <button className="bg-sw-orange hover:bg-sw-orange-dark text-white font-bold py-1.5 px-6 rounded transition-colors shadow">Save</button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
