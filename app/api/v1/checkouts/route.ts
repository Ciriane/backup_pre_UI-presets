import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const body = await request.json();
  if (!body.offer_id) {
    return NextResponse.json({ error: 'offer_id is required.' }, { status: 400 });
  }

  return NextResponse.json(
    {
      checkout_id: crypto.randomUUID(),
      offer_id: body.offer_id,
      checkout_url: `https://merchant.example/checkout?offer_id=${body.offer_id}`
    },
    { status: 201 }
  );
}
