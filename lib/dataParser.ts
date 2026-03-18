import Papa from 'papaparse';
import fs from 'fs/promises';
import path from 'path';

export type SimulationRow = {
  ticker: string;
  date: string;
  timestamp: string;
  anchor_close: number;
  ps_endpoint_price: number;
  ps_trajectory_pct: number;
  ps_risk_regime: number;
  ps_direction: 'UP' | 'DOWN';
  ps_direction_correct: string | boolean;
  trade_pnl_pct: number;
  is_win: string | boolean;
  [key: string]: any;
};

// Global cache for the development server to prevent parsing 22MB on every request
let cachedData: SimulationRow[] | null = null;
let parsedTickers: string[] = [];

export async function getSimulationData(): Promise<SimulationRow[]> {
  if (cachedData) return cachedData;

  const filePath = path.join(process.cwd(), 'public', 'data.csv');
  const file = await fs.readFile(filePath, 'utf8');

  const { data } = Papa.parse<any>(file, { 
    header: true, 
    skipEmptyLines: true,
    dynamicTyping: true // Automatically converts numeric strings to numbers
  });
  
  cachedData = data;
  
  const tickerSet = new Set<string>();
  data.forEach((row) => {
    if (row.ticker) tickerSet.add(row.ticker);
  });
  parsedTickers = Array.from(tickerSet).sort();

  return cachedData;
}

export async function getTickers(): Promise<string[]> {
  if (!cachedData) await getSimulationData();
  return parsedTickers;
}
