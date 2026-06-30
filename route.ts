import { NextRequest, NextResponse } from 'next/server';

/**
 * Endpoint opcional de webhook do Mercado Pago.
 * Configure essa URL em: Painel Mercado Pago → Sua aplicação → Webhooks
 * https://SEU-DOMINIO.vercel.app/api/webhook
 *
 * Por padrão apenas registra o evento no log. Se quiser confirmar a venda
 * automaticamente no PDV (Firebase), é aqui que você adicionaria a chamada
 * para marcar a venda como paga usando o número da venda (parâmetro "venda"
 * enviado na descrição do pagamento).
 */
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  console.log('Webhook Mercado Pago recebido:', body);

  return NextResponse.json({ received: true });
}

export async function GET() {
  return NextResponse.json({ ok: true });
}
