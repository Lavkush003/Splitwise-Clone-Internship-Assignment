import React, { useEffect, useContext, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';

export default function JoinGroup() {
  const { token } = useParams();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useContext(AuthContext);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState(null);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      navigate(`/register?token=${token}`);
      return;
    }

    const acceptInvite = async () => {
      try {
        const res = await axios.post(`http://localhost:5000/api/groups/join/${token}`, {}, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        });
        setStatus('success');
        setTimeout(() => { navigate(`/group/${res.data.groupId}`); }, 2000);
      } catch (err) {
        setStatus('error');
        setError(err.response?.data?.message || 'Failed to join group');
      }
    };

    acceptInvite();
  }, [user, authLoading, token, navigate]);

  return (
    <div className="min-h-[calc(100vh-72px)] flex flex-col items-center justify-center p-4 animate-fade-in">
      <div className="glass rounded-3xl p-12 flex flex-col items-center text-center max-w-md w-full">
        {status === 'loading' && (
          <>
            <Loader2 className="animate-spin text-primary mb-6" size={56} />
            <h2 className="text-2xl font-bold text-white mb-2">Joining group...</h2>
            <p className="text-zinc-400">Please wait while we verify your invitation.</p>
          </>
        )}
        {status === 'error' && (
          <>
            <XCircle className="text-danger mb-6" size={64} />
            <h2 className="text-3xl font-bold text-white mb-2">Invite Failed</h2>
            <p className="text-zinc-400 text-lg mb-8">{error}</p>
            <button onClick={() => navigate('/')} className="btn-primary px-8">
              Return to Dashboard
            </button>
          </>
        )}
        {status === 'success' && (
          <>
            <CheckCircle className="text-primary mb-6" size={64} />
            <h2 className="text-3xl font-bold text-white mb-2">Successfully Joined!</h2>
            <p className="text-zinc-400 text-lg">You are now a member. Redirecting...</p>
          </>
        )}
      </div>
    </div>
  );
}
