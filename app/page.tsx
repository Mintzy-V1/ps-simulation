'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";
import Link from 'next/link';

export default function Home() {
  const [ticker, setTicker] = useState('TCS');
  const [startDate, setStartDate] = useState<Date | null>(new Date('2026-01-19'));
  const [endDate, setEndDate] = useState<Date | null>(new Date('2026-01-22'));
  const [tickersList, setTickersList] = useState<string[]>(['TCS', 'TATAPOWER']);
  const router = useRouter();

  useEffect(() => {
    fetch('/api/tickers')
      .then(res => res.json())
      .then(data => {
        if (data && data.length > 0) {
          setTickersList(data);
          if (!data.includes(ticker)) setTicker(data[0]);
        }
      })
      .catch(console.error);
  }, []);

  const startSimulation = () => {
    if (!startDate || !endDate) return;
    const startStr = startDate.toISOString().split('T')[0];
    const endStr = endDate.toISOString().split('T')[0];
    router.push(`/simulation/${ticker}?start=${startStr}&end=${endStr}`);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex items-center justify-center">
      <div className="bg-zinc-900 p-10 rounded-3xl shadow-2xl max-w-md w-full border border-zinc-800">
        <h1 className="text-4xl font-bold mb-8 text-center text-zinc-100">PS Prediction Simulator</h1>
        
        <div className="space-y-6">
          <div>
            <label className="block text-sm mb-2 text-zinc-400">Ticker</label>
            <select value={ticker} onChange={e => setTicker(e.target.value)}
              className="w-full bg-zinc-950 p-4 rounded-xl text-lg border border-zinc-800 focus:outline-none focus:border-emerald-500 transition-colors">
              {tickersList.map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div>
               <label className="block text-sm mb-2 text-zinc-400">Start Date</label>
               <DatePicker selected={startDate} onChange={setStartDate} className="w-full bg-zinc-950 p-4 rounded-xl border border-zinc-800 focus:outline-none focus:border-emerald-500 transition-colors" />
            </div>
            <div>
               <label className="block text-sm mb-2 text-zinc-400">End Date</label>
               <DatePicker selected={endDate} onChange={setEndDate} className="w-full bg-zinc-950 p-4 rounded-xl border border-zinc-800 focus:outline-none focus:border-emerald-500 transition-colors" />
            </div>
          </div>

          <button
            onClick={startSimulation}
            className="w-full bg-emerald-500 hover:bg-emerald-600 text-zinc-950 text-xl py-5 rounded-2xl font-bold transition-all active:scale-95"
          >
            ▶ START LIVE SIMULATION
          </button>

          <Link href="/dashboard" className="block w-full text-center text-zinc-400 hover:text-white pt-4 text-sm underline underline-offset-4 transition-colors">
            View Overall Performance Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}