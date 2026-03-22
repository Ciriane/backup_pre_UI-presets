import { NextResponse } from 'next/server';
import { listOffers } from '@/lib/store';

export async function GET() {
  return NextResponse.json({ items: listOffers() });
}
