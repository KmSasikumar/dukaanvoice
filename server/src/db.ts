import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DB_PATH = process.env.DB_PATH || join(__dirname, '..', 'data', 'shop.db');

mkdirSync(dirname(DB_PATH), { recursive: true });

export const db = new DatabaseSync(DB_PATH);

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
  aliases: string; // JSON array of match strings
}

export interface Sale {
  id: number;
  item_id: number;
  item_name: string;
  qty: number;
  amount: number;
  at: string;
}

export interface CreditEntry {
  id: number;
  customer: string;
  amount: number;
  at: string;
  settled: number;
}

export interface Order {
  id: number;
  supplier: string;
  items_json: string;
  status: string;
  at: string;
}

export function initDb(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS items (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      name_te TEXT NOT NULL,
      name_hi TEXT NOT NULL,
      unit TEXT NOT NULL,
      price REAL NOT NULL,
      stock REAL NOT NULL,
      reorder_level REAL NOT NULL,
      supplier TEXT NOT NULL,
      aliases TEXT NOT NULL DEFAULT '[]'
    );
    CREATE TABLE IF NOT EXISTS sales (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      item_id INTEGER NOT NULL,
      qty REAL NOT NULL,
      amount REAL NOT NULL,
      at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS credit (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer TEXT NOT NULL,
      amount REAL NOT NULL,
      at TEXT NOT NULL DEFAULT (datetime('now')),
      settled INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      supplier TEXT NOT NULL,
      items_json TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'draft',
      at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
  seedIfEmpty();
}

const SEED_ITEMS: Array<Omit<Item, 'id'>> = [
  { name: 'Rice', name_te: 'బియ్యం', name_hi: 'चावल', unit: 'kg', price: 58, stock: 120, reorder_level: 50, supplier: 'Sri Sai Traders, Kodur', aliases: '["rice","biyyam","biyyamu","chawal","chaval","biyyam kg"]' },
  { name: 'Toor Dal', name_te: 'కందిపప్పు', name_hi: 'अरहर दाल', unit: 'kg', price: 168, stock: 40, reorder_level: 20, supplier: 'Sri Sai Traders, Kodur', aliases: '["toor dal","dal","kandi pappu","kandipappu","arhar","arhar dal","pappu"]' },
  { name: 'Sugar', name_te: 'పంచదార', name_hi: 'चीनी', unit: 'kg', price: 45, stock: 60, reorder_level: 25, supplier: 'Annapurna Agencies, Tirupati', aliases: '["sugar","panchadara","cheeni","chini","shakkar"]' },
  { name: 'Groundnut Oil', name_te: 'పల్లి నూనె', name_hi: 'मूंगफली तेल', unit: 'litre', price: 180, stock: 25, reorder_level: 10, supplier: 'Sri Sai Traders, Kodur', aliases: '["groundnut oil","oil","palli nune","pallinune","moongphali tel","nune","tel","ground nut oil"]' },
  { name: 'Wheat Flour', name_te: 'గోధుమ పిండి', name_hi: 'गेहूं आटा', unit: 'kg', price: 52, stock: 45, reorder_level: 20, supplier: 'Kodur Wholesale Mart', aliases: '["wheat flour","flour","godhuma pindi","godhumapindi","atta","pindi"]' },
  { name: 'Salt', name_te: 'ఉప్పు', name_hi: 'नमक', unit: 'kg', price: 28, stock: 80, reorder_level: 30, supplier: 'Kodur Wholesale Mart', aliases: '["salt","uppu","namak"]' },
  { name: 'Tea Powder', name_te: 'టీ పొడి', name_hi: 'चाय पत्ती', unit: 'pack', price: 140, stock: 30, reorder_level: 12, supplier: 'Annapurna Agencies, Tirupati', aliases: '["tea","tea powder","chai","chay","tea patti"]' },
  { name: 'Coffee Powder', name_te: 'కాఫీ పొడి', name_hi: 'कॉफ़ी', unit: 'pack', price: 85, stock: 6, reorder_level: 8, supplier: 'Annapurna Agencies, Tirupati', aliases: '["coffee","coffee powder","kafi"]' },
  { name: 'Biscuits', name_te: 'బిస్కెట్లు', name_hi: 'बिस्कुट', unit: 'pack', price: 35, stock: 50, reorder_level: 20, supplier: 'Kodur Wholesale Mart', aliases: '["biscuits","biscuit","bisket","bisketlu"]' },
  { name: 'Bath Soap', name_te: 'సబ్బు', name_hi: 'साबुन', unit: 'piece', price: 42, stock: 70, reorder_level: 25, supplier: 'Annapurna Agencies, Tirupati', aliases: '["soap","bath soap","sabbu","sabb","sabu"]' },
  { name: 'Shampoo Sachet', name_te: 'షాంపూ', name_hi: 'शैम्पू', unit: 'piece', price: 5, stock: 200, reorder_level: 100, supplier: 'Kodur Wholesale Mart', aliases: '["shampoo","shampoo sachet","sachet"]' },
  { name: 'Detergent Powder', name_te: 'డిటర్జెంట్', name_hi: 'डिटर्जेंट', unit: 'kg', price: 118, stock: 35, reorder_level: 15, supplier: 'Sri Sai Traders, Kodur', aliases: '["detergent","detergent powder","washing powder","surf"]' },
  { name: 'Onions', name_te: 'ఉల్లిపాయలు', name_hi: 'प्याज़', unit: 'kg', price: 32, stock: 55, reorder_level: 20, supplier: 'Kodur Wholesale Mart', aliases: '["onions","onion","ullipayalu","ullipaya","pyaz","pyaaz"]' },
  { name: 'Potatoes', name_te: 'బంగాళదుంపలు', name_hi: 'आलू', unit: 'kg', price: 28, stock: 48, reorder_level: 20, supplier: 'Kodur Wholesale Mart', aliases: '["potatoes","potato","bangaladumpalu","alu","aloo"]' },
  { name: 'Turmeric Powder', name_te: 'పసుపు', name_hi: 'हल्दी', unit: 'pack', price: 28, stock: 40, reorder_level: 15, supplier: 'Sri Sai Traders, Kodur', aliases: '["turmeric","turmeric powder","pasupu","haldi"]' },
  { name: 'Red Chilli Powder', name_te: 'కారం', name_hi: 'लाल मिर्च', unit: 'pack', price: 32, stock: 7, reorder_level: 10, supplier: 'Sri Sai Traders, Kodur', aliases: '["chilli powder","chilli","red chilli","karam","mirchi","lal mirch"]' },
  { name: 'Milk', name_te: 'పాలు', name_hi: 'दूध', unit: 'litre', price: 52, stock: 30, reorder_level: 15, supplier: 'Kodur Wholesale Mart', aliases: '["milk","paalu","doodh"]' },
  { name: 'Eggs', name_te: 'గుడ్లు', name_hi: 'अंडे', unit: 'dozen', price: 78, stock: 24, reorder_level: 10, supplier: 'Kodur Wholesale Mart', aliases: '["eggs","egg","gudlu","ande"]' },
];

// Fictional demo customers — not real people.
const SEED_CREDIT: Array<{ customer: string; amount: number }> = [
  { customer: 'Ramesh', amount: 500 },
  { customer: 'Suresh', amount: 1200 },
  { customer: 'Lakshmi', amount: 350 },
  { customer: 'Anil', amount: 800 },
];

function seedIfEmpty(): void {
  const count = db.prepare('SELECT COUNT(*) AS c FROM items').get() as { c: number };
  if (count.c > 0) return;
  const ins = db.prepare(
    'INSERT INTO items (name, name_te, name_hi, unit, price, stock, reorder_level, supplier, aliases) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
  );
  for (const it of SEED_ITEMS) {
    ins.run(it.name, it.name_te, it.name_hi, it.unit, it.price, it.stock, it.reorder_level, it.supplier, it.aliases);
  }
  const insCredit = db.prepare('INSERT INTO credit (customer, amount) VALUES (?, ?)');
  for (const c of SEED_CREDIT) insCredit.run(c.customer, c.amount);
  const insSale = db.prepare('INSERT INTO sales (item_id, qty, amount) VALUES (?, ?, ?)');
  // A few demo sales from earlier today (fictional).
  insSale.run(1, 10, 580);
  insSale.run(3, 5, 225);
  insSale.run(10, 4, 168);
  insSale.run(13, 8, 256);
}

export function listItems(): Item[] {
  return db.prepare('SELECT * FROM items ORDER BY name').all() as unknown as Item[];
}

export function getItem(id: number): Item | undefined {
  return db.prepare('SELECT * FROM items WHERE id = ?').get(id) as Item | undefined;
}

export function listSales(limit = 50): Sale[] {
  return db
    .prepare(
      `SELECT s.id, s.item_id, i.name AS item_name, s.qty, s.amount, s.at
       FROM sales s JOIN items i ON i.id = s.item_id ORDER BY s.id DESC LIMIT ?`,
    )
    .all(limit) as unknown as Sale[];
}

export function listCredit(): CreditEntry[] {
  return db.prepare('SELECT * FROM credit ORDER BY id DESC').all() as unknown as CreditEntry[];
}

export function duesByCustomer(): Array<{ customer: string; total: number; entries: number }> {
  return db
    .prepare(
      `SELECT customer, SUM(amount) AS total, COUNT(*) AS entries
       FROM credit WHERE settled = 0 GROUP BY customer ORDER BY total DESC`,
    )
    .all() as Array<{ customer: string; total: number; entries: number }>;
}

export function listOrders(): Order[] {
  return db.prepare('SELECT * FROM orders ORDER BY id DESC').all() as unknown as Order[];
}

export function lowStockItems(): Item[] {
  return db.prepare('SELECT * FROM items WHERE stock < reorder_level ORDER BY stock').all() as unknown as Item[];
}

export function todaySalesTotal(): { total: number; count: number } {
  const row = db
    .prepare(`SELECT COALESCE(SUM(amount), 0) AS total, COUNT(*) AS count FROM sales WHERE date(at) = date('now')`)
    .get() as { total: number; count: number };
  return row;
}

export function recordSale(itemId: number, qty: number): Sale {
  const item = getItem(itemId);
  if (!item) throw new Error('Item not found');
  const amount = Math.round(qty * item.price * 100) / 100;
  const info = db.prepare('INSERT INTO sales (item_id, qty, amount) VALUES (?, ?, ?)').run(itemId, qty, amount);
  db.prepare('UPDATE items SET stock = stock - ? WHERE id = ?').run(qty, itemId);
  return { id: Number(info.lastInsertRowid), item_id: itemId, item_name: item.name, qty, amount, at: new Date().toISOString() };
}

export function recordCredit(customer: string, amount: number): CreditEntry {
  const info = db.prepare('INSERT INTO credit (customer, amount) VALUES (?, ?)').run(customer, amount);
  return { id: Number(info.lastInsertRowid), customer, amount, at: new Date().toISOString(), settled: 0 };
}

export function createOrder(supplier: string, items: Array<{ item_id: number; name: string; qty: number; unit: string }>, status = 'draft'): Order {
  const info = db
    .prepare('INSERT INTO orders (supplier, items_json, status) VALUES (?, ?, ?)')
    .run(supplier, JSON.stringify(items), status);
  return { id: Number(info.lastInsertRowid), supplier, items_json: JSON.stringify(items), status, at: new Date().toISOString() };
}

export function setOrderStatus(id: number, status: string): void {
  db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, id);
}

export function setCreditSettled(id: number, settled: number): void {
  db.prepare('UPDATE credit SET settled = ? WHERE id = ?').run(settled, id);
}
