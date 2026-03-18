'use client';
import { useMemo } from 'react';
import { BarChart, Bar, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';

export default function PnLCharts({ data, currentIndex }: { data: any[], currentIndex?: number }) {
  const chartData = useMemo(() => {
    let cumulative = 0;
    return data.map((d, index) => {
      const displayDate = new Date(d.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      
      if (currentIndex !== undefined && index > currentIndex) {
        return { ...d, pnl: null, cumPnl: null, displayDate };
      }
      
      const pnl = Number(d.trade_pnl_pct || 0);
      cumulative += pnl;
      return {
        ...d,
        pnl,
        cumPnl: cumulative,
        displayDate
      };
    });
  }, [data, currentIndex]);


  //asdasdfasf

  return (
    <div className="flex flex-col gap-8">
      {/* Daily P&L Bar Chart */}
      <div className="bg-[#2a2a2a] p-6 rounded-2xl border border-[#3a3a3a] shadow-lg">
        <h3 className="text-lg font-bold text-zinc-100 mb-6">Daily P&L — bar by bar (negative days in red)</h3>
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
              <XAxis 
                dataKey="displayDate" 
                stroke="#888" 
                tick={{ fontSize: 12 }} 
                angle={-45} 
                textAnchor="end" 
                interval="preserveStartEnd"
                tickMargin={10}
              />
              <YAxis 
                stroke="#888" 
                tickFormatter={(val) => `${val.toFixed(0)}%`} 
                width={50} 
                tick={{ fontSize: 12 }}
              />
              <Tooltip 
                contentStyle={{ backgroundColor: '#2c3e50', border: 'none', borderRadius: '8px', color: '#fff' }}
                formatter={(val: any) => [`${Number(val).toFixed(2)}%`, 'PnL']}
                labelStyle={{ color: '#aaa' }}
              />
              <ReferenceLine y={0} stroke="#555" />
              <Bar dataKey="pnl" radius={[2, 2, 0, 0]}>
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.pnl >= 0 ? '#10b981' : '#ef4444'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Cumulative P&L Line Chart */}
      <div className="bg-[#2a2a2a] p-6 rounded-2xl border border-[#3a3a3a] shadow-lg">
        <h3 className="text-lg font-bold text-zinc-100 mb-6">Cumulative P&L trajectory (running total)</h3>
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
              <XAxis 
                dataKey="displayDate" 
                stroke="#888" 
                tick={{ fontSize: 12 }} 
                angle={-45} 
                textAnchor="end" 
                interval="preserveStartEnd"
                tickMargin={10}
              />
              <YAxis 
                stroke="#888" 
                tickFormatter={(val) => `${val.toFixed(0)}%`} 
                width={50} 
                tick={{ fontSize: 12 }}
              />
              <Tooltip 
                contentStyle={{ backgroundColor: '#2c3e50', border: 'none', borderRadius: '8px', color: '#fff' }}
                formatter={(val: any) => [`${Number(val).toFixed(2)}%`, 'Cumulative PnL']}
                labelStyle={{ color: '#aaa' }}
              />
              <Line 
                type="monotone" 
                dataKey="cumPnl" 
                stroke="#3b82f6" 
                strokeWidth={3} 
                dot={{ r: 3, fill: '#3b82f6', strokeWidth: 0 }} 
                activeDot={{ r: 6, fill: '#60a5fa' }} 
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
