import { useEffect, useState } from 'react';
import { api } from './services/api';
import AdvisorWidget from './components/AdvisorWidget';

const PAGES = [
  'Home',
  'Explore',
  'Ingredients',
  'Recommendations',
  'AI Advisor',
  'Compare',
  'Profile',
  'Dashboard',
  'Admin',
];

const CATEGORIES = [
  { label: 'Face Wash', value: 'face wash' },
  { label: 'Face Oils', value: 'face oil' },
  { label: 'Moisturisers', value: 'moisturiser' },
  { label: 'Face Masks', value: 'face mask' },
  { label: 'Toners', value: 'toner' },
  { label: 'Hair Oils', value: 'hair oil' },
  { label: 'Lip Care', value: 'lip balm' },
];

export default function App() {
  const [page, setPage] = useState('Home');
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [wishlist, setWishlist] = useState(['prod_001']);
  const [compareIds, setCompareIds] = useState(['prod_001', 'prod_002']);
  const [comparison, setComparison] = useState([]);
  const [ingredients, setIngredients] = useState([]);
  const [ingSearch, setIngSearch] = useState('');
  const [filters, setFilters] = useState({ search: '', category: '', country: '', max_price: '' });
  const [recs, setRecs] = useState([]);
  const [floatingOpen, setFloatingOpen] = useState(false);
  const [profile, setProfile] = useState({
    user_id: 'usr_demo',
    display_name: 'Demo Student',
    country: 'IN',
    currency: 'INR',
    skin_type: 'combination',
    budget_max: 800,
    concerns: ['oil-control', 'dullness'],
    ingredient_preferences: ['Neem', 'Turmeric', 'Rose'],
    ingredient_exclusions: ['Mineral Oil'],
    preferred_categories: ['face wash', 'moisturiser', 'toner'],
  });
  const [dashboard, setDashboard] = useState(null);
  const [sentimentInput, setSentimentInput] = useState(
    'Love this neem face wash!\nToo drying for my skin\nAverage moisturiser'
  );
  const [sentimentResult, setSentimentResult] = useState(null);
  const [adminKey, setAdminKey] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    loadProducts();
  }, [filters]);

  useEffect(() => {
    if (page === 'Ingredients') {
      api.getIngredients(ingSearch).then((d) => setIngredients(d.items || [])).catch(console.error);
    } else if (page === 'Dashboard') {
      api.getDashboard('usr_demo').then(setDashboard).catch(console.error);
    } else if (page === 'Profile') {
      api.getProfile('usr_demo').then((p) => setProfile((prev) => ({ ...prev, ...p }))).catch(() => {});
    }
  }, [page, ingSearch]);

  async function loadProducts() {
    try {
      const data = await api.getProducts(filters);
      setProducts(data.items || []);
    } catch (e) {
      setStatusMsg(e.message);
    }
  }

  async function openProduct(id) {
    try {
      const p = await api.getProduct(id);
      setSelectedProduct(p);
      setPage('ProductDetail');
      setFloatingOpen(false);
    } catch (e) {
      setStatusMsg(e.message);
    }
  }

  function toggleWishlist(id) {
    setWishlist((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  async function runRecommendations() {
    const data = await api.getRecommendations({ user_id: 'usr_demo', top_k: 5 });
    setRecs(data.recommendations || []);
  }

  async function runCompare() {
    try {
      const res = await api.compareProducts(compareIds);
      setComparison(res.comparison || []);
    } catch (e) {
      setStatusMsg(e.message);
    }
  }

  async function saveProfileForm(e) {
    e.preventDefault();
    try {
      await api.saveProfile(profile);
      setStatusMsg('Profile saved to MongoDB!');
    } catch (err) {
      setStatusMsg(err.message);
    }
  }

  async function runSentiment() {
    const lines = sentimentInput.split('\n').map((s) => s.trim()).filter(Boolean);
    const res = await api.analyzeSentiment(lines);
    setSentimentResult(res);
  }

  return (
    <div>
      <nav className="navbar">
        <div className="brand" style={{ cursor: 'pointer' }} onClick={() => setPage('Home')}>
          Cosmo<span>Tech</span>
        </div>
        <div className="nav-links">
          {PAGES.map((p) => (
            <button
              key={p}
              className={`nav-btn ${page === p ? 'active' : ''}`}
              onClick={() => {
                setStatusMsg('');
                setPage(p);
              }}
            >
              {p}
            </button>
          ))}
        </div>
      </nav>

      <main className="container">
        {statusMsg && (
          <div className="card" style={{ marginBottom: '1rem', borderColor: '#C7A568' }}>
            {statusMsg}
          </div>
        )}

        {page === 'Home' && (
          <div>
            <section className="hero-editorial">
              <div>
                <span className="hero-eyebrow">Ayurvedic Beauty Intelligence</span>
                <h1>Botanical Wisdom, Guided by Transparent AI</h1>
                <p>
                  Discover verified Ayurvedic cosmetics, explore traditional ingredients, compare prices
                  across retailers, and receive personalised recommendations tailored to your skin profile.
                </p>
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <button className="btn" onClick={() => setPage('Explore')}>
                    Explore Products
                  </button>
                  <button className="btn gold" onClick={() => setPage('Recommendations')}>
                    Discover Your Beauty Match
                  </button>
                </div>
              </div>
              <div className="hero-visual">
                <div style={{ fontSize: '0.8rem', letterSpacing: '1.5px', color: '#C7A568', marginBottom: '0.5rem' }}>
                  DISCOVER • UNDERSTAND • COMPARE • PERSONALISE
                </div>
                <h2 style={{ color: '#FFFFFF', fontSize: '1.6rem', marginBottom: '0.6rem' }}>
                  30+ Curated Formulations
                </h2>
                <p style={{ color: '#DCE5DF', fontSize: '0.9rem' }}>
                  22 Traditional Ingredients • TF-IDF + Cosine Similarity • Grounded AI Beauty Advisor
                </p>
              </div>
            </section>

            <h2 className="section-title">Explore by Category</h2>
            <p className="section-sub">Filter our Ayurvedic cosmetic catalogue by daily ritual.</p>
            <div className="category-pills">
              {CATEGORIES.map((c) => (
                <button
                  key={c.value}
                  className="cat-pill"
                  onClick={() => {
                    setFilters({ ...filters, category: c.value });
                    setPage('Explore');
                  }}
                >
                  {c.label}
                </button>
              ))}
            </div>

            <h2 className="section-title">Featured Ayurvedic Products</h2>
            <p className="section-sub">Seeded demonstration catalogue with transparent verification statuses.</p>
            <div className="grid" style={{ marginBottom: '2.5rem' }}>
              {products.slice(0, 6).map((p) => (
                <div key={p.product_id} className="card">
                  <div>
                    <img
                      className="product-img"
                      src={p.image_url || `https://placehold.co/400x300/F1EBDD/193D32?text=${encodeURIComponent(p.category)}`}
                      alt={p.name}
                      onError={(e) => {
                        e.currentTarget.src = 'https://placehold.co/400x300/F1EBDD/193D32?text=Ayurvedic+Care';
                      }}
                    />
                    <span className="badge gold">{p.verification_status}</span>
                    <span className="badge">{p.category}</span>
                    <h3 style={{ marginTop: '0.25rem' }}>{p.name}</h3>
                    <p className="muted">{p.brand} • {p.country}</p>
                  </div>
                  <div>
                    <p style={{ fontWeight: 700, margin: '0.6rem 0' }}>
                      {p.currency} {p.price} • ★ {p.rating}
                    </p>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button className="btn" style={{ flex: 1 }} onClick={() => openProduct(p.product_id)}>
                        View Details
                      </button>
                      <button className="btn secondary" onClick={() => toggleWishlist(p.product_id)}>
                        {wishlist.includes(p.product_id) ? '♥' : '♡'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid" style={{ marginBottom: '2rem' }}>
              <div className="card">
                <h3>How CosmoTech Works</h3>
                <p className="muted" style={{ marginTop: '0.4rem' }}>
                  Save your skin preferences, filter verified Ayurvedic cosmetics, and let our TF-IDF + Cosine Similarity engine rank matches transparently.
                </p>
              </div>
              <div className="card">
                <h3>Meet Your AI Beauty Advisor</h3>
                <p className="muted" style={{ marginTop: '0.4rem' }}>
                  Ask about ingredients like Neem or Saffron, compare face oils, or find budget-friendly options using the floating assistant.
                </p>
                <button className="btn secondary" style={{ marginTop: '0.75rem' }} onClick={() => setPage('AI Advisor')}>
                  Open AI Advisor
                </button>
              </div>
              <div className="card">
                <h3>Why Choose CosmoTech</h3>
                <p className="muted" style={{ marginTop: '0.4rem' }}>
                  No medical diagnoses, no fake certifications—just clear traditional cosmetic knowledge and honest product comparisons.
                </p>
              </div>
            </div>
          </div>
        )}

        {page === 'Explore' && (
          <div>
            <h2 className="section-title">Explore Ayurvedic Cosmetics</h2>
            <p className="section-sub">Search and filter live from MongoDB.</p>
            <div className="filters">
              <input className="input" placeholder="Search name or ingredient..." value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} />
              <select className="select" value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })}>
                <option value="">All Categories</option>
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
              <select className="select" value={filters.country} onChange={(e) => setFilters({ ...filters, country: e.target.value })}>
                <option value="">All Countries</option>
                <option value="IN">India (IN)</option>
                <option value="US">USA (US)</option>
                <option value="UK">UK (UK)</option>
              </select>
              <input className="input" type="number" placeholder="Max Price" value={filters.max_price} onChange={(e) => setFilters({ ...filters, max_price: e.target.value })} />
            </div>
            <div className="grid">
              {products.map((p) => (
                <div key={p.product_id} className="card">
                  <div>
                    <img
                      className="product-img"
                      src={p.image_url || 'https://placehold.co/400x300/F1EBDD/193D32?text=Ayurvedic+Care'}
                      alt={p.name}
                      onError={(e) => {
                        e.currentTarget.src = 'https://placehold.co/400x300/F1EBDD/193D32?text=Ayurvedic+Care';
                      }}
                    />
                    <span className="badge gold">{p.verification_status}</span>
                    <span className="badge">{p.category}</span>
                    <h3>{p.name}</h3>
                    <p className="muted">{p.brand}</p>
                    <p className="muted" style={{ fontSize: '0.8rem' }}>Ingredients: {(p.ingredient_names || []).join(', ')}</p>
                  </div>
                  <div>
                    <p style={{ fontWeight: 700, margin: '0.5rem 0' }}>{p.currency} {p.price} • ★ {p.rating}</p>
                    <button className="btn" style={{ width: '100%' }} onClick={() => openProduct(p.product_id)}>View Details</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {page === 'ProductDetail' && selectedProduct && (
          <div className="card">
            <button className="btn secondary" onClick={() => setPage('Explore')} style={{ marginBottom: '1rem', width: 'fit-content' }}>← Back to Explore</button>
            <span className="badge gold">{selectedProduct.verification_status}</span>
            <span className="badge">{selectedProduct.category}</span>
            <h2>{selectedProduct.name}</h2>
            <p className="muted">{selectedProduct.brand} • {selectedProduct.size_value} {selectedProduct.size_unit} • {selectedProduct.country}</p>
            <p style={{ margin: '0.75rem 0' }}>{selectedProduct.description}</p>
            <p><strong>Price:</strong> {selectedProduct.currency} {selectedProduct.price}</p>
            <p><strong>Rating:</strong> ★ {selectedProduct.rating} ({selectedProduct.review_count} reviews)</p>
            <p><strong>Ingredients:</strong> {(selectedProduct.ingredient_names || []).join(', ')}</p>
            <div style={{ marginTop: '1rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              {selectedProduct.product_url && (
                <a
                  className="btn gold"
                  href={selectedProduct.product_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ textDecoration: 'none', display: 'inline-block' }}
                >
                  Buy on Official / Retailer Website ↗
                </a>
              )}
            </div>
            <p className="muted" style={{ marginTop: '0.75rem' }}>Source: {selectedProduct.data_source}</p>
          </div>
        )}

        {page === 'Ingredients' && (
          <div>
            <h2 className="section-title">Ayurvedic Ingredient Intelligence</h2>
            <p className="section-sub">Traditional cosmetic uses & caution notes (not medical claims).</p>
            <input className="input" style={{ maxWidth: 360, marginBottom: '1.25rem' }} placeholder="Search ingredient (e.g. Neem, Turmeric)..." value={ingSearch} onChange={(e) => setIngSearch(e.target.value)} />
            <div className="grid">
              {ingredients.map((ing) => (
                <div key={ing.ingredient_id} className="card">
                  <h3>{ing.name}</h3>
                  <p className="muted">{(ing.alternative_names || []).join(', ')}</p>
                  <p style={{ margin: '0.45rem 0', fontSize: '0.9rem' }}>{ing.description}</p>
                  <p style={{ fontSize: '0.85rem' }}><strong>Traditional Uses:</strong> {(ing.traditional_cosmetic_uses || []).join(', ')}</p>
                  <p className="muted" style={{ marginTop: '0.35rem' }}>Caution: {ing.caution_notes}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {page === 'Recommendations' && (
          <div>
            <h2 className="section-title">ML Personalised Recommendations</h2>
            <p className="section-sub">Powered by TF-IDF + Cosine Similarity + Transparent Weighted Heuristic.</p>
            <button className="btn" onClick={runRecommendations} style={{ marginBottom: '1.25rem' }}>Generate Top 5 Recommendations</button>
            <div className="grid">
              {recs.map((r) => (
                <div key={r.product_id} className="card">
                  <div>
                    <span className="badge gold">Match: {r.match_score}%</span>
                    <h3>{r.product_name}</h3>
                    <p className="muted">{r.brand} • {r.currency} {r.price}</p>
                    <p style={{ fontSize: '0.85rem', marginTop: '0.4rem' }}><strong>Why:</strong> {(r.reasons || []).join('; ')}</p>
                  </div>
                  <button className="btn secondary" style={{ marginTop: '0.75rem' }} onClick={() => openProduct(r.product_id)}>View Product</button>
                </div>
              ))}
            </div>
          </div>
        )}

        {page === 'AI Advisor' && (
          <div>
            <h2 className="section-title">AI Ayurvedic Beauty Advisor</h2>
            <p className="section-sub">Connected to your MongoDB catalogue and ML recommendation engine.</p>
            <AdvisorWidget onSelectProduct={openProduct} />
          </div>
        )}

        {page === 'Compare' && (
          <div>
            <h2 className="section-title">Product Comparison</h2>
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
              <input className="input" style={{ maxWidth: 280 }} value={compareIds.join(',')} onChange={(e) => setCompareIds(e.target.value.split(',').map((s) => s.trim()))} />
              <button className="btn" onClick={runCompare}>Compare Products</button>
            </div>
            {comparison.length > 0 && (
              <table>
                <thead>
                  <tr>
                    <th>Product</th><th>Brand</th><th>Price</th><th>Size</th><th>Price / 100ml(g)</th><th>Rating</th><th>Ingredients</th>
                  </tr>
                </thead>
                <tbody>
                  {comparison.map((c) => (
                    <tr key={c.product_id}>
                      <td>{c.name}</td><td>{c.brand}</td><td>{c.currency} {c.price}</td><td>{c.size}</td><td>{c.price_per_100_unit ?? 'N/A'}</td><td>★ {c.rating}</td><td>{c.ingredients.join(', ')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {page === 'Profile' && (
          <form className="card" onSubmit={saveProfileForm} style={{ maxWidth: 540 }}>
            <h2 style={{ marginBottom: '0.75rem' }}>User Beauty Profile</h2>
            <label className="muted">Display Name</label>
            <input className="input" style={{ marginBottom: '0.6rem' }} value={profile.display_name} onChange={(e) => setProfile({ ...profile, display_name: e.target.value })} />
            <label className="muted">Skin Type</label>
            <select className="select" style={{ marginBottom: '0.6rem' }} value={profile.skin_type} onChange={(e) => setProfile({ ...profile, skin_type: e.target.value })}>
              <option value="oily">Oily</option>
              <option value="dry">Dry</option>
              <option value="combination">Combination</option>
              <option value="normal">Normal</option>
              <option value="sensitive">Sensitive</option>
            </select>
            <label className="muted">Max Budget ({profile.currency})</label>
            <input className="input" type="number" style={{ marginBottom: '0.8rem' }} value={profile.budget_max} onChange={(e) => setProfile({ ...profile, budget_max: Number(e.target.value) })} />
            <button className="btn" type="submit">Save Profile</button>
          </form>
        )}

        {page === 'Dashboard' && (
          <div>
            <h2 className="section-title">User Dashboard & Sentiment Analyzer</h2>
            {dashboard && (
              <div className="card" style={{ marginBottom: '1.25rem' }}>
                <h3>Welcome, {dashboard.profile?.display_name}</h3>
                <p className="muted">Skin Type: {dashboard.preference_summary?.skin_type} • Budget: {dashboard.preference_summary?.currency} {dashboard.preference_summary?.budget_max} • Wishlist: {wishlist.length} items</p>
              </div>
            )}
            <div className="card">
              <h3>Review Sentiment Analyzer (TF-IDF + Logistic Regression)</h3>
              <textarea className="input" rows={4} style={{ margin: '0.5rem 0' }} value={sentimentInput} onChange={(e) => setSentimentInput(e.target.value)} />
              <button className="btn" onClick={runSentiment} style={{ width: 'fit-content' }}>Analyze Reviews</button>
              {sentimentResult && (
                <p style={{ marginTop: '0.6rem' }}>
                  Positive: {sentimentResult.percentages.positive}% • Negative: {sentimentResult.percentages.negative}% • Neutral: {sentimentResult.percentages.neutral}%
                </p>
              )}
            </div>
          </div>
        )}

        {page === 'Admin' && (
          <div className="card" style={{ maxWidth: 520 }}>
            <h2>Admin Panel (Protected)</h2>
            <p className="muted" style={{ marginBottom: '0.75rem' }}>Requires `X-Admin-Key` matching `ADMIN_API_KEY` in `backend/.env`.</p>
            <input className="input" type="password" placeholder="Enter X-Admin-Key" value={adminKey} onChange={(e) => setAdminKey(e.target.value)} style={{ marginBottom: '0.75rem' }} />
            <p className="muted">Total products currently loaded: {products.length}</p>
          </div>
        )}
      </main>

      <footer className="footer">
        <strong>CosmoTech</strong> — AI-Powered Ayurvedic Beauty Intelligence Platform • Cosmetic Information Only (Not Medical Advice)
      </footer>

      {page !== 'AI Advisor' && (
        <>
          {floatingOpen && (
            <div className="floating-panel">
              <AdvisorWidget compact onSelectProduct={openProduct} />
            </div>
          )}
          <button className="floating-btn" onClick={() => setFloatingOpen((o) => !o)}>
            {floatingOpen ? 'Close Advisor' : 'AI Beauty Advisor'}
          </button>
        </>
      )}
    </div>
  );
}
