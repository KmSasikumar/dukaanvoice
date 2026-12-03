import cors from 'cors';
import express, { type Request, type Response } from 'express';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  createOrder,
  duesByCustomer,
  getItem,
  initDb,
  listCredit,
  listItems,
  listOrders,
  listSales,
  lowStockItems,
  recordCredit,
  recordSale,
  setCreditSettled,
  setOrderStatus,
  todaySalesTotal,
  type Item,
} from './db.js';
import { geminiParse } from './gemini.js';
import { helpReply, parseCommand, type Lang } from './parser.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(cors());
app.use(express.json());

initDb();

const PORT = Number(process.env.PORT || 3001);

function inr(n: number): string {
  return `₹${Math.round(n).toLocaleString('en-IN')}`;
}

function orderDraftReply(lang: Lang, items: Item[]): string {
  if (items.length === 0) {
    return lang === 'te'
      ? 'Anni items stock lo unnayi, order avasaram ledu.'
      : lang === 'hi'
        ? 'Sab items stock me hain, order ki zaroorat nahi.'
        : 'All items are in stock — no order needed right now.';
  }
  const list = items.map((i) => `${i.name} (${i.stock} ${i.unit} left)`).join(', ');
  if (lang === 'te') return `Low stock items: ${list}. Order draft ready chesanu.`;
  if (lang === 'hi') return `Low stock items: ${list}. Order draft taiyaar hai.`;
  return `Low-stock items: ${list}. I have a supplier order draft ready.`;
}

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true, version: '1.0.1', gemini: Boolean(process.env.GEMINI_API_KEY), time: new Date().toISOString() });
});

app.get('/api/inventory', (_req: Request, res: Response) => {
  res.json(listItems());
});

app.get('/api/inventory/:id', (req: Request, res: Response) => {
  const item = getItem(Number(req.params.id));
  if (!item) return res.status(404).json({ error: 'Item not found' });
  res.json(item);
});

app.get('/api/dashboard', (_req: Request, res: Response) => {
  const sales = todaySalesTotal();
  const credit = duesByCustomer();
  const creditTotal = credit.reduce((s, c) => s + c.total, 0);
  res.json({
    todaySales: sales,
    lowStock: lowStockItems(),
    creditOutstanding: { total: creditTotal, byCustomer: credit },
    pendingOrders: listOrders().filter((o) => o.status === 'draft'),
    recentSales: listSales(8),
  });
});

app.get('/api/ledger', (_req: Request, res: Response) => {
  res.json({ sales: listSales(50), credit: listCredit(), dues: duesByCustomer() });
});

app.get('/api/orders', (_req: Request, res: Response) => {
  res.json(listOrders());
});

app.post('/api/command', async (req: Request, res: Response) => {
  const transcript = String(req.body?.transcript || '').trim();
  if (!transcript) return res.status(400).json({ error: 'transcript is required' });

  // 1) Try Gemini when a key is configured; 2) fall back to the local parser.
  let source: 'gemini' | 'local' = 'local';
  let parsed = parseCommand(transcript);
  const g = await geminiParse(transcript);
  if (g) {
    const item = g.item_id ? getItem(g.item_id) : undefined;
    if (g.intent !== 'unknown' && (g.intent !== 'stock' || item)) {
      source = 'gemini';
      parsed = {
        intent: g.intent,
        lang: g.lang || parsed.lang,
        item,
        qty: g.qty ?? undefined,
        amount: g.amount ?? undefined,
        customer: g.customer ?? undefined,
        reply: '',
        confidence: 0.95,
      };
    }
  }

  const lang = parsed.lang;
  try {
    switch (parsed.intent) {
      case 'stock': {
        if (!parsed.item) return res.json({ intent: 'stock', reply: helpReply(lang), lang, source });
        return res.json({ intent: 'stock', reply: parsed.reply, lang, source, item: parsed.item });
      }
      case 'sale': {
        if (!parsed.item) return res.json({ intent: 'sale', reply: helpReply(lang), lang, source });
        const qty = parsed.qty ?? 1;
        if (qty > parsed.item.stock) {
          const reply =
            lang === 'te'
              ? `${parsed.item.name} stock lo ${parsed.item.stock} ${parsed.item.unit} matrame undi, ${qty} ${parsed.item.unit} ammalemu.`
              : lang === 'hi'
                ? `${parsed.item.name} stock me sirf ${parsed.item.stock} ${parsed.item.unit} hai, ${qty} nahi bech sakte.`
                : `Only ${parsed.item.stock} ${parsed.item.unit} of ${parsed.item.name} in stock — can't sell ${qty}.`;
          return res.json({ intent: 'sale', reply, lang, source, item: parsed.item });
        }
        const sale = recordSale(parsed.item.id, qty);
        const reply =
          lang === 'te'
            ? `${parsed.item.name} ${qty} ${parsed.item.unit} sale chesanu — ${inr(sale.amount)}. Stock ippudu ${parsed.item.stock - qty} ${parsed.item.unit}.`
            : lang === 'hi'
              ? `${parsed.item.name} ${qty} ${parsed.item.unit} becha — ${inr(sale.amount)}. Stock ab ${parsed.item.stock - qty} ${parsed.item.unit}.`
              : `Sold ${qty} ${parsed.item.unit} of ${parsed.item.name} for ${inr(sale.amount)}. Stock now ${parsed.item.stock - qty} ${parsed.item.unit}.`;
        return res.json({ intent: 'sale', reply, lang, source, sale });
      }
      case 'credit': {
        const amount = parsed.amount;
        if (!amount) return res.json({ intent: 'credit', reply: helpReply(lang), lang, source });
        const customer = parsed.customer || 'Customer';
        const entry = recordCredit(customer, amount);
        const reply =
          lang === 'te'
            ? `${customer} ki ${inr(amount)} udhar raasanu.`
            : lang === 'hi'
              ? `${customer} ko ${inr(amount)} udhar likh diya.`
              : `Logged ${inr(amount)} credit for ${customer}.`;
        return res.json({ intent: 'credit', reply, lang, source, entry });
      }
      case 'dues': {
        const dues = duesByCustomer();
        const total = dues.reduce((s, d) => s + d.total, 0);
        let reply: string;
        if (dues.length === 0) {
          reply = lang === 'te' ? 'Evaru bokki leru.' : lang === 'hi' ? 'Kisi ka udhar baaki nahi hai.' : 'Nobody owes anything right now.';
        } else {
          const lines = dues.map((d) => `${d.customer} ${inr(d.total)}`).join(', ');
          reply =
            lang === 'te'
              ? `Bokki: ${lines}. Total ${inr(total)}.`
              : lang === 'hi'
                ? `Udhar baaki: ${lines}. Total ${inr(total)}.`
                : `Outstanding: ${lines}. Total ${inr(total)}.`;
        }
        return res.json({ intent: 'dues', reply, lang, source, dues, total });
      }
      case 'order': {
        const low = lowStockItems();
        const targets = parsed.item ? [parsed.item] : low;
        if (targets.length === 0) {
          return res.json({ intent: 'order', reply: orderDraftReply(lang, []), lang, source, order: null });
        }
        const supplier = targets[0].supplier;
        const orderItems = targets.map((i) => ({
          item_id: i.id,
          name: i.name,
          qty: Math.max(i.reorder_level * 2 - i.stock, i.reorder_level),
          unit: i.unit,
        }));
        const order = createOrder(supplier, orderItems, 'draft');
        const reply =
          lang === 'te'
            ? `Order draft ready: ${orderItems.map((i) => `${i.name} ${i.qty} ${i.unit}`).join(', ')} — supplier ${supplier}. Confirm cheyyala?`
            : lang === 'hi'
              ? `Order draft taiyaar: ${orderItems.map((i) => `${i.name} ${i.qty} ${i.unit}`).join(', ')} — supplier ${supplier}. Confirm karun?`
              : `Order draft ready: ${orderItems.map((i) => `${i.name} ${i.qty} ${i.unit}`).join(', ')} — supplier ${supplier}. Shall I confirm it?`;
        return res.json({ intent: 'order', reply, lang, source, order });
      }
      default: {
        return res.json({ intent: parsed.intent, reply: parsed.reply || helpReply(lang), lang, source });
      }
    }
  } catch (err) {
    console.error('command failed', err);
    return res.status(500).json({ error: 'Command failed', reply: helpReply(lang), lang, source });
  }
});

app.post('/api/orders', (req: Request, res: Response) => {
  const low = lowStockItems();
  if (low.length === 0) return res.status(400).json({ error: 'No low-stock items to order' });
  const supplier = String(req.body?.supplier || low[0].supplier);
  const items = low.map((i) => ({
    item_id: i.id,
    name: i.name,
    qty: Math.max(i.reorder_level * 2 - i.stock, i.reorder_level),
    unit: i.unit,
  }));
  const order = createOrder(supplier, items, 'draft');
  res.json(order);
});

app.post('/api/orders/:id/confirm', (req: Request, res: Response) => {
  const id = Number(req.params.id);
  setOrderStatus(id, 'confirmed');
  res.json({ id, status: 'confirmed' });
});

app.post('/api/credit/:id/settle', (req: Request, res: Response) => {
  const id = Number(req.params.id);
  setCreditSettled(id, 1);
  res.json({ id, settled: 1 });
});

// Serve the built client (single deployment) when present.
const clientDist = join(__dirname, '..', '..', 'client', 'dist');
if (existsSync(join(clientDist, 'index.html'))) {
  app.use(express.static(clientDist));
  app.get(/^\/(?!api).*/, (_req: Request, res: Response) => {
    res.sendFile(join(clientDist, 'index.html'));
  });
  console.log('Serving client from', clientDist);
} else {
  app.get('/', (_req: Request, res: Response) => {
    res.json({ ok: true, message: 'DukaanVoice API — client not built yet. Run the client build.' });
  });
}

app.listen(PORT, () => {
  console.log(`DukaanVoice server listening on port ${PORT} (gemini: ${Boolean(process.env.GEMINI_API_KEY)})`);
});
