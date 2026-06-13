import React, { useContext } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import GroupView from './pages/GroupView';
import CreateGroup from './pages/CreateGroup';
import Account from './pages/Account';
import Landing from './pages/Landing';
import { AuthContext } from './context/AuthContext';

function App() {
  const { user, loading } = useContext(AuthContext);

  if (loading) return <div className="min-h-screen bg-gray-50 flex items-center justify-center text-gray-800">Loading...</div>;

  return (
    <div className="min-h-screen bg-white text-gray-800 font-sans selection:bg-sw-teal/30">
      <Navbar />
      <Routes>
        <Route path="/" element={user ? <Navigate to="/dashboard" /> : <Landing />} />

        <Route path="/dashboard" element={
          user ? <Dashboard /> : <Navigate to="/login" />
        } />

        <Route path="/login" element={
          !user ? <div className="min-h-[calc(100vh-72px)] flex items-center px-4 py-8 bg-slate-950"><Login /></div> : <Navigate to="/dashboard" />
        } />

        <Route path="/register" element={
          !user ? <div className="min-h-[calc(100vh-72px)] flex items-center px-4 py-8 bg-slate-950"><Register /></div> : <Navigate to="/dashboard" />
        } />

        <Route path="/group/:id" element={
          user ? <div className="max-w-5xl mx-auto px-4 py-8"><GroupView /></div> : <Navigate to="/login" />
        } />

        <Route path="/groups/new" element={
          user ? <CreateGroup /> : <Navigate to="/login" />
        } />

        <Route path="/account" element={
          user ? <Account /> : <Navigate to="/login" />
        } />
      </Routes>
    </div>
  );
}

export default App;
