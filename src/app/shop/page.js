"use client";
import { useState } from 'react';
import { useStore } from '../../store/useStore';
import { formatMoney, calcStats } from '../../lib/utils';

export default function Shop() {
  const state = useStore();
  const { list = [], users, toggleItem, deleteItem, addItem } = state;
  const stats = calcStats(state);

  const pendingItems = list.filter(i => !i.done);
  const isTargetMonth = (isoStr) => { 
    if(!isoStr) return false; 
    const d = new Date(isoStr); 
    const n = new Date(); 
    return d.getFullYear() === n.getFullYear() && d.getMonth() === n.getMonth(); 
  };
  const boughtItems = list.filter(i => i.done && isTargetMonth(i.dateBought));

  const [newName, setNewName] = useState('');
  const [newPrice, setNewPrice] = useState('');

  const handleAdd = (e) => {
    e.preventDefault();
    if (newName && newPrice) {
      addItem(newName, Number(newPrice));
      setNewName('');
      setNewPrice('');
    }
  };

  let currentRem = stats.remaining;

  return (
    <>
      <div className="card" style={{padding:16, textAlign:'center'}}>
        <div style={{fontSize: 14, color: 'var(--muted)'}}>Pending Total: <b style={{color: 'var(--ink)', fontSize:16}}>{formatMoney(stats.pendingTotal)}</b></div>
        <div style={{fontSize: 13, color: 'var(--muted)', marginTop:4}}>Remaining after all: <span style={{fontWeight:500, color: 'var(--ink)'}}>{formatMoney(stats.afterPending)}</span></div>
      </div>
      
      <div className="card">
        <h3 style={{fontSize: 16, marginBottom: 8, borderBottom: '1px solid var(--border)', paddingBottom:8}}>To Buy</h3>
        {pendingItems.length === 0 ? (
          <div style={{color: 'var(--muted)', padding:'16px 0', textAlign:'center', fontSize:14}}>List is empty</div>
        ) : (
          pendingItems.map(item => {
            currentRem -= item.price;
            const addedByName = users[item.by]?.name || item.by;
            return (
              <div key={item.id} className="interactive" style={{display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', borderBottom: '1px solid var(--border)'}}>
                 <div className="checkbox" onClick={() => toggleItem(item.id)}></div>
                 <div style={{flex: 1}} onClick={() => toggleItem(item.id)}>
                   <div style={{fontSize: 16, fontWeight:500, color: 'var(--ink)'}}>{item.name}</div>
                   <div style={{fontSize: 12, color: 'var(--muted)', marginTop:2}}>Added by {addedByName} • After: {formatMoney(currentRem)}</div>
                 </div>
                 <div style={{fontWeight: 600, fontSize: 15, color: 'var(--ink)'}}>{formatMoney(item.price)}</div>
                 <button onClick={() => deleteItem(item.id)} className="interactive" style={{background:'none', border:'none', color: 'var(--ink)', padding:8, fontSize:16, cursor:'pointer'}}>×</button>
              </div>
            );
          })
        )}
        <form onSubmit={handleAdd} style={{display: 'flex', gap: 8, marginTop: 16}}>
          <input type="text" value={newName} onChange={e=>setNewName(e.target.value)} placeholder="Item name" required className="input-light" style={{flex: 1}} />
          <input type="number" value={newPrice} onChange={e=>setNewPrice(e.target.value)} placeholder="¥ Price" required className="input-light" style={{width: 100}} />
          <button type="submit" className="btn-dark interactive">Add</button>
        </form>
      </div>
      
      {boughtItems.length > 0 && (
        <div className="card">
          <h3 style={{fontSize: 16, marginBottom: 8, borderBottom: '1px solid var(--border)', paddingBottom:8}}>Bought</h3>
          {boughtItems.map(item => {
            const doneByName = users[item.doneBy]?.name || item.doneBy;
            return (
              <div key={item.id} style={{display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', borderBottom: '1px solid var(--border)', opacity:0.68}}>
                 <div className="checkbox checked" onClick={() => toggleItem(item.id)}>✔</div>
                 <div style={{flex: 1, cursor: 'pointer'}} onClick={() => toggleItem(item.id)}>
                   <div style={{fontSize: 16, fontWeight:500, textDecoration:'line-through', color: 'var(--ink)'}}>{item.name}</div>
                   <div style={{fontSize: 12, color: 'var(--muted)', marginTop:2}}>Bought by {doneByName}</div>
                 </div>
                 <div style={{fontWeight: 600, fontSize: 15, textDecoration:'line-through', color: 'var(--ink)'}}>{formatMoney(item.price)}</div>
                 <button onClick={() => deleteItem(item.id)} className="interactive" style={{background:'none', border:'none', color: 'var(--ink)', padding:8, fontSize:16, cursor:'pointer'}}>×</button>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
