import { NextResponse } from 'next/server';
import { getSimulationData } from '@/lib/dataParser';

export async function GET() {
  const data = await getSimulationData();
  
  if (!data || data.length === 0) {
    return NextResponse.json({ error: 'No data found' }, { status: 404 });
  }

  const totalTrades = data.length;
  let wins = 0;
  let dirCorrect = 0;
  let upCount = 0;
  
  const tickers = new Set<string>();

  data.forEach((row: any) => {
    tickers.add(row.ticker);
    
    const isWin = row.is_win === true || row.is_win === 'True';
    if (isWin) wins++;

    const isDirCorrect = row.ps_direction_correct === true || row.ps_direction_correct === 'True';
    if (isDirCorrect) dirCorrect++;

    if (row.ps_direction === 'UP') upCount++;
  });

  const winRate = totalTrades > 0 ? (wins / totalTrades) * 100 : 0;
  const dirAccuracy = totalTrades > 0 ? (dirCorrect / totalTrades) * 100 : 0;
  
  const downCount = totalTrades - upCount;
  const losses = totalTrades - wins;

  return NextResponse.json({
    totalTrades,
    winRate: Number(winRate.toFixed(2)),
    dirAccuracy: Number(dirAccuracy.toFixed(2)),
    stocksCovered: tickers.size,
    winLossData: [
      { name: 'Wins', value: wins, fill: '#10b981' }, 
      { name: 'Losses', value: losses, fill: '#ef4444' }
    ],
    upDownData: [
      { name: 'UP', value: upCount, fill: '#1d4ed8' }, 
      { name: 'DOWN', value: downCount, fill: '#d97706' }
    ]
  });
}
