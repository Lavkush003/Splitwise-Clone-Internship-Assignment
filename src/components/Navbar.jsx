import React, { useContext, useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { ChevronDown, Wallet } from 'lucide-react';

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
    <nav className="bg-sw-teal text-white sticky top-0 z-50 shadow-sm">
      <div className="max-w-5xl mx-auto px-4 py-2 flex justify-between items-center">
        <Link to="/" className="flex items-center gap-2 text-2xl font-bold tracking-tight hover:text-white transition-colors">
          <Wallet size={24} />
          SplitClone
        </Link>
        {user ? (
          <div className="relative" ref={dropdownRef}>
            <button 
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center gap-2 font-medium hover:text-white focus:outline-none"
            >
              <img 
                src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=random`} 
                alt="Avatar" 
                className="w-7 h-7 rounded-full"
              />
              {user.name}
              <ChevronDown size={16} />
            </button>

            {dropdownOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-xl py-1 text-sw-text z-50 border border-gray-200">
                <Link to="/account" className="block px-4 py-2 hover:bg-gray-100 transition-colors" onClick={() => setDropdownOpen(false)}>Your account</Link>
                <Link to="/groups/new" className="block px-4 py-2 hover:bg-gray-100 transition-colors" onClick={() => setDropdownOpen(false)}>Create a group</Link>
                <button 
                  onClick={() => { setDropdownOpen(false); logout(); }}
                  className="block w-full text-left px-4 py-2 hover:bg-gray-100 transition-colors"
                >
                  Log out
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="flex gap-4">
            <Link to="/login" className="text-white hover:text-sw-gray font-medium py-2 px-4 transition-colors">Log in</Link>
            <Link to="/register" className="bg-white text-sw-teal px-5 py-2 rounded font-bold transition-all shadow hover:bg-sw-gray">Sign up</Link>
          </div>
        )}
      </div>
    </nav>
  );
}
