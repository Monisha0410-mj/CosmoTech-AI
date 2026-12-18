import { useState } from 'react';
import { api } from '../services/api';

const WELCOME_MSG =
  "Hello! Welcome to CosmoTech. I'm your AI Ayurvedic Beauty Advisor. I can help you explore Ayurvedic cosmetic ingredients, discover products based on your preferences, compare products and find options within your budget. How can I help you today?";

const QUICK_QUESTIONS = [
  'Recommend an Ayurvedic moisturiser under ₹800.',
  'Find products containing neem.',
  'Suggest products for combination skin.',
  'Compare two face oils.',
];

export default function AdvisorWidget({ compact = false, onSelectProduct }) {
  const [messages, setMessages] = useState([{ role: 'bot', text: WELCOME_MSG, cards: [] }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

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
          <strong className="serif" style={{ fontSize: '1.05rem' }}>CosmoTech AI Beauty Advisor</strong>
          <div style={{ fontSize: '0.75rem', opacity: 0.85 }}>Cosmetic Information Assistant • Not Medical Advice</div>
        </div>
        <button
          className="btn secondary"
          style={{ padding: '0.3rem 0.65rem', fontSize: '0.78rem' }}
          onClick={() => setMessages([{ role: 'bot', text: WELCOME_MSG, cards: [] }])}
        >
          Clear
        </button>
      </div>

      <div className="chat-box" style={compact ? { minHeight: 220, maxHeight: 300 } : undefined}>
        {messages.map((m, idx) => (
          <div key={idx} className={`msg ${m.role}`}>
            <div>{m.text}</div>
            {m.cards && m.cards.length > 0 && (
              <div style={{ display: 'grid', gap: '0.5rem', marginTop: '0.6rem' }}>
                {m.cards.map((c) => (
                  <div
                    key={c.product_id}
                    style={{
                      background: '#F8F5EF',
                      border: '1px solid #E5DEC9',
                      borderRadius: 10,
                      padding: '0.55rem 0.75rem',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '0.5rem',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.85rem', color: '#193D32' }}>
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

      <div style={{ padding: '0.65rem 1rem', background: '#F1EBDD', display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
        {QUICK_QUESTIONS.map((q) => (
          <button
            key={q}
            className="cat-pill"
            style={{ fontSize: '0.75rem', padding: '0.3rem 0.65rem' }}
            onClick={() => sendMessage(q)}
          >
            {q}
          </button>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(input);
        }}
        style={{ display: 'flex', gap: '0.5rem', padding: '0.75rem 1rem', background: '#fff' }}
      >
        <input
          className="input"
          placeholder="Ask about neem, budget moisturisers, or your skin type..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button className="btn" type="submit" disabled={loading}>
          Send
        </button>
      </form>
    </div>
  );
}
