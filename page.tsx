import PixCheckout from './PixCheckout';

export default function Home({
  searchParams,
}: {
  searchParams: { valor?: string; venda?: string; cliente?: string };
}) {
  // "valor" chega do PDV já somado (carrinho/venda finalizada).
  // Aceita tanto ponto quanto vírgula como separador decimal.
  const valorBruto = (searchParams.valor || '0').replace(',', '.');
  const valor = parseFloat(valorBruto);
  const venda = searchParams.venda || '';
  const cliente = searchParams.cliente || '';

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <PixCheckout
        valorInicial={isNaN(valor) ? 0 : valor}
        venda={venda}
        cliente={cliente}
      />
    </main>
  );
}
