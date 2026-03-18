'use client';

import { motion } from 'framer-motion';
import { useMemo } from 'react';

type StatRow = {
  is_win: boolean | string;
  trade_pnl_pct: number;
  ps_direction_correct: boolean | string;
  ps_risk_regime: number;
  [key: string]: any;
};

interface LiveStatsProps {
  data: StatRow[];
  currentIndex: number;
}

export default function LiveStats({ data, currentIndex }: LiveStatsProps) {
  const stats = useMemo(() => {
    const slice = data.slice(0, currentIndex + 1);

    const total = slice.length;
    let wins = 0;
    let correctDir = 0;
    let totalPnl = 0;
    
    const regimes: Record<string, { wins: number, total: number }> = {
      '0': { wins: 0, total: 0 },
      '1': { wins: 0, total: 0 },
      '2': { wins: 0, total: 0 }
    };

    slice.forEach((r) => {
      const isWin = r.is_win === true || r.is_win === 'True';
      if (isWin) wins++;

      const isCorrect = r.ps_direction_correct === true || r.ps_direction_correct === 'True';
      if (isCorrect) correctDir++;

      totalPnl += Number(r.trade_pnl_pct || 0);

      const rg = String(r.ps_risk_regime || '0');
      if (regimes[rg]) {
        regimes[rg].total++;
        if (isWin) regimes[rg].wins++;
      }
    });

    const winRate = total > 0 ? ((wins / total) * 100).toFixed(1) : '0.0';
    const avgPnl = total > 0 ? (totalPnl / total).toFixed(2) : '0.00';
    const dirAccuracy = total > 0 ? ((correctDir / total) * 100).toFixed(1) : '0.0';

    return { 
      winRate, 
      totalPnl: totalPnl.toFixed(2), 
      avgPnl, 
      dirAccuracy, 
      total,
      regimes
    };
  }, [data, currentIndex]);

  const getRegimeColor = (r: string) => {
    if (r === '0') return 'text-[#4ade80]'; // Low
    if (r === '1') return 'text-[#2563eb]'; // Med
    return 'text-[#818cf8]'; // High
  };
  const getRegimeName = (r: string) => r === '0' ? 'Low Risk' : r === '1' ? 'Med Risk' : 'High Risk';

  return (
    <div className="bg-[#2a2a2a] border border-[#3a3a3a] rounded-2xl p-6 shadow-lg">
      <h3 className="text-sm font-bold tracking-widest uppercase text-zinc-400 mb-6">Live Statistics</h3>

      <div className="grid grid-cols-2 gap-4 text-center mb-6">
        <StatBox label="Win Rate" value={`${stats.winRate}%`} color="text-emerald-400" />
        <StatBox label="Total PnL" value={`${stats.totalPnl}%`} color="text-sky-400" />
        <StatBox label="Avg Trade" value={`${stats.avgPnl}%`} color="text-violet-400" />
        <StatBox label="Dir. Acc." value={`${stats.dirAccuracy}%`} color="text-amber-400" />
      </div>

      <h4 className="text-xs font-bold tracking-widest uppercase text-zinc-500 mb-4 border-t border-zinc-800 pt-4">Risk Regime Performance</h4>
      <div className="space-y-3">
        {['0', '1', '2'].map((r) => {
          const rg = stats.regimes[r];
          if (rg.total === 0) return null;
          const wr = ((rg.wins / rg.total) * 100).toFixed(1);
          return (
            <div key={r} className="flex justify-between items-center bg-zinc-900/50 p-3 rounded-lg border border-zinc-800">
              <span className={`text-sm font-semibold ${getRegimeColor(r)}`}>{getRegimeName(r)}</span>
              <div className="flex flex-col items-end">
                <span className="text-white font-bold">{wr}% Win</span>
                <span className="text-zinc-500 text-xs">{rg.total} trades</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-4 text-xs text-zinc-500 text-center uppercase tracking-widest font-bold">
        Based on {stats.total} bars
      </div>
    </div>
  );
}

function StatBox({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="bg-[#1e1e1e] rounded-xl p-4 border border-[#333]">
      <div className="text-xs text-zinc-400 mb-1 font-bold uppercase tracking-wider">{label}</div>
      <motion.div
        key={value}
        initial={{ scale: 0.8, opacity: 0.5 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        className={`text-2xl font-black tracking-tight ${color}`}
      >
        {value}
      </motion.div>
    </div>
  );
}