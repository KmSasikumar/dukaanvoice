// Gemini 2.5 Flash intent extraction — optional layer.
// The backend works fully without it (deterministic parser fallback).
// Key is read from the GEMINI_API_KEY environment variable ONLY — never
// from code, files, or request bodies.
import { listItems } from './db.js';
import type { Intent, Lang } from './parser.js';

export interface GeminiAction {
  intent: Intent;
  item_id?: number;
  qty?: number;
  amount?: number;
  customer?: string;
  lang?: Lang;
}

const MODEL = 'gemini-2.5-flash';
const ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

export async function geminiParse(transcript: string): Promise<GeminiAction | null> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;
  const items = listItems()
    .map((i) => `${i.id}:${i.name} (${i.name_te}/${i.name_hi}, ${i.unit}, Rs.${i.price})`)
    .join('; ');
  const prompt = `You are the intent extractor for DukaanVoice, a voice-first kirana shop assistant.
The shop owner speaks in Telugu, Hindi or English, often mixed (Romanized Telugu/Hindi is common).
Catalog: ${items}
Transcript: "${transcript}"
Return ONLY this JSON object, no other text:
{"intent": one of stock|sale|credit|dues|order|help|unknown,
 "item_id": number or null, "qty": number or null, "amount": number or null,
 "customer": string or null, "lang": one of te|hi|en}
Rules: stock = asking how much of an item is left; sale = the owner sold an item (qty from the transcript, default 1);
credit = logging money a customer owes (amount in rupees, customer name from the transcript);
dues = asking who owes how much; order = asking to order/restock an item or low-stock items;
help = greeting or asking what you can do. If unsure, use "unknown".`;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 9000);
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: 'application/json', temperature: 0.1, maxOutputTokens: 300 },
      }),
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) return null;
    const parsed = JSON.parse(text) as GeminiAction;
    if (!parsed || typeof parsed.intent !== 'string') return null;
    return parsed;
  } catch {
    return null;
  }
}
