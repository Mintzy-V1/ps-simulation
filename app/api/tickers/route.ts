import { NextResponse } from 'next/server';
import { getTickers } from '@/lib/dataParser';

export async function GET() {
  const tickers = await getTickers();
  return NextResponse.json(tickers);
}
