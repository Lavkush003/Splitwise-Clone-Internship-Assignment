import React, { useContext, useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { ChevronDown, Wallet, User as UserIcon, Settings, LogOut, PlusCircle } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [dropdownRef]);

  return (
    <nav className="bg-zinc-950/80 backdrop-blur-lg text-white sticky top-0 z-50 border-b border-zinc-800 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 py-3 flex justify-between items-center">
        <Link to="/" className="flex items-center gap-2 text-2xl font-bold tracking-tight text-primary hover:text-primary-dark transition-colors">
          <Wallet size={24} />
          FairSplit
        </Link>
        {user ? (
          <div className="relative" ref={dropdownRef}>
            <button 
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center gap-3 px-3 py-1.5 rounded-full hover:bg-zinc-800/50 transition-colors focus:outline-none"
            >
              <img 
                src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=10b981&color=fff`} 
                alt="Avatar" 
                className="w-8 h-8 rounded-full shadow-sm"
              />
              <span className="font-medium text-zinc-200">{user.name}</span>
              <ChevronDown size={16} className={`text-zinc-400 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {dropdownOpen && (
              <div className="absolute right-0 mt-3 w-56 bg-zinc-900 rounded-xl shadow-2xl py-2 text-zinc-300 z-50 border border-zinc-800 animate-scale-in origin-top-right">
                <Link to="/account" className="flex items-center gap-3 px-4 py-2 hover:bg-zinc-800 hover:text-white transition-colors" onClick={() => setDropdownOpen(false)}><Settings size={16}/> Your account</Link>
                <Link to="/groups/new" className="flex items-center gap-3 px-4 py-2 hover:bg-zinc-800 hover:text-white transition-colors" onClick={() => setDropdownOpen(false)}><PlusCircle size={16}/> Create a group</Link>
                <div className="h-px bg-zinc-800 my-2"></div>
                <button 
                  onClick={() => { setDropdownOpen(false); logout(); }}
                  className="flex items-center gap-3 w-full text-left px-4 py-2 text-danger hover:bg-zinc-800 transition-colors"
                >
                  <LogOut size={16}/> Log out
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="flex gap-4 items-center">
            <Link to="/login" className="text-zinc-300 hover:text-white font-medium py-2 px-4 transition-colors">Log in</Link>
            <Link to="/register" className="btn-primary">Sign up</Link>
          </div>
        )}
      </div>
    </nav>
  );
}
