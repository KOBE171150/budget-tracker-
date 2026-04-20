"use client";
import { useStore } from '../store/useStore';

export default function Header() {
  const activeUser = useStore(state => state.activeUser);
  const users = useStore(state => state.users);
  const cloudStatus = useStore(state => state.cloudStatus);
  
  const activeName = users[activeUser]?.name || activeUser || 'A';
  const initial = activeName.charAt(0).toUpperCase();

  const toggleTheme = () => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    if (!isDark) {
      document.documentElement.setAttribute('data-theme', 'dark');
      document.getElementById('theme-toggle').innerText = '🌙';
    } else {
      document.documentElement.removeAttribute('data-theme');
      document.getElementById('theme-toggle').innerText = '🔆';
    }
  };

  return (
    <header className="bank-top">
      <div className="bank-topbar">
        <div className="bank-avatar">{initial}</div>
        <div style={{ flex: 1 }}></div> {/* Spacer to maintain layout */}
        <div className="bank-icon interactive" id="theme-toggle" title="Toggle Theme" onClick={toggleTheme}>🔆</div>
        <div className="bank-icon">⎘</div>
        <div className="bank-icon">◌</div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
        <div>
          <div style={{ fontSize: '18px', fontWeight: 700, color: 'var(--ink)' }}>Family Home</div>
          <div style={{ fontSize: '12px', color: 'var(--muted)' }}>{activeName}</div>
        </div>
        <div className="chip" style={{ padding: '8px 14px' }}>{cloudStatus}</div>
      </div>
    </header>
  );
}
