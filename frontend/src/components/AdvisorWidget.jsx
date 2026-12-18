import { useEffect, useRef, useState } from 'react';
import { api } from '../services/api';

const WELCOME_MSG =
  "Hello, beauty lover! Welcome to CosmoTech. I'm your AI Ayurvedic Beauty Advisor. Tell me about your beauty preferences, explore Ayurvedic ingredients or discover products that match your budget.";

const QUICK_QUESTIONS = [
  'Find a moisturiser under ₹800.',
  'Recommend products for combination skin.',
  'Show me products containing neem.',
  'Compare two face oils.',
];

export default function AdvisorWidget({ compact = false, onSelectProduct }) {
  const [messages, setMessages] = useState([{ role: 'bot', text: WELCOME_MSG, cards: [] }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceLang, setVoiceLang] = useState('en-IN');
  const [voiceNotice, setVoiceNotice] = useState('');
  const [speakingIdx, setSpeakingIdx] = useState(null);
  const recognitionRef = useRef(null);

  const speechSupported =
    typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {}
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  function toggleVoiceInput() {
    setVoiceNotice('');
    if (!speechSupported) {
      setVoiceNotice('Voice input is not supported in this browser. Please type your question.');
      return;
    }

    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    const rec = new SpeechRec();
    rec.lang = voiceLang;
    rec.interimResults = false;
    rec.maxAlternatives = 1;

    rec.onstart = () => setListening(true);
    rec.onend = () => setListening(false);
    rec.onerror = (e) => {
      setListening(false);
      if (e.error === 'not-allowed') {
        setVoiceNotice('Microphone permission denied. Please allow mic access in your browser.');
      } else if (e.error === 'no-speech') {
        setVoiceNotice('No speech detected. Please try speaking again.');
      } else {
        setVoiceNotice(`Voice error: ${e.error}`);
      }
    };
    rec.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      if (transcript) {
        setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
      } else {
        setVoiceNotice('Empty speech result. Please try again.');
      }
    };

    recognitionRef.current = rec;
    rec.start();
  }

  function toggleSpeak(idx, text) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (speakingIdx === idx) {
      window.speechSynthesis.cancel();
      setSpeakingIdx(null);
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = voiceLang;
    utter.onend = () => setSpeakingIdx(null);
    setSpeakingIdx(idx);
    window.speechSynthesis.speak(utter);
  }

  async function sendMessage(text) {
    const query = text.trim();
    if (!query || loading) return;
    setMessages((prev) => [...prev, { role: 'user', text: query }]);
    setInput('');
    setLoading(true);
    try {
      const res = await api.chatAdvisor(query, 'usr_demo');
      const ctx = res.retrieved_context || {};
      const cards = (ctx.recommendations?.length ? ctx.recommendations : ctx.products) || [];
      setMessages((prev) => [
        ...prev,
        { role: 'bot', text: res.reply, mode: res.mode, cards: cards.slice(0, 3) },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: 'bot', text: `Sorry, I couldn't reach the advisor: ${err.message}`, cards: [] },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="chat-shell">
      <div className="chat-header">
        <div>
          <strong className="serif" style={{ fontSize: '1.08rem', color: '#FFFFFF' }}>
            CosmoTech AI Beauty Advisor
          </strong>
          <div style={{ fontSize: '0.75rem', opacity: 0.9 }}>
            Cosmetic Information Assistant • Not Medical Advice
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
          <select
            className="select"
            aria-label="Voice language"
            value={voiceLang}
            onChange={(e) => setVoiceLang(e.target.value)}
            style={{ width: 'auto', padding: '0.25rem 0.45rem', fontSize: '0.75rem' }}
          >
            <option value="en-IN">EN (IN)</option>
            <option value="hi-IN">HI (IN)</option>
            <option value="kn-IN">KN (IN)</option>
          </select>
          <button
            className="btn secondary"
            style={{ padding: '0.3rem 0.65rem', fontSize: '0.78rem' }}
            onClick={() => setMessages([{ role: 'bot', text: WELCOME_MSG, cards: [] }])}
          >
            Clear
          </button>
        </div>
      </div>

      <div className="chat-box" style={compact ? { minHeight: 220, maxHeight: 300 } : undefined}>
        {messages.map((m, idx) => (
          <div key={idx} className={`msg ${m.role}`}>
            <div>{m.text}</div>
            {m.role === 'bot' && typeof window !== 'undefined' && 'speechSynthesis' in window && (
              <button
                type="button"
                className="cat-pill"
                style={{ fontSize: '0.72rem', padding: '0.2rem 0.55rem', marginTop: '0.45rem' }}
                onClick={() => toggleSpeak(idx, m.text)}
              >
                {speakingIdx === idx ? '⏹ Stop Voice' : '🔊 Listen'}
              </button>
            )}
            {m.cards && m.cards.length > 0 && (
              <div style={{ display: 'grid', gap: '0.5rem', marginTop: '0.6rem' }}>
                {m.cards.map((c) => (
                  <div
                    key={c.product_id}
                    style={{
                      background: '#FFF9F4',
                      border: '1px solid #EFE2E8',
                      borderRadius: 12,
                      padding: '0.55rem 0.75rem',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '0.5rem',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.85rem', color: '#70466F' }}>
                        {c.product_name || c.name}
                      </div>
                      <div className="muted" style={{ fontSize: '0.78rem' }}>
                        {c.currency} {c.price}
                        {c.match_score ? ` • Match ${c.match_score}%` : ''}
                      </div>
                    </div>
                    {onSelectProduct && (
                      <button
                        className="btn"
                        style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem' }}
                        onClick={() => onSelectProduct(c.product_id)}
                      >
                        View
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
        {loading && <div className="muted">Searching Ayurvedic catalogue & ML engine...</div>}
      </div>

      <div style={{ padding: '0.6rem 1rem', background: '#F7C8D8', display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
        {QUICK_QUESTIONS.map((q) => (
          <button
            key={q}
            className="cat-pill"
            style={{ fontSize: '0.75rem', padding: '0.28rem 0.65rem' }}
            onClick={() => sendMessage(q)}
          >
            {q}
          </button>
        ))}
      </div>

      {listening && (
        <div style={{ padding: '0.35rem 1rem', background: '#FFD9C7', color: '#70466F', fontSize: '0.82rem', fontWeight: 600 }}>
          🎙 Listening... Speak now, then edit or press Send.
        </div>
      )}
      {voiceNotice && (
        <div style={{ padding: '0.35rem 1rem', background: '#FFF9F4', color: '#70466F', fontSize: '0.8rem' }}>
          {voiceNotice}
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(input);
        }}
        style={{ display: 'flex', gap: '0.5rem', padding: '0.75rem 1rem', background: '#fff' }}
      >
        <input
          className="input"
          placeholder="Ask or tap the mic to speak..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button
          type="button"
          className={`btn ${listening ? 'mic-active' : 'secondary'}`}
          title={listening ? 'Stop recording' : 'Speak your question'}
          onClick={toggleVoiceInput}
        >
          {listening ? '⏹' : '🎙'}
        </button>
        <button className="btn" type="submit" disabled={loading}>
          Send
        </button>
      </form>
    </div>
  );
}
