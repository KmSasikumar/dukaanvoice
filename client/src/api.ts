export interface Item {
  id: number;
  name: string;
  name_te: string;
  name_hi: string;
  unit: string;
  price: number;
  stock: number;
  reorder_level: number;
  supplier: string;
}

export interface Dashboard {
  todaySales: { total: number; count: number };
  lowStock: Item[];
  creditOutstanding: { total: number; byCustomer: Array<{ customer: string; total: number; entries: number }> };
  pendingOrders: Order[];
  recentSales: Array<{ id: number; item_name: string; qty: number; amount: number; at: string }>;
}

export interface Ledger {
  sales: Array<{ id: number; item_name: string; qty: number; amount: number; at: string }>;
  credit: Array<{ id: number; customer: string; amount: number; at: string; settled: number }>;
  dues: Array<{ customer: string; total: number; entries: number }>;
}

export interface Order {
  id: number;
  supplier: string;
  items_json: string;
  status: string;
  at: string;
}

export interface CommandResult {
  intent: string;
  reply: string;
  lang: string;
  source: 'gemini' | 'local';
  item?: Item;
  sale?: { id: number; item_name: string; qty: number; amount: number };
  entry?: { id: number; customer: string; amount: number };
  dues?: Array<{ customer: string; total: number }>;
  total?: number;
  order?: Order | null;
}

async function req<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, { headers: { 'Content-Type': 'application/json' }, ...init });
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return res.json() as Promise<T>;
}

export const api = {
  health: () => req<{ ok: boolean; gemini: boolean }>('/api/health'),
  inventory: () => req<Item[]>('/api/inventory'),
  dashboard: () => req<Dashboard>('/api/dashboard'),
  ledger: () => req<Ledger>('/api/ledger'),
  orders: () => req<Order[]>('/api/orders'),
  command: (transcript: string) =>
    req<CommandResult>('/api/command', { method: 'POST', body: JSON.stringify({ transcript }) }),
  draftOrder: () => req<Order>('/api/orders', { method: 'POST', body: JSON.stringify({}) }),
  confirmOrder: (id: number) => req<{ id: number; status: string }>(`/api/orders/${id}/confirm`, { method: 'POST' }),
  settleCredit: (id: number) => req<{ id: number; settled: number }>(`/api/credit/${id}/settle`, { method: 'POST' }),
};

export function inr(n: number): string {
  return `₹${Math.round(n).toLocaleString('en-IN')}`;
}
