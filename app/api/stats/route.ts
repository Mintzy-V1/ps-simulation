import { NextResponse } from 'next/server';
import { getSimulationData } from '@/lib/dataParser';

export async function GET() {
  const data = await getSimulationData();
  
  if (!data || data.length === 0) {
    return NextResponse.json({ error: 'No data found' }, { status: 404 });
  }

  const totalTrades = data.length;
  let wins = 0;
  let dirCorrect = 0;
  let upCount = 0;
  
  const tickerStats: Record<string, { wins: number; total: number; pnl: number }> = {};
  const regimeStats: Record<string, { wins: number; total: number }> = {
    '0': { wins: 0, total: 0 },
    '1': { wins: 0, total: 0 },
    '2': { wins: 0, total: 0 },
  };
  const dailyStats: Record<string, number> = {};

  data.forEach((row: any) => {
    // Basic stats
    const isWin = row.is_win === true || row.is_win === 'True';
    if (isWin) wins++;

    const isDirCorrect = row.ps_direction_correct === true || row.ps_direction_correct === 'True';
    if (isDirCorrect) dirCorrect++;

    if (row.ps_direction === 'UP') upCount++;

    // Ticker aggregations
    const t = row.ticker;
    if (!tickerStats[t]) tickerStats[t] = { wins: 0, total: 0, pnl: 0 };
    tickerStats[t].total++;
    if (isWin) tickerStats[t].wins++;
    tickerStats[t].pnl += Number(row.trade_pnl_pct || 0);

    // Regime aggregations
    const r = String(row.ps_risk_regime || '0');
    if (!regimeStats[r]) regimeStats[r] = { wins: 0, total: 0 };
    regimeStats[r].total++;
    if (isWin) regimeStats[r].wins++;

    // Daily aggregations
    const d = row.date;
    if (!dailyStats[d]) dailyStats[d] = 0;
    dailyStats[d] += Number(row.trade_pnl_pct || 0);
  });

  const winRate = totalTrades > 0 ? (wins / totalTrades) * 100 : 0;
  const dirAccuracy = totalTrades > 0 ? (dirCorrect / totalTrades) * 100 : 0;
  const downCount = totalTrades - upCount;
  const losses = totalTrades - wins;

  // Process Tickers
  const tickersArray = Object.keys(tickerStats).map(t => {
    const s = tickerStats[t];
    return {
      ticker: t,
      winRate: s.total > 0 ? (s.wins / s.total) * 100 : 0,
      pnl: s.pnl,
      total: s.total
    };
  });
  
  const validTickers = tickersArray.filter(t => t.total > 10);
  const top10WinRate = [...validTickers].sort((a, b) => b.winRate - a.winRate).slice(0, 10).map(t => ({ ticker: t.ticker, winRate: Number(t.winRate.toFixed(2)) }));
  const top10PnL = [...validTickers].sort((a, b) => b.pnl - a.pnl).slice(0, 10).map(t => ({ ticker: t.ticker, pnl: Number(t.pnl.toFixed(2)) }));

  // Process Regimes
  const riskRegimes = ['0', '1', '2'].map(r => {
    const s = regimeStats[r];
    const volPct = totalTrades > 0 ? (s.total / totalTrades) * 100 : 0;
    const wr = s.total > 0 ? (s.wins / s.total) * 100 : 0;
    let name = `Regime ${r}`;
    let fill = '#fff';
    if (r === '0') { name += ' (Low risk)'; fill = '#4ade80'; } 
    if (r === '1') { name += ' (Med risk)'; fill = '#2563eb'; } 
    if (r === '2') { name += ' (High risk)'; fill = '#818cf8'; }

    return {
      name,
      regime: r,
      winRate: Number(wr.toFixed(2)),
      volume: s.total,
      volumePct: Number(volPct.toFixed(1)),
      fill
    };
  }).filter(r => r.volume > 0);

  // Process Daily Trend
  let dailyTrend = Object.keys(dailyStats).sort().map(d => {
    const pnl = dailyStats[d];
    let fill = '#10b981'; // Green
    if (pnl <= 200) fill = '#ef4444'; // Red
    else if (pnl <= 300) fill = '#3b82f6'; // Blue
    
    // Format Display date
    const dateObj = new Date(d);
    const displayDate = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

    return {
      date: d,
      displayDate,
      pnl: Number(pnl.toFixed(2)),
      fill
    };
  });

  return NextResponse.json({
    totalTrades,
    winRate: Number(winRate.toFixed(2)),
    dirAccuracy: Number(dirAccuracy.toFixed(2)),
    stocksCovered: Object.keys(tickerStats).length,
    winLossData: [
      { name: 'Wins', value: wins, fill: '#10b981' }, 
      { name: 'Losses', value: losses, fill: '#ef4444' }
    ],
    upDownData: [
      { name: 'UP', value: upCount, fill: '#1d4ed8' }, 
      { name: 'DOWN', value: downCount, fill: '#d97706' }
    ],
    top10WinRate,
    top10PnL,
    riskRegimes,
    dailyTrend
  });
}
