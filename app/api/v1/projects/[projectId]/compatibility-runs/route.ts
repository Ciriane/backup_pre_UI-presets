import { NextResponse } from 'next/server';
import { createCompatibilityRun, getProject } from '@/lib/store';

export async function POST(request: Request, { params }: { params: { projectId: string } }) {
  if (!getProject(params.projectId)) {
    return NextResponse.json({ error: 'Project not found.' }, { status: 404 });
  }

  const body = await request.json();
  if (!body.action_key) {
    return NextResponse.json({ error: 'action_key is required.' }, { status: 400 });
  }

  const run = createCompatibilityRun(params.projectId, body.action_key);
  return NextResponse.json(run, { status: 201 });
}
