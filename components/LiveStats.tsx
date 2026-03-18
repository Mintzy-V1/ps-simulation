'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useMemo } from 'react';

type StatRow = {
  is_win: boolean | string;
  trade_pnl_pct: number;
  ps_direction_correct: boolean | string;
  // ... more if needed
};

interface LiveStatsProps {
  data: StatRow[];
  currentIndex: number;
}

export default function LiveStats({ data, currentIndex }: LiveStatsProps) {
  const stats = useMemo(() => {
    const slice = data.slice(0, currentIndex + 1);

    const wins = slice.filter((r) => r.is_win === true || r.is_win === 'True').length;
    const total = slice.length;
    const winRate = total > 0 ? ((wins / total) * 100).toFixed(1) : '0.0';

    const totalPnl = slice.reduce((sum, r) => sum + Number(r.trade_pnl_pct || 0), 0);
    const avgPnl = total > 0 ? (totalPnl / total).toFixed(2) : '0.00';

    const correctDir = slice.filter((r) => r.ps_direction_correct === true || r.ps_direction_correct === 'True').length;
    const dirAccuracy = total > 0 ? ((correctDir / total) * 100).toFixed(1) : '0.0';

    return { winRate, totalPnl: totalPnl.toFixed(2), avgPnl, dirAccuracy, total };
  }, [data, currentIndex]);

  return (
    <div className="mt-6 bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
      <h3 className="text-lg font-semibold mb-5 text-zinc-200">Live Statistics</h3>

      <div className="grid grid-cols-2 gap-5 text-center">
        <StatBox label="Win Rate" value={`${stats.winRate}%`} color="text-emerald-400" />
        <StatBox label="Total PnL" value={`${stats.totalPnl}%`} color="text-sky-400" />
        <StatBox label="Avg Trade" value={`${stats.avgPnl}%`} color="text-violet-400" />
        <StatBox label="Dir. Acc." value={`${stats.dirAccuracy}%`} color="text-amber-400" />
      </div>

      <div className="mt-5 text-xs text-zinc-500 text-center">
        Based on {stats.total} bars
      </div>
    </div>
  );
}

function StatBox({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="bg-zinc-950/60 rounded-xl p-4 border border-zinc-800/80">
      <div className="text-sm text-zinc-400 mb-1">{label}</div>
      <motion.div
        key={value}
        initial={{ scale: 0.9, opacity: 0.6 }}
        animate={{ scale: 1, opacity: 1 }}
        className={`text-2xl font-bold ${color}`}
      >
        {value}
      </motion.div>
    </div>
  );
}