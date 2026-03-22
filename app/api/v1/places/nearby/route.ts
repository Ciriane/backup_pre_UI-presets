import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    items: [
      {
        place_id: 'place-1',
        name: 'Ferretería Barrio Norte',
        address: 'Av. Principal 123',
        distance_km: 1.2,
        category: 'hardware_store'
      },
      {
        place_id: 'place-2',
        name: 'Tienda Bike Service',
        address: 'Calle Talleres 45',
        distance_km: 2.8,
        category: 'bicycle_store'
      }
    ]
  });
}
