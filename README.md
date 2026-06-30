# Pix PDV — Vida Saudável

Página de pagamento Pix (Mercado Pago) que recebe o **valor já somado dos
produtos do seu PDV** e gera o QR Code + código copia-e-cola na hora.

Stack: Next.js 14 (App Router) + Server Actions + Tailwind + Mercado Pago
Deploy: GitHub → Vercel (igual ao projeto da gatinha)

## Como funciona

1. No seu PDV, quando o cliente escolhe **Pix** na tela de pagamento, você
   abre esta página passando o **total da venda** pela URL:

   ```
   https://SEU-DOMINIO-PIX.vercel.app/?valor=87.50&venda=1024&cliente=Maria
   ```

   - `valor` → soma dos itens do carrinho (o mesmo número que já aparece em
     `#currentSaleTotal` / `modalTotalValue` no seu PDV)
   - `venda` → número da venda (opcional, só para identificação)
   - `cliente` → nome do cliente (opcional, só exibição)

2. A página chama o Mercado Pago e mostra o QR Code Pix e o código
   copia-e-cola.
3. Ela fica consultando o status do pagamento a cada 3 segundos e mostra
   "Pagamento confirmado ✅" assim que o Mercado Pago aprovar.

## 1. Configuração

```bash
npm install
cp .env.example .env.local
```

Edite `.env.local` e cole seu **Access Token** do Mercado Pago
(Painel → Sua aplicação → Credenciais de produção ou de teste):

```
MERCADOPAGO_ACCESS_TOKEN=APP_USR-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

```bash
npm run dev
```

Abra: `http://localhost:3000/?valor=10.50&venda=1`

## 2. Deploy (GitHub → Vercel, igual ao outro projeto)

1. Suba esta pasta para um repositório no GitHub.
2. Em [vercel.com](https://vercel.com), importe o repositório.
3. Em **Settings → Environment Variables**, adicione
   `MERCADOPAGO_ACCESS_TOKEN` com o seu token de produção.
4. Deploy. Você vai receber uma URL tipo
   `https://pdv-pix-mercadopago.vercel.app`.

## 3. Ligar ao seu PDV (index.html)

No seu PDV, dentro do modal de pagamento (`#paymentModal`), quando a forma
escolhida for Pix, abra esta página com o total da venda em vez de pedir
confirmação manual. Exemplo de trecho para colar perto de onde você monta
`pagamentos` / `total` no `confirmPaymentBtn`:

```js
// total já é calculado no seu código:
// const total = activeSaleItems.reduce((s,i)=>s+i.preco,0) + adjustmentValue + valeDiscount;

function abrirPagamentoPix(total, saleNumber, clienteNome) {
  const url = new URL('https://SEU-DOMINIO-PIX.vercel.app/');
  url.searchParams.set('valor', total.toFixed(2));
  if (saleNumber) url.searchParams.set('venda', saleNumber);
  if (clienteNome) url.searchParams.set('cliente', clienteNome);
  window.open(url.toString(), 'pagamentoPix', 'width=420,height=760');
}
```

Chame `abrirPagamentoPix(total, sale.saleNumber, pdvClienteNome)` no
momento em que o operador escolhe Pix como forma de pagamento. O caixa
acompanha a janela do Pix e, quando aparecer "Pagamento confirmado ✅",
finaliza a venda normalmente no PDV (o registro da venda continua sendo
feito pelo seu Firebase, como hoje).

## 4. Webhook (opcional, para confirmação automática)

`src/app/api/webhook/route.ts` já está pronto para receber notificações do
Mercado Pago. Cadastre a URL `https://SEU-DOMINIO-PIX.vercel.app/api/webhook`
no painel do Mercado Pago se quiser, no futuro, marcar a venda como paga
automaticamente no Firebase do PDV a partir do número da venda.

## Estrutura

```
src/app/
  layout.tsx        Layout raiz (fonte Inter, fundo com a cor do PDV)
  page.tsx           Lê ?valor=&venda=&cliente= e renderiza o checkout
  PixCheckout.tsx    Componente client: gera o Pix, mostra QR e faz polling
  actions.ts         Server Actions: cria e consulta o pagamento Pix
  globals.css        Tailwind
  api/webhook/route.ts  Endpoint opcional de notificação do Mercado Pago
```
