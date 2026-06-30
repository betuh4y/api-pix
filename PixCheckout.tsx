'use client';

import { useEffect, useRef, useState } from 'react';
import { criarPagamentoPix, consultarStatusPagamento, type PixResult } from './actions';

function formatBRL(v: number) {
  return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export default function PixCheckout({
  valorInicial,
  venda,
  cliente,
}: {
  valorInicial: number;
  venda: string;
  cliente: string;
}) {
  const [valor] = useState(valorInicial);
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState('');
  const [pix, setPix] = useState<PixResult | null>(null);
  const [status, setStatus] = useState('idle');
  const [copiado, setCopiado] = useState(false);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  async function gerarPix() {
    setErro('');
    setLoading(true);
    try {
      const descricao = venda ? `Venda PDV #${venda}` : 'Venda PDV - Vida Saudável';
      const result = await criarPagamentoPix(valor, descricao);
      setPix(result);
      setStatus(result.status);
    } catch (e: any) {
      setErro(e?.message || 'Erro ao gerar o pagamento Pix.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!pix || status === 'approved') return;
    pollRef.current = setInterval(async () => {
      try {
        const s = await consultarStatusPagamento(pix.id);
        setStatus(s);
        if (s === 'approved' && pollRef.current) {
          clearInterval(pollRef.current);
        }
      } catch {
        // silencioso — tenta de novo no próximo ciclo
      }
    }, 3000);
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [pix, status]);

  function copiarCodigo() {
    if (!pix) return;
    navigator.clipboard.writeText(pix.qrCode);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  }

  if (!valor || valor <= 0) {
    return (
      <div className="w-full max-w-sm rounded-2xl border border-brand-bg bg-white p-8 text-center shadow-soft">
        <div className="mb-2 text-3xl">⚠️</div>
        <p className="text-ink-3">
          Nenhum valor de venda foi recebido. Abra esta página a partir do PDV,
          que envia automaticamente o total do carrinho.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-soft">
      <div className="mb-5 text-center">
        <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-brand-md">
          {venda ? `Venda #${venda}` : 'Pagamento Pix'}
        </div>
        <h1 className="text-2xl font-bold text-brand">Pagar com Pix</h1>
        {cliente && <p className="mt-1 text-sm text-ink-3">Cliente: {cliente}</p>}
      </div>

      <div className="mb-5 rounded-xl bg-brand-bg p-4 text-center">
        <div className="text-xs font-medium text-ink-3">Valor a pagar</div>
        <div className="text-3xl font-extrabold text-brand">{formatBRL(valor)}</div>
      </div>

      {!pix && (
        <button
          onClick={gerarPix}
          disabled={loading}
          className="w-full rounded-lg bg-brand-lt px-4 py-3 font-semibold text-white transition hover:bg-brand-md disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? 'Gerando QR Code...' : 'Gerar Pix'}
        </button>
      )}

      {erro && (
        <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-600">{erro}</p>
      )}

      {pix && status !== 'approved' && (
        <div className="mt-2 text-center">
          {pix.qrCodeBase64 && (
            <img
              src={`data:image/png;base64,${pix.qrCodeBase64}`}
              alt="QR Code Pix"
              className="mx-auto mb-4 h-56 w-56 rounded-lg border border-slate-200"
            />
          )}
          <button
            onClick={copiarCodigo}
            className="mb-2 w-full rounded-lg border border-brand-xl bg-brand-bg px-4 py-2 text-sm font-semibold text-brand-md hover:bg-white"
          >
            {copiado ? '✓ Código copiado!' : 'Copiar código Pix (copia e cola)'}
          </button>
          <p className="text-xs text-ink-4">
            Aguardando confirmação do pagamento... ({status})
          </p>
        </div>
      )}

      {status === 'approved' && (
        <div className="mt-4 rounded-xl border border-green-200 bg-green-50 p-5 text-center">
          <div className="mb-1 text-3xl">✅</div>
          <p className="font-semibold text-green-700">Pagamento confirmado!</p>
          <p className="mt-1 text-sm text-green-600">
            Você já pode fechar esta janela e confirmar a venda no PDV.
          </p>
        </div>
      )}
    </div>
  );
}
