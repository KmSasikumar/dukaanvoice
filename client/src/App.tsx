import { useCallback, useEffect, useRef, useState } from 'react';
import { api, inr, type CommandResult, type Dashboard, type Item, type Ledger, type Order } from './api';
import { t, UI_LANGS, type UiLang } from './i18n';
import './index.css';

declare global {
  interface Window {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  }
}

interface SpeechRecognitionResultLike extends Array<{ transcript: string }> {
  isFinal: boolean;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((e: { results: ArrayLike<SpeechRecognitionResultLike> }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
}

const EXAMPLES: Record<UiLang, string[]> = {
  en: ['How much rice is left?', 'Ramesh Rs. 500 udhar', 'Who owes how much?', 'Order low stock items'],
  te: ['Biyyam entha undi?', 'Ramesh ki Rs. 500 udhar raayi', 'Evaru entha bokki?', 'Low stock order cheyyi'],
  hi: ['Chawal kitna hai?', 'Ramesh ko Rs. 500 udhar', 'Kaun kitna baki hai?', 'Low stock order karo'],
};

function speak(text: string, lang: UiLang): void {
  try {
    const synth = window.speechSynthesis;
    if (!synth) return;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = UI_LANGS.find((l) => l.code === lang)?.speech || 'en-IN';
    synth.speak(u);
  } catch {
    // Speech output is a nicety; never break the app.
  }
}

export default function App() {
  const [uiLang, setUiLang] = useState<UiLang>('en');
  const [dash, setDash] = useState<Dashboard | null>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [ledger, setLedger] = useState<Ledger | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [geminiOn, setGeminiOn] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [typed, setTyped] = useState('');
  const [listening, setListening] = useState(false);
  const [busy, setBusy] = useState(false);
  const [last, setLast] = useState<CommandResult | null>(null);
  const [error, setError] = useState('');
  const recogRef = useRef<SpeechRecognitionLike | null>(null);

  const refresh = useCallback(async () => {
    try {
      const [d, inv, led, ord, health] = await Promise.all([
        api.dashboard(),
        api.inventory(),
        api.ledger(),
        api.orders(),
        api.health(),
      ]);
      setDash(d);
      setItems(inv);
      setLedger(led);
      setOrders(ord);
      setGeminiOn(health.gemini);
    } catch (e) {
      setError('Could not reach the shop server. Is the backend running?');
      console.error(e);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const sendCommand = useCallback(
    async (text: string) => {
      const cmd = text.trim();
      if (!cmd || busy) return;
      setBusy(true);
      setError('');
      try {
        const res = await api.command(cmd);
        setLast(res);
        setTranscript(cmd);
        speak(res.reply, (res.lang as UiLang) || uiLang);
        await refresh();
      } catch (e) {
        setError('That command failed — please try again.');
        console.error(e);
      } finally {
        setBusy(false);
      }
    },
    [busy, refresh, uiLang],
  );

  const startListening = () => {
    const Ctor = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Ctor) {
      setError('Voice input is not supported in this browser — type your command below instead.');
      return;
    }
    if (listening) {
      recogRef.current?.stop();
      return;
    }
    const rec = new Ctor();
    recogRef.current = rec;
    rec.lang = UI_LANGS.find((l) => l.code === uiLang)?.speech || 'en-IN';
    rec.interimResults = true;
    rec.continuous = false;
    rec.onresult = (e) => {
      const text = e.results[0][0].transcript;
      setTranscript(text);
      if (e.results[0].isFinal) {
        void sendCommand(text);
      }
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    setListening(true);
    try {
      rec.start();
    } catch {
      setListening(false);
    }
  };

  const draftOrder = async () => {
    setBusy(true);
    try {
      await api.draftOrder();
      await refresh();
    } catch (e) {
      setError('No low-stock items to order right now.');
      console.error(e);
    } finally {
      setBusy(false);
    }
  };

  const confirmOrder = async (id: number) => {
    await api.confirmOrder(id);
    await refresh();
  };

  const settle = async (id: number) => {
    await api.settleCredit(id);
    await refresh();
  };

  const speechSupported = Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);

  return (
    <div className="page">
      <header className="header">
        <div>
          <h1>🎙️ DukaanVoice</h1>
          <p className="tagline">{t('tagline', uiLang)}</p>
        </div>
        <div className="lang-toggle" role="group" aria-label="Language">
          {UI_LANGS.map((l) => (
            <button key={l.code} className={uiLang === l.code ? 'active' : ''} onClick={() => setUiLang(l.code)}>
              {l.label}
            </button>
          ))}
        </div>
      </header>

      {error && <div className="error">{error}</div>}

      <section className="voice-card">
        <h2>{t('talkToShop', uiLang)}</h2>
        <div className="mic-row">
          <button
            className={`mic ${listening ? 'listening' : ''}`}
            onClick={startListening}
            disabled={busy}
            aria-label="Speak"
          >
            {listening ? '⏹' : '🎤'}
          </button>
          <div className="mic-text">
            <strong>{listening ? t('listening', uiLang) : t('tapMic', uiLang)}</strong>
            {transcript && <p className="transcript">“{transcript}”</p>}
            {!speechSupported && <p className="hint">Voice input needs Chrome — the typed box below works everywhere.</p>}
          </div>
        </div>
        <form
          className="typed-row"
          onSubmit={(e) => {
            e.preventDefault();
            void sendCommand(typed);
            setTyped('');
          }}
        >
          <input
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            placeholder={t('typeInstead', uiLang)}
            aria-label="Type your command"
          />
          <button type="submit" disabled={busy || !typed.trim()}>
            {t('send', uiLang)}
          </button>
        </form>
        <div className="chips">
          <span>{t('trySaying', uiLang)}:</span>
          {EXAMPLES[uiLang].map((ex) => (
            <button key={ex} onClick={() => void sendCommand(ex)} disabled={busy}>
              {ex}
            </button>
          ))}
        </div>
        {last && (
          <div className="reply">
            <strong>🤖 {last.reply}</strong>
            <span className="source">
              {last.intent} · {last.source === 'gemini' ? 'Gemini 2.5 Flash' : 'on-device parser'}
            </span>
          </div>
        )}
      </section>

      <section className="cards">
        <div className="card">
          <h3>{t('todaySales', uiLang)}</h3>
          <p className="big">{dash ? inr(dash.todaySales.total) : '…'}</p>
          <p className="sub">{dash ? `${dash.todaySales.count} sales today` : ''}</p>
        </div>
        <div className="card">
          <h3>{t('outstandingCredit', uiLang)}</h3>
          <p className="big">{dash ? inr(dash.creditOutstanding.total) : '…'}</p>
          <p className="sub">
            {dash ? dash.creditOutstanding.byCustomer.map((c) => `${c.customer} ${inr(c.total)}`).join(' · ') : ''}
          </p>
        </div>
        <div className="card warn">
          <h3>{t('lowStock', uiLang)}</h3>
          <p className="big">{dash ? dash.lowStock.length : '…'}</p>
          <p className="sub">
            {dash
              ? dash.lowStock.length > 0
                ? dash.lowStock.map((i) => `${i.name} (${i.stock} ${i.unit})`).join(', ')
                : t('noLowStock', uiLang)
              : ''}
          </p>
          {dash && dash.lowStock.length > 0 && (
            <button className="btn" onClick={draftOrder} disabled={busy}>
              {t('draftOrder', uiLang)}
            </button>
          )}
        </div>
        <div className="card">
          <h3>{t('pendingOrders', uiLang)}</h3>
          <p className="big">{orders.filter((o) => o.status === 'draft').length}</p>
          <p className="sub">{orders.filter((o) => o.status === 'draft').length === 0 ? t('noOrders', uiLang) : ''}</p>
          {orders
            .filter((o) => o.status === 'draft')
            .map((o) => (
              <div key={o.id} className="order-line">
                <span>
                  #{o.id} · {o.supplier}
                </span>
                <button className="btn small" onClick={() => void confirmOrder(o.id)}>
                  {t('confirm', uiLang)}
                </button>
              </div>
            ))}
        </div>
      </section>

      <section className="panel">
        <h2>{t('stock', uiLang)}</h2>
        <table>
          <thead>
            <tr>
              <th>Item</th>
              <th>{t('price', uiLang)}</th>
              <th>{t('stock', uiLang)}</th>
              <th>{t('reorderAt', uiLang)}</th>
            </tr>
          </thead>
          <tbody>
            {items.map((i) => (
              <tr key={i.id} className={i.stock < i.reorder_level ? 'low-row' : ''}>
                <td>
                  <strong>{i.name}</strong> <span className="alt">{i.name_te} · {i.name_hi}</span>
                  {i.stock < i.reorder_level && <span className="badge">{t('low', uiLang)}</span>}
                </td>
                <td>{inr(i.price)}/{i.unit}</td>
                <td>
                  {i.stock} {i.unit}
                  <span className="bar">
                    <span style={{ width: `${Math.min(100, (i.stock / (i.reorder_level * 2)) * 100)}%` }} />
                  </span>
                </td>
                <td>{i.reorder_level} {i.unit}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="panel two-col">
        <div>
          <h2>{t('recentSales', uiLang)}</h2>
          <ul className="list">
            {(ledger?.sales || []).slice(0, 8).map((s) => (
              <li key={s.id}>
                {s.item_name} × {s.qty} — <strong>{inr(s.amount)}</strong>
                <span className="muted"> {new Date(s.at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2>{t('creditLedger', uiLang)}</h2>
          <ul className="list">
            {(ledger?.credit || []).slice(0, 8).map((c) => (
              <li key={c.id} className={c.settled ? 'settled' : ''}>
                {c.customer} {t('owes', uiLang)} <strong>{inr(c.amount)}</strong>
                {c.settled ? (
                  <span className="muted"> · {t('settled', uiLang)}</span>
                ) : (
                  <button className="btn small" onClick={() => void settle(c.id)}>
                    {t('settle', uiLang)}
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <footer>
        <p>{t('demoNote', uiLang)}</p>
        <p className="muted">
          Demo data is fictional · AI: {geminiOn ? 'Gemini 2.5 Flash' : 'on-device parser (no key configured)'} · Built
          with Kiro for Kiroween 2026
        </p>
      </footer>
    </div>
  );
}
