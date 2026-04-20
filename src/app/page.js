"use client";
import { useState } from 'react';
import { useStore } from '../store/useStore';
import { formatMoney, calcStats } from '../lib/utils';
import Link from 'next/link';

export default function Home() {
  const state = useStore();
  const { list = [], emerg = [], users, activeUser, addEmergency } = state;
  const stats = calcStats(state);

  const pendingItems = list.filter(i => !i.done);
  const isTargetMonth = (isoStr) => { 
    if(!isoStr) return false; 
    const d = new Date(isoStr); 
    const n = new Date(); 
    return d.getFullYear() === n.getFullYear() && d.getMonth() === n.getMonth(); 
  };
  const boughtItems = list.filter(i => i.done && isTargetMonth(i.dateBought)).slice(-3).reverse();
  const currentEmerg = emerg.filter(i => isTargetMonth(i.date));

  const [emergName, setEmergName] = useState('');
  const [emergAmt, setEmergAmt] = useState('');

  const handleAddEmerg = (e) => {
    e.preventDefault();
    if(emergName && emergAmt) {
      addEmergency(emergName, Number(emergAmt));
      setEmergName('');
      setEmergAmt('');
    }
  };

  return (
    <>
      <div className="home-wallet interactive">
        <div className="home-muted" style={{fontSize:14, fontWeight:600}}>Wallet</div>
        <div style={{fontSize:30, fontWeight:700, margin: '2px 0 4px', letterSpacing: '-0.03em'}}>{formatMoney(stats.remaining)}</div>
        <div className="home-muted" style={{fontSize:13}}>Managed by {users[activeUser]?.name || activeUser}</div>
        <div style={{display:'flex', justifyContent:'space-between', marginTop:14, alignItems:'center'}}>
           <span className="home-muted" style={{fontSize:13}}>After pending {formatMoney(stats.afterPending)}</span>
           <span style={{fontSize:13, color: 'var(--ink)'}}>Saving {formatMoney(stats.savings)}</span>
        </div>
      </div>
      
      <div className="home-grid-2">
        <div className="home-mini interactive">
          <div className="home-mini-title">Spending</div>
          <div className="home-mini-amount">{formatMoney(stats.totalSpent)}</div>
        </div>
        <div className="home-mini interactive">
          <div className="home-mini-title">Cash Back / Save</div>
          <div className="home-mini-amount" style={{color: 'var(--ink)'}}>{formatMoney(stats.savings)}</div>
        </div>
      </div>

      <div className="service-grid">
        <div className="service-tile interactive">
          <div className="service-icon">🎓</div>
          <div style={{fontSize:16, fontWeight:600}}>Tips & Training</div>
        </div>
        <div className="service-tile interactive">
          <div className="service-icon">▦</div>
          <div style={{fontSize:16, fontWeight:600}}>All Services</div>
        </div>
      </div>
      
      <Link href="/shop" style={{textDecoration:'none', display:'block'}}>
        <div className="home-panel interactive">
          <h3 style={{fontSize: 15, marginBottom: 6, color: 'var(--ink)'}}>Pending Shopping {pendingItems.length > 0 && `(${pendingItems.length})`}</h3>
          {pendingItems.length === 0 ? (
            <div className="home-muted" style={{fontSize:13, padding:'8px 0'}}>No pending items</div>
          ) : (
            pendingItems.slice(0, 3).map(item => (
              <div key={item.id} className="home-list-item">
                <span style={{fontWeight:500}}>{item.name}</span>
                <span>{formatMoney(item.price)}</span>
              </div>
            ))
          )}
        </div>
      </Link>
      
      <div className="home-panel interactive">
        <h3 style={{fontSize: 15, marginBottom: 6, color: 'var(--ink)'}}>Recently Bought</h3>
        {boughtItems.length === 0 ? (
          <div className="home-muted" style={{fontSize:13, padding:'8px 0'}}>No recently bought items</div>
        ) : (
          boughtItems.map(item => (
            <div key={item.id} className="home-list-item">
              <span className="home-muted" style={{textDecoration:'line-through'}}>{item.name}</span>
              <span className="home-muted">{formatMoney(item.price)}</span>
            </div>
          ))
        )}
      </div>
      
      <div className="home-panel">
        <h3 style={{fontSize: 15, marginBottom: 6, color: 'var(--ink)'}}>Emergency / Unplanned</h3>
        {currentEmerg.map(item => (
          <div key={item.id} className="home-list-item">
            <span>{item.name} <small className="home-muted">({users[item.by]?.name || item.by})</small></span>
            <span style={{color: 'var(--ink)', fontWeight:600}}>{formatMoney(item.amt)}</span>
          </div>
        ))}
        <form onSubmit={handleAddEmerg} style={{display: 'flex', gap: 8, marginTop: 16}}>
          <input type="text" value={emergName} onChange={e=>setEmergName(e.target.value)} placeholder="E.g. Doctor" required className="input-light" style={{flex: 1}} />
          <input type="number" value={emergAmt} onChange={e=>setEmergAmt(e.target.value)} placeholder="¥ Amount" required className="input-light" style={{width: 100}} />
          <button type="submit" className="btn-dark interactive">Add</button>
        </form>
      </div>
    </>
  );
}
