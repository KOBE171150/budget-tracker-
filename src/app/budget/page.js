"use client";
import { useStore } from '../../store/useStore';
import { formatMoney, calcStats, calcYTD } from '../../lib/utils';

export default function Budget() {
  const state = useStore();
  const { budgetTabMode, historyDate, budget, updateState } = state;
  const targetDateStr = historyDate || new Date().toISOString();

  const switchBudgetMode = (mode) => updateState({ budgetTabMode: mode });
  const shiftHistoryMonth = (diff) => {
    const d = new Date(targetDateStr);
    d.setMonth(d.getMonth() + diff);
    updateState({ historyDate: d.toISOString() });
  };

  if (budgetTabMode === 'history') {
    const targetObj = new Date(targetDateStr);
    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const displayMonth = `${monthNames[targetObj.getMonth()]} ${targetObj.getFullYear()}`;
    
    const stats = calcStats(state, targetDateStr);
    const ytd = calcYTD(state, targetDateStr);
    const actualSaved = stats.savings + stats.remaining;

    return (
      <>
        <div className="dark-segment">
          <div className="interactive dark-segment-item" onClick={() => switchBudgetMode('current')}>Current Month</div>
          <div className="interactive dark-segment-item active" onClick={() => switchBudgetMode('history')}>History</div>
        </div>
        
        <div style={{display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:24, padding:'0 8px'}}>
          <button className="interactive" style={{border:'none', background: 'var(--surface-soft)', border: '1px solid var(--border)', borderRadius:'50%', width:40, height:40, fontSize:20, fontWeight:800, color: 'var(--ink)'}} onClick={() => shiftHistoryMonth(-1)}>&#8249;</button>
          <div style={{fontWeight:700, fontSize:20, color: 'var(--ink)'}}>{displayMonth}</div>
          <button className="interactive" style={{border:'none', background: 'var(--surface-soft)', border: '1px solid var(--border)', borderRadius:'50%', width:40, height:40, fontSize:20, fontWeight:800, color: 'var(--ink)'}} onClick={() => shiftHistoryMonth(1)}>&#8250;</button>
        </div>
        
        <div className="card hero-card interactive">
          <div style={{fontSize: 14, color: 'var(--muted)', fontWeight:600, textTransform:'uppercase', letterSpacing:0.5}}>Actual Saved</div>
          <div style={{fontSize: 38, fontWeight: 700, margin: '8px 0', color: 'var(--ink)'}}>{formatMoney(actualSaved)}</div>
          <div style={{fontSize:12, color: 'var(--muted)'}}>Monthly Budget base: {formatMoney(stats.total)}</div>
        </div>
        <div style={{display:'flex', gap:24, marginBottom:32}}>
           <div className="card interactive" style={{flex:1, marginBottom:0, textAlign:'center'}}>
             <div style={{fontSize:13, color: 'var(--muted)', marginBottom:4}}>Total Spent</div>
             <div style={{fontSize:20, fontWeight:700, color: 'var(--ink)'}}>{formatMoney(stats.totalSpent)}</div>
           </div>
           <div className="card interactive" style={{flex:1, marginBottom:0, textAlign:'center'}}>
             <div style={{fontSize:13, color: 'var(--muted)', marginBottom:4}}>Fixed Costs</div>
             <div style={{fontSize:20, fontWeight:700, color: 'var(--ink)'}}>{formatMoney(stats.fixedTotal)}</div>
           </div>
        </div>
        
        <div className="card">
          <h3 style={{fontSize: 13, marginBottom: 16, color: 'var(--ink)', textTransform:'uppercase', letterSpacing:1, fontWeight:700}}>Year To Date ({targetObj.getFullYear()})</h3>
          <div style={{display:'flex', justifyContent:'space-between', marginBottom:12}}>
             <span style={{color: 'var(--muted)', fontWeight:500}}>Cumulative Saved</span>
             <b style={{color: 'var(--ink)', fontSize:18}}>{formatMoney(ytd.savingsYTD)}</b>
          </div>
          <div style={{display:'flex', justifyContent:'space-between', marginBottom:4}}>
             <span style={{color: 'var(--muted)', fontWeight:500}}>Cumulative Spent</span>
             <b style={{fontSize:16, color: 'var(--ink)'}}>{formatMoney(ytd.spentYTD)}</b>
          </div>
        </div>
      </>
    );
  }

  // Current Mode
  const stats = calcStats(state);
  return (
    <>
      <div className="dark-segment">
        <div className="interactive dark-segment-item active" onClick={() => switchBudgetMode('current')}>Current Month</div>
        <div className="interactive dark-segment-item" onClick={() => switchBudgetMode('history')}>History</div>
      </div>

      <div className="card hero-card interactive">
        <div style={{fontSize: 14, color: 'var(--muted)', fontWeight:500, textTransform:'uppercase', letterSpacing:0.5}}>Total Budget</div>
        <div style={{fontSize: 38, fontWeight: 700, margin: '8px 0', color: 'var(--ink)'}}>{formatMoney(stats.total)}</div>
        <div className="progress-bg"><div className="progress-fill" style={{width: `${stats.progressPercent}%`}}></div></div>
      </div>
      
      <div style={{display:'flex', gap:24, marginBottom:32}}>
         <div className="card interactive" style={{flex:1, marginBottom:0, textAlign:'center'}}>
           <div style={{fontSize:13, color: 'var(--muted)', marginBottom:4}}>Remaining</div>
           <div style={{fontSize:20, fontWeight:700, color: 'var(--ink)'}}>{formatMoney(stats.remaining)}</div>
         </div>
         <div className="card interactive" style={{flex:1, marginBottom:0, textAlign:'center'}}>
           <div style={{fontSize:13, color: 'var(--muted)', marginBottom:4}}>After Pending</div>
           <div style={{fontSize:20, fontWeight:700, color: 'var(--ink)'}}>{formatMoney(stats.afterPending)}</div>
         </div>
      </div>
      
      <div className="card">
        <h3 style={{fontSize: 16, marginBottom: 12}}>Fixed Costs</h3>
        {(budget?.fixed || []).map(f => (
          <div key={f.id} className="interactive" style={{display:'flex', alignItems:'center', gap:12, padding:'12px 0', borderBottom: '1px solid var(--border)'}}>
            <div style={{width:40, height:40, background: 'var(--surface-soft)', border: '1px solid var(--border)', borderRadius:12, display:'flex', alignItems:'center', justifyContent:'center', fontSize:20}}>{f.icon}</div>
            <div style={{flex:1, fontWeight:500, fontSize:15, color: 'var(--ink)'}}>{f.name}</div>
            <div style={{fontWeight:600, color: 'var(--ink)'}}>{formatMoney(f.amt)}</div>
          </div>
        ))}
      </div>
      
      <div className="card interactive" style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
        <div style={{fontWeight:600, color: 'var(--ink)', fontSize:15}}>Savings Target</div>
        <div style={{fontWeight:700, color: 'var(--ink)', fontSize:18}}>{formatMoney(stats.savings)}</div>
      </div>
      
      <div className="card">
        <h3 style={{fontSize: 15, marginBottom: 12}}>Breakdown Allocation</h3>
        <div style={{display:'flex', flexDirection:'column', gap:8, fontSize:14}}>
          <div style={{display:'flex', justifyContent:'space-between', color: 'var(--ink)'}}>
             <span><span style={{display:'inline-block', width:10, height:10, borderRadius:'50%', background:'#bfb6a4', marginRight:6}}></span>Fixed Costs</span>
             <b style={{color: 'var(--ink)'}}>{formatMoney(stats.fixedTotal)}</b>
          </div>
          <div style={{display:'flex', justifyContent:'space-between', color: 'var(--ink)'}}>
             <span><span style={{display:'inline-block', width:10, height:10, borderRadius:'50%', background:'#8d8d8d', marginRight:6}}></span>Shopping (Bought + Pending)</span>
             <b style={{color: 'var(--ink)'}}>{formatMoney(stats.boughtTotal + stats.pendingTotal)}</b>
          </div>
          <div style={{display:'flex', justifyContent:'space-between', color: 'var(--ink)'}}>
             <span><span style={{display:'inline-block', width:10, height:10, borderRadius:'50%', background:'#d66d66', marginRight:6}}></span>Emergency</span>
             <b style={{color: 'var(--ink)'}}>{formatMoney(stats.emergTotal)}</b>
          </div>
          <div style={{display:'flex', justifyContent:'space-between', color: 'var(--ink)'}}>
             <span><span style={{display:'inline-block', width:10, height:10, borderRadius:'50%', background:'#e8c886', marginRight:6}}></span>Savings</span>
             <b style={{color: 'var(--ink)'}}>{formatMoney(stats.savings)}</b>
          </div>
        </div>
      </div>
    </>
  );
}
