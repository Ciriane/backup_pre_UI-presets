import { NextResponse } from 'next/server';
import { getProject, upsertProduct } from '@/lib/store';

export async function PUT(request: Request, { params }: { params: { projectId: string } }) {
  const project = getProject(params.projectId);
  if (!project) return NextResponse.json({ error: 'Project not found.' }, { status: 404 });

  const body = await request.json();
  const profile = upsertProduct(params.projectId, {
    productCategory: body.product_category,
    manufacturer: body.manufacturer,
    model: body.model,
    variant: body.variant,
    year: body.year,
    identifiers: body.identifiers,
    measurements: body.measurements
  });

  return NextResponse.json(profile);
}
