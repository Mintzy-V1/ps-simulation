'use client';

import { motion } from 'framer-motion';
import { ArrowUp, ArrowDown, AlertTriangle, Info } from 'lucide-react';

type Prediction = {
  ps_direction: 'UP' | 'DOWN';
  ps_trajectory_pct: number;
  ps_risk_regime: number | string;
  ps_error_pct?: number;
  ps_endpoint_price?: number;
  anchor_close?: number;
  timestamp?: string;
};

interface PredictionCardProps {
  current: Prediction | null;
}

export default function PredictionCard({ current }: PredictionCardProps) {
  if (!current) return null;

  const isUp = current.ps_direction === 'UP';
  const trajectory = Number(current.ps_trajectory_pct || 0);
  const absMove = Math.abs(trajectory).toFixed(2);

  const regimeColor =
    current.ps_risk_regime === 0
      ? 'bg-gray-600'
      : current.ps_risk_regime === 1
      ? 'bg-amber-600'
      : 'bg-red-600';

  return (
    <motion.div
      initial={{ scale: 0.96, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="bg-zinc-900 border border-zinc-700 rounded-2xl p-6 shadow-2xl"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-zinc-100">Prediction</h3>
        <span className={`px-3 py-1 rounded-full text-xs font-medium ${regimeColor}`}>
          Risk {current.ps_risk_regime}
        </span>
      </div>

      <div className="flex items-center gap-4 my-6">
        <div
          className={`w-20 h-20 rounded-2xl flex items-center justify-center text-4xl font-bold ${
            isUp ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
          }`}
        >
          {isUp ? <ArrowUp size={40} /> : <ArrowDown size={40} />}
        </div>

        <div>
          <div className="text-4xl font-black">
            {isUp ? '+' : '-'}{absMove}%
          </div>
          <div className="text-zinc-400 text-sm mt-1">
            {current.timestamp?.split(' ')[1] || '—'}
          </div>
        </div>
      </div>

      <div className="space-y-3 text-sm">
        <div className="flex justify-between">
          <span className="text-zinc-400">Target price:</span>
          <span className="font-medium">{Number(current.ps_endpoint_price || 0).toFixed(1)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-zinc-400">Current:</span>
          <span>{Number(current.anchor_close || 0).toFixed(1)}</span>
        </div>

        {current.ps_error_pct !== undefined && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="pt-3 border-t border-zinc-800 text-xs text-zinc-500"
          >
            Error after outcome: {current.ps_error_pct.toFixed(2)}%
          </motion.div>
        )}
      </div>
      {/* sdasdasdfadsfas */}
    </motion.div>
  );
}