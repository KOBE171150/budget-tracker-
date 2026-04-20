"use client";
import { useStore } from '../../store/useStore';
import { useState } from 'react';

export default function Settings() {
  const state = useStore();
  const { user, household, login, signup, logout, createHousehold, joinHousehold, users, activeUser, updateState } = state;
  const [authMode, setAuthMode] = useState('login'); // login or signup
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [householdName, setHouseholdName] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (authMode === 'login') {
        await login(email, password);
      } else {
        await signup(email, password, name);
        setAuthMode('login'); // After signup, switch to login
      }
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  const handleCreateHousehold = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await createHousehold(householdName);
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  const handleJoinHousehold = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await joinHousehold(inviteCode);
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  if (!user) {
    return (
      <div className="card">
        <h2 style={{marginBottom: 20}}>Authentication</h2>
        
        <div style={{display: 'flex', marginBottom: 20}}>
          <button 
            className={`chip interactive ${authMode === 'login' ? 'active' : ''}`}
            onClick={() => setAuthMode('login')}
          >
            Login
          </button>
          <button 
            className={`chip interactive ${authMode === 'signup' ? 'active' : ''}`}
            onClick={() => setAuthMode('signup')}
          >
            Sign Up
          </button>
        </div>

        <form onSubmit={handleAuth}>
          {authMode === 'signup' && (
            <div style={{marginBottom: 16}}>
              <label style={{display: 'block', fontSize: 13, color: 'var(--muted)', marginBottom: 6}}>Name</label>
              <input 
                type="text" 
                value={name} 
                onChange={(e) => setName(e.target.value)} 
                className="input-light" 
                required 
              />
            </div>
          )}
          <div style={{marginBottom: 16}}>
            <label style={{display: 'block', fontSize: 13, color: 'var(--muted)', marginBottom: 6}}>Email</label>
            <input 
              type="email" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              className="input-light" 
              required 
            />
          </div>
          <div style={{marginBottom: 20}}>
            <label style={{display: 'block', fontSize: 13, color: 'var(--muted)', marginBottom: 6}}>Password</label>
            <input 
              type="password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              className="input-light" 
              required 
            />
          </div>
          {error && <div style={{color: 'var(--danger)', fontSize: 14, marginBottom: 16}}>{error}</div>}
          <button type="submit" className="btn-dark interactive" disabled={loading}>
            {loading ? 'Loading...' : authMode === 'login' ? 'Login' : 'Sign Up'}
          </button>
        </form>
      </div>
    );
  }

  if (!household) {
    return (
      <div className="card">
        <h2 style={{marginBottom: 20}}>Join or Create Household</h2>
        <p style={{fontSize: 14, color: 'var(--muted)', marginBottom: 20}}>
          Welcome, {user.email}! You need to be part of a household to use the app.
        </p>

        <div style={{display: 'flex', marginBottom: 20}}>
          <button 
            className="chip interactive active"
            onClick={() => setAuthMode('create')}
          >
            Create Household
          </button>
          <button 
            className="chip interactive"
            onClick={() => setAuthMode('join')}
          >
            Join Household
          </button>
        </div>

        {authMode === 'create' ? (
          <form onSubmit={handleCreateHousehold}>
            <div style={{marginBottom: 20}}>
              <label style={{display: 'block', fontSize: 13, color: 'var(--muted)', marginBottom: 6}}>Household Name</label>
              <input 
                type="text" 
                value={householdName} 
                onChange={(e) => setHouseholdName(e.target.value)} 
                className="input-light" 
                required 
              />
            </div>
            {error && <div style={{color: 'var(--danger)', fontSize: 14, marginBottom: 16}}>{error}</div>}
            <button type="submit" className="btn-dark interactive" disabled={loading}>
              {loading ? 'Creating...' : 'Create Household'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleJoinHousehold}>
            <div style={{marginBottom: 20}}>
              <label style={{display: 'block', fontSize: 13, color: 'var(--muted)', marginBottom: 6}}>Invite Code</label>
              <input 
                type="text" 
                value={inviteCode} 
                onChange={(e) => setInviteCode(e.target.value)} 
                className="input-light" 
                required 
              />
            </div>
            {error && <div style={{color: 'var(--danger)', fontSize: 14, marginBottom: 16}}>{error}</div>}
            <button type="submit" className="btn-dark interactive" disabled={loading}>
              {loading ? 'Joining...' : 'Join Household'}
            </button>
          </form>
        )}

        <div style={{paddingTop: 16, borderTop: '1px solid var(--border)', marginTop: 20}}>
          <button 
            className="btn-dark interactive" 
            style={{width: '100%', background: 'var(--danger)'}}
            onClick={logout}
          >
            Logout
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <h2 style={{marginBottom: 20}}>Settings</h2>
      
      <div style={{marginBottom: 20}}>
        <div style={{fontSize: 14, color: 'var(--muted)'}}>Logged in as: {user.email}</div>
        <div style={{fontSize: 14, color: 'var(--muted)'}}>Household: {household.name}</div>
      </div>

      <div style={{marginBottom: 20}}>
        <label style={{display: 'block', fontSize: 13, color: 'var(--muted)', marginBottom: 6}}>Active User</label>
        <div style={{display: 'flex', gap: 10, flexWrap: 'wrap'}}>
          {Object.values(users).map(u => (
            <div 
              key={u.id}
              className={`chip interactive ${activeUser === u.id ? 'active' : ''}`}
              onClick={() => updateState({ activeUser: u.id })}
            >
              {u.name}
            </div>
          ))}
        </div>
      </div>
      
      <div style={{paddingTop: 16, borderTop: '1px solid var(--border)'}}>
        <button 
          className="btn-dark interactive" 
          style={{width: '100%', background: 'var(--danger)', marginBottom: 10}}
          onClick={logout}
        >
          Logout
        </button>
        <button 
          className="btn-dark interactive" 
          style={{width: '100%', background: 'var(--danger)'}}
          onClick={() => {
            if(confirm('Clear all local data?')) {
              localStorage.clear();
              window.location.reload();
            }
          }}
        >
          Reset Local Data
        </button>
      </div>
    </div>
  );
}
