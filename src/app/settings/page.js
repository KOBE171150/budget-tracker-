"use client";
import { useStore } from '../../store/useStore';
import { config } from '../../lib/supabase';

export default function Settings() {
  const state = useStore();
  const { users, activeUser, updateState } = state;

  return (
    <div className="card">
      <h2 style={{marginBottom: 20}}>Settings</h2>
      
      <div style={{marginBottom: 20}}>
        <label style={{display: 'block', fontSize: 13, color: 'var(--muted)', marginBottom: 6}}>Active Profile</label>
        <div style={{display: 'flex', gap: 10}}>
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
      
      <div style={{marginBottom: 20, paddingTop: 16, borderTop: '1px solid var(--border)'}}>
        <label style={{display: 'block', fontSize: 13, color: 'var(--muted)', marginBottom: 6}}>Household ID Config (Cloud)</label>
        <input disabled value={config.householdId} className="input-light" style={{opacity: 0.7, marginBottom: 8}} />
        <div style={{fontSize: 12, color: 'var(--muted)'}}>You are synced automatically to this household state via Supabase.</div>
      </div>

      <div style={{paddingTop: 16, borderTop: '1px solid var(--border)'}}>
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
