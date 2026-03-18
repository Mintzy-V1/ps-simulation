import { NextRequest, NextResponse } from 'next/server';
import { getSimulationData } from '@/lib/dataParser';

export async function GET(req: NextRequest) {
  const ticker = req.nextUrl.searchParams.get('ticker');
  const startDate = req.nextUrl.searchParams.get('start');
  const endDate = req.nextUrl.searchParams.get('end');

  const data = await getSimulationData();

  let filtered = data.filter((row: any) =>
    (!ticker || row.ticker === ticker) &&
    (!startDate || row.date >= startDate) &&
    (!endDate || row.date <= endDate)
  );

  // Sort by date + timestamp for correct replay order
  filtered.sort((a: any, b: any) => {
    if (a.date !== b.date) return String(a.date).localeCompare(String(b.date));
    return String(a.timestamp).localeCompare(String(b.timestamp));
  });

  return NextResponse.json(filtered);
}