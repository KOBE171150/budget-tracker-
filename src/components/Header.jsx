"use client";
import { useStore } from '../store/useStore';

export default function Header() {
  const activeUser = useStore(state => state.activeUser);
  const users = useStore(state => state.users);
  const cloudStatus = useStore(state => state.cloudStatus);
  
  const activeName = users[activeUser]?.name || activeUser || 'A';
  const initial = activeName.charAt(0).toUpperCase();

  return (
    <header className="bank-top">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
        <div>
          <div style={{ fontSize: '13px', color: 'var(--muted)', fontWeight: 500, marginBottom: 2 }}>Hello, {activeName}</div>
          <div style={{ fontSize: '20px', fontWeight: 700, color: 'var(--ink)' }}>Family Home</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div className="chip" style={{ padding: '6px 12px', fontSize: 12 }}>{cloudStatus}</div>
          <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--surface)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--ink)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
          </div>
        </div>
      </div>
    </header>
  );
}
