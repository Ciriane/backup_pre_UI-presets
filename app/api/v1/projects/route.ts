import { NextResponse } from 'next/server';
import { createProject } from '@/lib/store';

export async function POST(request: Request) {
  const body = await request.json();

  if (!body?.name || !body?.domain || !body?.goal || !body?.locale || !body?.country) {
    return NextResponse.json({ error: 'Missing required project fields.' }, { status: 400 });
  }

  const project = createProject({
    name: body.name,
    domain: body.domain,
    goal: body.goal,
    locale: body.locale,
    country: body.country,
    userNotes: body.user_notes
  });

  return NextResponse.json(project, { status: 201 });
}
