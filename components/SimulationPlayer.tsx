'use client';
import { useState, useEffect } from 'react';
import { Play, Pause, SkipBack, SkipForward } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import PriceChart from './PriceChart';
import PredictionCard from './PredictionCard';
import LiveStats from './LiveStats';

export default function SimulationPlayer({ data }: { data: any[] }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(800); // ms per bar

  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setCurrentIndex(prev => (prev + 1) % data.length);
    }, speed);
    return () => clearInterval(interval);
  }, [isPlaying, data.length, speed]);

  const current = data[currentIndex];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Chart - full width */}
      <div className="lg:col-span-8">
        <PriceChart data={data} currentIndex={currentIndex} />
      </div>

      {/* Live Prediction Card */}
      <div className="lg:col-span-4">
        <PredictionCard current={current} />

        {/* Controls */}
        <div className="mt-6 flex gap-4 justify-center">
          <button onClick={() => setCurrentIndex(0)} className="p-4 bg-zinc-800 rounded-2xl hover:bg-zinc-700"><SkipBack /></button>
          <button onClick={() => setIsPlaying(!isPlaying)} className="p-6 bg-emerald-500 rounded-3xl hover:bg-emerald-600 text-3xl">
            {isPlaying ? <Pause /> : <Play />}
          </button>
          <button onClick={() => setCurrentIndex(Math.max(0, currentIndex - 1))} className="p-4 bg-zinc-800 rounded-2xl hover:bg-zinc-700"><SkipForward /></button>
        </div>

        <LiveStats data={data} currentIndex={currentIndex} />
      </div>
    </div>
  );
}