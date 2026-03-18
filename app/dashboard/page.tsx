'use client';

import { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend } from 'recharts';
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
      <div className="max-w-6xl mx-auto">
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

        <h2 className="text-sm font-bold text-zinc-400 tracking-widest mb-6 mt-16">WIN / LOSS SPLIT & PREDICTION DIRECTIONS</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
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

        <h2 className="text-sm font-bold text-zinc-400 tracking-widest mb-6">TICKER-LEVEL ANALYSIS</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
          <ChartCard title="Win rate — top 10 tickers">
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart layout="vertical" data={stats.top10WinRate} margin={{ top: 0, right: 30, left: 30, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#333" />
                  <XAxis type="number" stroke="#888" domain={['dataMin - 2', 'dataMax + 2']} tickFormatter={(v) => `${v.toFixed(0)}%`} />
                  <YAxis dataKey="ticker" type="category" stroke="#aaa" axisLine={false} tickLine={false} />
                  <RechartsTooltip cursor={{fill: '#333'}} contentStyle={{ backgroundColor: '#2c3e50', border: 'none', borderRadius: '8px', color: '#fff' }} formatter={(val: any) => [`${val}%`, 'Win Rate']} />
                  <Bar dataKey="winRate" fill="#10b981" radius={[0, 4, 4, 0]} barSize={16} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          <ChartCard title="Total P&L — top 10 tickers">
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart layout="vertical" data={stats.top10PnL} margin={{ top: 0, right: 30, left: 30, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#333" />
                  <XAxis type="number" stroke="#888" />
                  <YAxis dataKey="ticker" type="category" stroke="#aaa" axisLine={false} tickLine={false} />
                  <RechartsTooltip cursor={{fill: '#333'}} contentStyle={{ backgroundColor: '#2c3e50', border: 'none', borderRadius: '8px', color: '#fff' }} formatter={(val: any) => [`${val} PnL`, 'Total P&L']} />
                  <Bar dataKey="pnl" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={16} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>

        <h2 className="text-sm font-bold text-zinc-400 tracking-widest mb-6">WIN RATE & P&L BY RISK REGIME</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
          <ChartCard title="Win rate by risk regime">
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.riskRegimes} margin={{ top: 20, right: 20, left: 0, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#333" />
                  <XAxis dataKey="name" stroke="#888" tick={{fontSize: 12}} />
                  <YAxis stroke="#888" domain={['dataMin - 5', 'dataMax + 5']} tickFormatter={(v) => `${v}%`} />
                  <RechartsTooltip cursor={{fill: '#333'}} contentStyle={{ backgroundColor: '#2c3e50', border: 'none', borderRadius: '8px', color: '#fff' }} formatter={(val: any) => [`${val}%`, 'Win Rate']} />
                  <Bar dataKey="winRate" radius={[4, 4, 0, 0]} barSize={50}>
                    {stats.riskRegimes.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          <ChartCard title="Trade volume by risk regime">
            <div className="flex gap-4 mb-4 text-sm flex-wrap text-semibold">
              {stats.riskRegimes.map((r: any, idx: number) => (
                <div key={idx} className="flex items-center"><span className="w-3 h-3 mr-2 block" style={{backgroundColor: r.fill}}></span> {r.name} ({r.volumePct}%)</div>
              ))}
            </div>
            <div className="h-64 flex justify-center items-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={stats.riskRegimes} innerRadius={80} outerRadius={120} dataKey="volume" stroke="none">
                    {stats.riskRegimes.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <RechartsTooltip contentStyle={{ backgroundColor: '#2c3e50', border: 'none', borderRadius: '8px', color: '#ecf0f1' }} itemStyle={{ color: '#fff' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>

        <h2 className="text-sm font-bold text-zinc-400 tracking-widest mb-6 uppercase">Daily P&L Trend (Cumulative P&L per day across all tickers)</h2>
        <div className="mb-20">
          <ChartCard title="">
            <div className="h-96">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.dailyTrend} margin={{ top: 20, right: 20, left: 0, bottom: 30 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#333" />
                  <XAxis dataKey="displayDate" stroke="#888" tick={{fontSize: 11}} angle={-45} textAnchor="end" />
                  <YAxis stroke="#888" />
                  <RechartsTooltip cursor={{fill: '#333'}} contentStyle={{ backgroundColor: '#2c3e50', border: 'none', borderRadius: '8px', color: '#fff' }} formatter={(val: any) => [val, 'Daily P&L']} />
                  <Bar dataKey="pnl" radius={[2, 2, 0, 0]}>
                    {stats.dailyTrend.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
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
      {title && <h3 className="text-lg font-bold text-zinc-100 mb-6">{title}</h3>}
      {children}
    </div>
  );
}
