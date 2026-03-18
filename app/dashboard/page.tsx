'use client';

import { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip } from 'recharts';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function Dashboard() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/stats')
      .then(res => res.json())
      .then(data => {
        setStats(data);
        setLoading(false);
      })
      .catch(console.error);
  }, []);

  if (loading) {
    return <div className="min-h-screen bg-[#1e1e1e] text-white flex items-center justify-center text-2xl font-semibold">Loading Dashboard...</div>;
  }

  if (stats.error) {
    return <div className="min-h-screen bg-[#1e1e1e] text-white flex items-center justify-center text-2xl font-semibold">Error: {stats.error}</div>;
  }

  return (
    <div className="min-h-screen bg-[#222222] text-zinc-100 p-8 font-sans">
      <div className="max-w-5xl mx-auto">
        <Link href="/" className="inline-flex items-center text-zinc-400 hover:text-white mb-8 transition-colors">
          <ArrowLeft className="mr-2" size={20} /> Back to Simulator
        </Link>
        
        <h1 className="text-sm font-bold text-zinc-400 tracking-widest mb-6">OVERALL PERFORMANCE</h1>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 mb-12">
          <StatCard title="Total trades" value={stats.totalTrades.toLocaleString()} subtext="All recorded simulations" />
          <StatCard title="Win rate" value={`${stats.winRate}%`} subtext={`${stats.winLossData[0].value.toLocaleString()} wins / ${stats.winLossData[1].value.toLocaleString()} losses`} valueColor="text-[#2ecd71]" />
          <StatCard title="Direction accuracy" value={`${stats.dirAccuracy}%`} subtext="PS model predictions" valueColor="text-[#3498db]" />
          <StatCard title="Stocks covered" value={stats.stocksCovered.toLocaleString()} subtext="NSE large-cap tickers" />
        </div>

        <h2 className="text-sm font-bold text-zinc-400 tracking-widest mb-6">WIN / LOSS SPLIT & PREDICTION DIRECTIONS</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <ChartCard title="Win vs loss distribution">
            <div className="flex gap-4 mb-4 text-sm font-semibold">
              <div className="flex items-center"><span className="w-3 h-3 bg-[#2ecd71] mr-2 block"></span> Wins {stats.winRate}%</div>
              <div className="flex items-center"><span className="w-3 h-3 bg-[#e74c3c] mr-2 block"></span> Losses {(100 - stats.winRate).toFixed(2)}%</div>
            </div>
            <div className="h-64 flex justify-center items-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={stats.winLossData} innerRadius={80} outerRadius={120} dataKey="value" stroke="none" startAngle={90} endAngle={-270}>
                    <Cell fill="#2ecd71" />
                    <Cell fill="#e74c3c" />
                  </Pie>
                  <RechartsTooltip contentStyle={{ backgroundColor: '#2c3e50', border: 'none', borderRadius: '8px', color: '#ecf0f1' }} itemStyle={{ color: '#fff' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          <ChartCard title="UP vs DOWN predictions">
            <div className="flex gap-4 mb-4 text-sm font-semibold">
              <div className="flex items-center"><span className="w-3 h-3 bg-[#2980b9] mr-2 block"></span> UP {((stats.upDownData[0].value / stats.totalTrades) * 100).toFixed(1)}%</div>
              <div className="flex items-center"><span className="w-3 h-3 bg-[#d35400] mr-2 block"></span> DOWN {((stats.upDownData[1].value / stats.totalTrades) * 100).toFixed(1)}%</div>
            </div>
            <div className="h-64 flex justify-center items-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={stats.upDownData} innerRadius={80} outerRadius={120} dataKey="value" stroke="none" startAngle={90} endAngle={-270}>
                    <Cell fill="#2980b9" />
                    <Cell fill="#d35400" />
                  </Pie>
                  <RechartsTooltip contentStyle={{ backgroundColor: '#2c3e50', border: 'none', borderRadius: '8px', color: '#ecf0f1' }} itemStyle={{ color: '#fff' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, subtext, valueColor = "text-white" }: { title: string, value: string, subtext: string, valueColor?: string }) {
  return (
    <div>
      <div className="text-zinc-300 text-sm font-semibold mb-2">{title}</div>
      <div className={`text-4xl font-bold mb-2 tracking-tight ${valueColor}`}>{value}</div>
      <div className="text-zinc-400 text-sm">{subtext}</div>
    </div>
  );
}

function ChartCard({ title, children }: { title: string, children: React.ReactNode }) {
  return (
    <div className="bg-[#2a2a2a] p-6 rounded-xl border border-[#3a3a3a] shadow-lg">
      <h3 className="text-lg font-bold text-zinc-100 mb-6">{title}</h3>
      {children}
    </div>
  );
}
