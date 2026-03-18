'use client';

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import { motion } from 'framer-motion';

type DataRow = {
  timestamp: string;
  anchor_close: number;
  ps_endpoint_price: number;
  ps_direction: 'UP' | 'DOWN';
  // ... other fields you need
};

interface PriceChartProps {
  data: DataRow[];
  currentIndex: number;
}

export default function PriceChart({ data, currentIndex }: PriceChartProps) {
  const chartData = data.map((row, idx) => ({
    name: row.timestamp.split(' ')[1], // e.g. "09:15"
    anchor: Number(row.anchor_close),
    prediction: idx <= currentIndex ? Number(row.ps_endpoint_price) : undefined,
    actual: idx <= currentIndex ? Number(row.anchor_close) : undefined,
  }));

  const currentBar = data[currentIndex];

  return (
    <div className="bg-zinc-900 rounded-2xl p-5 shadow-xl border border-zinc-800 h-[520px]">
      <h2 className="text-lg font-semibold mb-4 text-zinc-300">
        Price & Prediction Trajectory
      </h2>

      <ResponsiveContainer width="100%" height="90%">
        <LineChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />

          <XAxis
            dataKey="name"
            stroke="#71717a"
            tick={{ fontSize: 12 }}
            interval="preserveStartEnd"
          />
          <YAxis
            stroke="#71717a"
            domain={['dataMin - 5', 'dataMax + 5']}
            tickFormatter={(val) => val.toFixed(0)}
            width={50}
          />

          <Tooltip
            contentStyle={{
              backgroundColor: '#18181b',
              border: '1px solid #27272a',
              borderRadius: '8px',
              color: '#e4e4e7',
            }}
            labelStyle={{ color: '#a1a1aa' }}
          />

          {/* Historical actual price */}
          <Line
            type="monotone"
            dataKey="actual"
            stroke="#3b82f6"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 6, stroke: '#3b82f6', strokeWidth: 2 }}
          />

          {/* Prediction line – only drawn up to current bar */}
          <Line
            type="monotone"
            dataKey="prediction"
            stroke="#10b981"
            strokeWidth={2}
            strokeDasharray="4 4"
            dot={false}
          />

          {/* Vertical line at current simulation time */}
          <ReferenceLine
            x={chartData[currentIndex]?.name}
            stroke="#f87171"
            strokeWidth={2}
            strokeDasharray="3 3"
            label={{
              value: 'Now',
              position: 'top',
              fill: '#f87171',
              fontSize: 12,
            }}
          />
        </LineChart>
      </ResponsiveContainer>

      {/* Small floating current info */}
      <motion.div
        key={currentIndex}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="absolute bottom-6 right-8 bg-zinc-800/90 backdrop-blur-sm px-4 py-2 rounded-lg border border-zinc-700 text-sm"
      >
        <span className="text-zinc-400">Current: </span>
        <span className="font-medium text-white">
          {currentBar?.anchor_close?.toFixed(1) || '—'}
        </span>
      </motion.div>
    </div>


// asdfasdfasdfadsfas
  );
}