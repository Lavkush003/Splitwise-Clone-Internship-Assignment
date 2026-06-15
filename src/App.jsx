import React, { useContext } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import GroupView from './pages/GroupView';
import CreateGroup from './pages/CreateGroup';
import Account from './pages/Account';
import Landing from './pages/Landing';
import JoinGroup from './pages/JoinGroup';
import { AuthContext } from './context/AuthContext';

function App() {
  const { user, loading } = useContext(AuthContext);
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const inviteToken = searchParams.get('token');

  if (loading) return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
      <div className="animate-spin w-10 h-10 border-4 border-primary border-t-transparent rounded-full"></div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col font-sans">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={user ? <Navigate to="/dashboard" /> : <Landing />} />

          <Route path="/dashboard" element={
            user ? <Dashboard /> : <Navigate to="/login" />
          } />

          <Route path="/login" element={
            !user
              ? <div className="min-h-[calc(100vh-72px)] flex items-center justify-center px-4 py-8 bg-slate-950"><Login /></div>
              : <Navigate to={inviteToken ? `/join/${inviteToken}` : '/dashboard'} />
          } />

          <Route path="/register" element={
            !user
              ? <div className="min-h-[calc(100vh-72px)] flex items-center justify-center px-4 py-8 bg-slate-950"><Register /></div>
              : <Navigate to={inviteToken ? `/join/${inviteToken}` : '/dashboard'} />
          } />

          <Route path="/group/:id" element={
            user ? <GroupView /> : <Navigate to="/login" />
          } />

          <Route path="/groups/new" element={
            user ? <CreateGroup /> : <Navigate to="/login" />
          } />

          <Route path="/account" element={
            user ? <Account /> : <Navigate to="/login" />
          } />

          <Route path="/join/:token" element={<JoinGroup />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
