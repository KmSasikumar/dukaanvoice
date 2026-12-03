export type UiLang = 'en' | 'te' | 'hi';

export const UI_LANGS: Array<{ code: UiLang; label: string; speech: string }> = [
  { code: 'en', label: 'English', speech: 'en-IN' },
  { code: 'te', label: 'తెలుగు', speech: 'te-IN' },
  { code: 'hi', label: 'हिन्दी', speech: 'hi-IN' },
];

const STRINGS: Record<string, Record<UiLang, string>> = {
  tagline: {
    en: 'Voice-first assistant for your kirana shop — just speak.',
    te: 'మీ కిరాణా షాప్ కోసం వాయిస్ అసిస్టెంట్ — చెప్పండి, చాలు.',
    hi: 'आपकी किराना दुकान के लिए वॉयस असिस्टेंट — बस बोलिए।',
  },
  todaySales: { en: "Today's Sales", te: 'ఈరోజు అమ్మకాలు', hi: 'आज की बिक्री' },
  outstandingCredit: { en: 'Outstanding Credit', te: 'రావాల్సిన ఉద్దెర', hi: 'बाकी उधार' },
  lowStock: { en: 'Low Stock', te: 'తక్కువ స్టాక్', hi: 'कम स्टॉक' },
  pendingOrders: { en: 'Pending Orders', te: 'పెండింగ్ ఆర్డర్లు', hi: 'बाकी ऑर्डर' },
  talkToShop: { en: 'Talk to your shop', te: 'మీ షాప్‌తో మాట్లాడండి', hi: 'अपनी दुकान से बात करें' },
  tapMic: { en: 'Tap the mic and speak', te: 'మైక్ నొక్కి మాట్లాడండి', hi: 'माइक दबाकर बोलिए' },
  listening: { en: 'Listening…', te: 'వింటున్నాను…', hi: 'सुन रहा हूँ…' },
  typeInstead: { en: 'or type your command', te: 'లేదా టైప్ చేయండి', hi: 'या टाइप करें' },
  send: { en: 'Send', te: 'పంపండి', hi: 'भेजें' },
  trySaying: { en: 'Try saying', te: 'ఇలా అడగండి', hi: 'ऐसे पूछें' },
  stock: { en: 'Stock', te: 'స్టాక్', hi: 'स्टॉक' },
  price: { en: 'Price', te: 'ధర', hi: 'कीमत' },
  reorderAt: { en: 'Reorder at', te: 'రిఆర్డర్', hi: 'रीऑर्डर' },
  low: { en: 'LOW', te: 'తక్కువ', hi: 'कम' },
  draftOrder: { en: 'Draft supplier order', te: 'సప్లయర్ ఆర్డర్ రాయండి', hi: 'सप्लायर ऑर्डर बनाएँ' },
  confirm: { en: 'Confirm', te: 'కన్ఫర్మ్', hi: 'कन्फर्म करें' },
  confirmed: { en: 'Confirmed', te: 'కన్ఫర్మ్ అయింది', hi: 'कन्फर्म हो गया' },
  recentSales: { en: 'Recent Sales', te: 'ఇటీవలి అమ్మకాలు', hi: 'हाल की बिक्री' },
  creditLedger: { en: 'Credit Ledger', te: 'ఉద్దెర లెడ్జర్', hi: 'उधार खाता' },
  settle: { en: 'Settle', te: 'చెల్లించారు', hi: 'चुका दिया' },
  settled: { en: 'Settled', te: 'చెల్లించారు', hi: 'चुकाया गया' },
  owes: { en: 'owes', te: 'బాకీ', hi: 'बाकी' },
  noLowStock: { en: 'Everything is in stock.', te: 'అన్నీ స్టాక్‌లో ఉన్నాయి.', hi: 'सब कुछ स्टॉक में है।' },
  noOrders: { en: 'No pending orders.', te: 'పెండింగ్ ఆర్డర్లు లేవు.', hi: 'कोई बाकी ऑर्डर नहीं।' },
  demoNote: {
    en: 'Demo shop with fictional data — no real money moves. Voice understands Telugu, Hindi and English.',
    te: 'డెమో షాప్ — కల్పిత డేటా మాత్రమే. తెలుగు, హిందీ, ఇంగ్లీష్ అర్థం చేసుకుంటుంది.',
    hi: 'डेमो दुकान — काल्पनिक डेटा। तेलुगु, हिंदी और अंग्रेज़ी समझता है।',
  },
};

export function t(key: string, lang: UiLang): string {
  return STRINGS[key]?.[lang] ?? STRINGS[key]?.en ?? key;
}
