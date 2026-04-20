export const formatMoney = (amount) => '¥' + parseInt(amount || 0).toLocaleString('en-US');

export function calcStats(state, targetDateStr = null) {
  const target = targetDateStr ? new Date(targetDateStr) : new Date();
  const y = target.getFullYear();
  const m = target.getMonth();
  const isTargetMonth = (isoStr) => { if(!isoStr) return false; const d = new Date(isoStr); return d.getFullYear() === y && d.getMonth() === m; };
  const isHistory = targetDateStr !== null;

  const fixedTotal = (state.budget?.fixed || []).reduce((sum, item) => sum + Number(item.amt || 0), 0);
  const boughtTotal = (state.list || []).filter(i => i.done && isTargetMonth(i.dateBought)).reduce((sum, item) => sum + Number(item.price || 0), 0);
  const pendingTotal = isHistory ? 0 : (state.list || []).filter(i => !i.done).reduce((sum, item) => sum + Number(item.price || 0), 0);
  const emergTotal = (state.emerg || []).filter(i => isTargetMonth(i.date)).reduce((sum, item) => sum + Number(item.amt || 0), 0);
  const savings = Number(state.budget?.savings) || 0;
  const total = Number(state.budget?.total) || 0;
  
  const remaining = total - fixedTotal - boughtTotal - emergTotal - savings;
  const afterPending = remaining - pendingTotal;
  const totalSpent = fixedTotal + boughtTotal + emergTotal;
  const progressPercent = total > 0 ? Math.min(100, Math.max(0, ((total - remaining) / total) * 100)) : 0;
  
  return { total, savings, fixedTotal, boughtTotal, pendingTotal, emergTotal, remaining, afterPending, totalSpent, progressPercent };
}

export function formatChatTime(ts) {
  const d = new Date(ts || Date.now());
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function calcYTD(state, targetDateStr) {
  const target = targetDateStr ? new Date(targetDateStr) : new Date();
  const y = target.getFullYear();
  const m = target.getMonth();

  const isUpToTarget = (isoStr) => {
    if(!isoStr) return false;
    const d = new Date(isoStr);
    return d.getFullYear() === y && d.getMonth() <= m;
  };

  const isExactMonth = (isoStr, mNum) => {
    if(!isoStr) return false; const d = new Date(isoStr); return d.getFullYear() === y && d.getMonth() === mNum;
  };

  const fixedPerMonth = (state.budget?.fixed || []).reduce((sum, item) => sum + Number(item.amt || 0), 0);
  const totalMonthsSoFar = m + 1;
  const fixedYTD = fixedPerMonth * totalMonthsSoFar;
  
  const boughtYTD = (state.list || []).filter(i => i.done && isUpToTarget(i.dateBought)).reduce((sum, item) => sum + Number(item.price || 0), 0);
  const emergYTD = (state.emerg || []).filter(i => isUpToTarget(i.date)).reduce((sum, item) => sum + Number(item.amt || 0), 0);
  
  const totalBudgetYTD = (Number(state.budget?.total) || 0) * totalMonthsSoFar;
  const spentYTD = fixedYTD + boughtYTD + emergYTD;
  const rawSavingsYTD = (Number(state.budget?.savings) || 0) * totalMonthsSoFar;

  const actualSavedYTD = totalBudgetYTD - spentYTD;
  return { savingsYTD: actualSavedYTD, spentYTD };
}
