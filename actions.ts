'use server';

import { MercadoPagoConfig, Payment } from 'mercadopago';

const client = new MercadoPagoConfig({
  accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN as string,
});

export type PixResult = {
  id: number;
  status: string;
  qrCode: string;
  qrCodeBase64: string;
  ticketUrl?: string;
};

/**
 * Cria uma cobrança Pix no Mercado Pago com o valor recebido
 * (esse valor vem do total somado dos produtos no PDV).
 */
export async function criarPagamentoPix(
  valor: number,
  descricao: string,
  payerEmail?: string
): Promise<PixResult> {
  if (!process.env.MERCADOPAGO_ACCESS_TOKEN) {
    throw new Error(
      'MERCADOPAGO_ACCESS_TOKEN não configurado. Defina a variável de ambiente no .env.local ou na Vercel.'
    );
  }
  if (!valor || isNaN(valor) || valor <= 0) {
    throw new Error('Valor inválido para gerar o pagamento.');
  }

  const payment = new Payment(client);

  const result = await payment.create({
    body: {
      transaction_amount: Number(valor.toFixed(2)),
      description: descricao || 'Venda PDV - Vida Saudável',
      payment_method_id: 'pix',
      payer: {
        email: payerEmail || 'cliente@vidasaudavel.com.br',
      },
    },
  });

  const txData = result.point_of_interaction?.transaction_data;

  if (!txData?.qr_code) {
    throw new Error('Mercado Pago não retornou o QR Code Pix. Tente novamente.');
  }

  return {
    id: result.id as number,
    status: result.status as string,
    qrCode: txData.qr_code,
    qrCodeBase64: txData.qr_code_base64 || '',
    ticketUrl: txData.ticket_url,
  };
}

/**
 * Consulta o status atual de um pagamento Pix já criado.
 * Usado pelo polling no front-end para detectar a aprovação automaticamente.
 */
export async function consultarStatusPagamento(id: number): Promise<string> {
  const payment = new Payment(client);
  const result = await payment.get({ id });
  return result.status || 'pending';
}
