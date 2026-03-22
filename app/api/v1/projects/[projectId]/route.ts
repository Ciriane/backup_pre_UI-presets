import { NextResponse } from 'next/server';
import { getProject, updateProject } from '@/lib/store';

export async function GET(_: Request, { params }: { params: { projectId: string } }) {
  const project = getProject(params.projectId);
  if (!project) return NextResponse.json({ error: 'Project not found.' }, { status: 404 });
  return NextResponse.json(project);
}

export async function PATCH(request: Request, { params }: { params: { projectId: string } }) {
  const body = await request.json();
  const updated = updateProject(params.projectId, {
    status: body.status,
    userNotes: body.user_notes
  });

  if (!updated) return NextResponse.json({ error: 'Project not found.' }, { status: 404 });
  return NextResponse.json(updated);
}
