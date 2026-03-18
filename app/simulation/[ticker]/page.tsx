'use client';
import { useEffect, useState, use } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import SimulationPlayer from '@/components/SimulationPlayer';

export default function SimulationPage(props: { params: Promise<{ ticker: string }> }) {
  const searchParams = useSearchParams();
  const start = searchParams.get('start') || '';
  const end = searchParams.get('end') || '';
  const params = use(props.params);
  const ticker = decodeURIComponent(params.ticker);

  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/simulation?ticker=${ticker}&start=${start}&end=${end}`)
      .then(res => res.json())
      .then(d => {
        setData(d);
        setLoading(false);
      });
  }, [ticker, start, end]);

  if (loading) return <div className="text-center py-20 text-2xl min-h-screen bg-[#1c1c1c] text-white">Loading simulation data...</div>;

  if (data.length === 0) {
    return (
      <div className="min-h-screen bg-[#1c1c1c] text-white p-6 text-center pt-20">
        <h2 className="text-2xl mb-4">No data found for {ticker} in this date range.</h2>
        <Link href="/" className="text-emerald-500 hover:underline">Go back and select another timerange or ticker</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1c1c1c] text-white p-8 font-sans overflow-x-hidden">
      <div className="max-w-7xl mx-auto">
        <Link href="/" className="inline-flex items-center text-zinc-400 hover:text-white mb-6 transition-colors">
          <ArrowLeft className="mr-2" size={20} /> Back to Simulator
        </Link>
        <h1 className="text-3xl font-bold tracking-tight">{ticker} Live Simulation</h1>
        <p className="text-zinc-400 text-sm mb-6 tracking-widest">{start} to {end} • {data.length} trades</p>
        
        <SimulationPlayer data={data} />
      </div>
    </div>
  );
}