// Deterministic multilingual intent parser for DukaanVoice.
// Handles Romanized Telugu / Hindi / English, code-switched, with a typed
// fallback. Used when GEMINI_API_KEY is absent or the Gemini call fails.
// Gemini (when configured) returns the same structured action shape.
import { listItems, type Item } from './db.js';

export type Lang = 'te' | 'hi' | 'en';
export type Intent = 'stock' | 'sale' | 'credit' | 'dues' | 'order' | 'help' | 'unknown';

export interface ParsedCommand {
  intent: Intent;
  lang: Lang;
  item?: Item;
  qty?: number;
  amount?: number;
  customer?: string;
  supplier?: string;
  reply: string;
  confidence: number;
}

const TE_MARKERS = [
  'aipoyindi', 'undha', 'unna', 'undhi', 'entha', 'raayi', 'rayi', 'bokki', 'baki',
  'cheppu', 'evaru', 'challa', 'konchem', 'ipoyindi', 'aipoindi', 'undaa', 'em', 'emi',
  'kavali', 'teeskunnadu', 'teeskondi', 'dabbulu', 'iyyandi', 'iyyali', 'ammuthunna',
  'ammaru', 'biyyam', 'pappu', 'nune', 'pindi', 'uppu', 'paalu', 'gudlu', 'karam',
  'pasupu', 'ullipayalu', 'sabbu', 'saruku', 'sarukulu', 'vundi', 'vundha', 'ledu',
];
const HI_MARKERS = [
  'kitna', 'kitne', 'hai', 'udhar', 'batao', 'bataiye', 'kya', 'chahiye', 'kaisa',
  'liye', 'diya', 'dena', 'baki', 'paise', 'rupay', 'rupaye', 'kaun', 'kisko',
  'kharida', 'becha', 'karo', 'bata',
];
const KNOWN_CUSTOMERS = ['ramesh', 'suresh', 'lakshmi', 'anil', 'ravi', 'priya', 'kumar', 'venkat', 'sita', 'geeta', 'mohan', 'raju'];

const NUMBER_WORDS: Record<string, number> = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, fifteen: 15, twenty: 20, thirty: 30, forty: 40, fifty: 50,
  okati: 1, rendu: 2, moodu: 3, nalugu: 4, aidu: 5, padhi: 10, iruvai: 20,
  ek: 1, do: 2, teen: 3, chaar: 4, paanch: 5, dus: 10, bees: 20,
};

function norm(text: string): string {
  return text
    .toLowerCase()
    .replace(/[₹$]/g, ' rs ')
    .replace(/[.,!?;:()"']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function detectLang(t: string): Lang {
  const words = t.split(' ');
  let te = 0;
  let hi = 0;
  for (const w of words) {
    if (TE_MARKERS.includes(w)) te += 1;
    if (HI_MARKERS.includes(w)) hi += 1;
  }
  if (/[\u0c00-\u0c7f]/.test(t)) return 'te';
  if (/[\u0900-\u097f]/.test(t)) return 'hi';
  if (te > 0 && te >= hi) return 'te';
  if (hi > 0) return 'hi';
  return 'en';
}

function findItem(t: string): Item | undefined {
  const items = listItems();
  let best: Item | undefined;
  let bestLen = 0;
  for (const item of items) {
    const aliases: string[] = JSON.parse(item.aliases) as string[];
    const candidates = [item.name.toLowerCase(), item.name_te, item.name_hi, ...aliases];
    for (const alias of candidates) {
      const a = alias.toLowerCase().trim();
      if (!a) continue;
      // Word-boundary-ish match: alias appears as its own words in the text.
      const padded = ` ${t} `;
      if (padded.includes(` ${a} `) && a.length > bestLen) {
        best = item;
        bestLen = a.length;
      }
    }
  }
  return best;
}

function extractAmount(t: string): number | undefined {
  const m = t.match(/(?:rs\.?|rupees?|rupay|rupaye)?\s*(\d[\d,]*\.?\d*)\s*(?:rs\.?|rupees?|rupay|rupaye)?/);
  if (m) {
    const n = Number(m[1].replace(/,/g, ''));
    if (!Number.isNaN(n) && n > 0) return n;
  }
  return undefined;
}

function extractQty(t: string): number | undefined {
  // "20 kg", "2 packets", "5 kg rice" — a number next to a unit word.
  const m = t.match(/(\d+(?:\.\d+)?)\s*(kg|kgs|g|gm|grams?|litre|litres|l|liter|liters|pack|packs|packet|packets|piece|pieces|dozen|dozens)/);
  if (m) return Number(m[1]);
  // Bare number word.
  for (const w of t.split(' ')) {
    if (NUMBER_WORDS[w] !== undefined) return NUMBER_WORDS[w];
  }
  // Any standalone number that is not the amount.
  const nums = [...t.matchAll(/(\d+(?:\.\d+)?)/g)].map((x) => Number(x[1]));
  if (nums.length === 1) return nums[0];
  return undefined;
}

function extractCustomer(t: string): string | undefined {
  const words = t.split(' ');
  for (const w of words) {
    if (KNOWN_CUSTOMERS.includes(w)) return w.charAt(0).toUpperCase() + w.slice(1);
  }
  // Word right before "udhar"/"credit"/"ki"/"ko" often is the name.
  const m = t.match(/\b([a-z]{3,})\s+(?:ki|ko|ke|udhar|credit)\b/);
  if (m && !['rs', 'rupees', 'amount', 'the', 'kiya'].includes(m[1])) {
    return m[1].charAt(0).toUpperCase() + m[1].slice(1);
  }
  return undefined;
}

function inr(n: number): string {
  return `₹${Math.round(n).toLocaleString('en-IN')}`;
}

function stockReply(item: Item, lang: Lang): string {
  const low = item.stock < item.reorder_level;
  const warnEn = low
    ? ` Warning: this is below the reorder level of ${item.reorder_level} ${item.unit}.`
    : '';
  const warnTe = low ? ` Warning: idi reorder level ${item.reorder_level} ${item.unit} kanna takkuva undi.` : '';
  const warnHi = low ? ` Warning: ye reorder level ${item.reorder_level} ${item.unit} se kam hai.` : '';
  if (lang === 'te') {
    return `${item.name} (${item.name_te}): ${item.stock} ${item.unit} undi.${warnTe}`;
  }
  if (lang === 'hi') {
    return `${item.name}: ${item.stock} ${item.unit} hai.${warnHi}`;
  }
  return `${item.name}: ${item.stock} ${item.unit} in stock.${warnEn}`;
}

export function helpReply(lang: Lang): string {
  if (lang === 'te') {
    return 'Nenu cheppagalanu: stock adagandi ("Biyyam entha undi?"), sale raayandi, udhar raayandi ("Ramesh ki Rs. 500 udhar"), leda bokki adagandi ("Evaru entha bokki?").';
  }
  if (lang === 'hi') {
    return 'Aap mujhse pooch sakte hain: stock ("Chawal kitna hai?"), sale likhna, udhar likhna ("Ramesh ko Rs. 500 udhar"), ya baaki poochna ("Kaun kitna baki hai?").';
  }
  return 'You can ask me: stock ("How much rice is left?"), log a sale, log credit ("Ramesh Rs. 500 udhar"), or ask dues ("Who owes how much?").';
}

export function parseCommand(raw: string): ParsedCommand {
  const t = norm(raw);
  const lang = detectLang(t);
  if (!t) {
    return { intent: 'help', lang, reply: helpReply(lang), confidence: 1 };
  }

  const item = findItem(t);
  const amount = extractAmount(t);
  const qty = extractQty(t);

  const has = (...words: string[]) => words.some((w) => ` ${t} `.includes(` ${w} `));

  // Dues query: "evaru entha bokki", "who owes", "dues", "bokki" without an amount.
  if (
    has('bokki', 'baki', 'dues', 'owe', 'owes', 'owing', 'udhar list', 'baki list') ||
    (has('evaru', 'who') && has('entha', 'kitna', 'how', 'much', 'bokki', 'baki'))
  ) {
    if (!amount) {
      return { intent: 'dues', lang, reply: '', confidence: 0.9 };
    }
  }

  // Credit log: an amount + udhar/credit language, or a known customer + amount.
  const customer = extractCustomer(t);
  if (amount !== undefined && (has('udhar', 'credit', 'bokki', 'baki') || customer)) {
    return {
      intent: 'credit',
      lang,
      amount,
      customer: customer || 'Customer',
      reply: '',
      confidence: 0.85,
    };
  }

  // Supplier order: "order" + item/supplier, or "low stock" order.
  if (has('order', 'order cheyyi', 'order karo', 'mangipistava', 'restock')) {
    return { intent: 'order', lang, item, reply: '', confidence: 0.85 };
  }

  // Sale: an explicit sale verb + item. ("Rice 20 kg" alone is a stock question.)
  if (item && has('sold', 'sale', 'ammuthunna', 'ammaru', 'becha', 'bikri', 'konnaru', 'konna', 'sale chesanu')) {
    const q = qty ?? 1;
    return { intent: 'sale', lang, item, qty: q, reply: '', confidence: 0.8 };
  }

  // Stock check: an item is named.
  if (item) {
    return { intent: 'stock', lang, item, reply: stockReply(item, lang), confidence: 0.9 };
  }

  // Greetings / help.
  if (has('hi', 'hello', 'namaste', 'namaskaram', 'help', 'em cheyyav', 'kya kar sakte', 'what can you do')) {
    return { intent: 'help', lang, reply: helpReply(lang), confidence: 1 };
  }

  return {
    intent: 'unknown',
    lang,
    reply:
      lang === 'te'
        ? 'Ardham kaledu. Stock, sale, udhar, leda bokki ani adagandi.'
        : lang === 'hi'
          ? 'Samajh nahi aaya. Stock, sale, udhar ya baaki poochiye.'
          : "I didn't catch that. Try asking about stock, a sale, credit, or dues.",
    confidence: 0.5,
  };
}
