import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Pagamento Pix — Vida Saudável PDV',
  description: 'Página de pagamento Pix integrada ao PDV Vida Saudável.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen bg-brand-bg font-sans text-ink">
        {children}
      </body>
    </html>
  );
}
