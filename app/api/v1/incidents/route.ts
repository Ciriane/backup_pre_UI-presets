import { NextResponse } from 'next/server';
import { createIncident } from '@/lib/store';

export async function POST(request: Request) {
  const body = await request.json();
  if (!body.project_id || !body.category || !body.severity || !body.description) {
    return NextResponse.json({ error: 'Missing required incident fields.' }, { status: 400 });
  }

  const incident = createIncident(body.project_id, body.category, body.severity, body.description);
  return NextResponse.json(incident, { status: 201 });
}
