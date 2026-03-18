'use client';
import { useState, useEffect } from 'react';
import { Play, Pause, SkipBack, SkipForward, FastForward } from 'lucide-react';
import PriceChart from './PriceChart';
import PredictionCard from './PredictionCard';
import LiveStats from './LiveStats';
import PnLCharts from './PnLCharts';

export default function SimulationPlayer({ data }: { data: any[] }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(400); // ms per bar

  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setCurrentIndex(prev => {
        if (prev >= data.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, speed);
    return () => clearInterval(interval);
  }, [isPlaying, data.length, speed]);

  const current = data[currentIndex];

  const cycleSpeed = () => {
    setSpeed(s => s === 800 ? 400 : s === 400 ? 100 : 800);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-20">
      {/* Chart - full width */}
      <div className="lg:col-span-8 flex flex-col gap-8">
        <div className="bg-[#2a2a2a] p-4 rounded-2xl border border-[#3a3a3a]">
          <PriceChart data={data} currentIndex={currentIndex} />
        </div>
        
        <PnLCharts data={data} currentIndex={currentIndex} />
      </div>

      {/* Live Prediction Card & Stats */}
      <div className="lg:col-span-4 flex flex-col gap-6">
        <PredictionCard current={current} />

        {/* Controls */}
        <div className="bg-[#2a2a2a] p-6 rounded-2xl border border-[#3a3a3a] shadow-lg flex flex-col items-center gap-4">
          <div className="text-xs font-bold text-zinc-400 tracking-widest uppercase">Playback Controls</div>
          <div className="flex gap-4 justify-center items-center">
            <button onClick={() => setCurrentIndex(0)} className="p-3 bg-zinc-800 rounded-xl hover:bg-zinc-700 transition-colors"><SkipBack size={20} /></button>
            <button onClick={() => setIsPlaying(!isPlaying)} className={`p-5 rounded-full text-2xl transition-all shadow-lg ${isPlaying ? 'bg-zinc-700 text-white' : 'bg-emerald-500 text-zinc-950 hover:scale-105 hover:bg-emerald-400'}`}>
              {isPlaying ? <Pause /> : <Play fill="currentColor" />}
            </button>
            <button onClick={cycleSpeed} className="p-3 bg-zinc-800 rounded-xl hover:bg-zinc-700 transition-colors relative flex group">
              <FastForward size={20} className={speed === 100 ? 'text-emerald-500' : speed === 400 ? 'text-amber-500' : 'text-zinc-400'} />
            </button>
          </div>
          <div className="w-full">
            <input type="range" min={0} max={data.length - 1} value={currentIndex} onChange={e => setCurrentIndex(Number(e.target.value))} className="w-full accent-emerald-500 h-1 bg-zinc-700 rounded-lg appearance-none cursor-pointer" />
          </div>
        </div>

        <LiveStats data={data} currentIndex={currentIndex} />
      </div>
    </div>
  );
}