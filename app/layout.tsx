import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'DIY Guided App',
  description: 'Aplicación DIY con validación de compatibilidad y compras.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
