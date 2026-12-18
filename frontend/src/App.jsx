import { useEffect, useState } from 'react';
import { api } from './services/api';
import AdvisorWidget from './components/AdvisorWidget';

const BANNERS = [
  {
    title: 'Your Ayurvedic Beauty Journey Starts Here',
    subtitle: 'Discover personalised skincare powered by traditional ingredient intelligence and transparent AI.',
    cta: 'Shop All Products',
    target: 'Explore',
    bg: 'linear-gradient(135deg, #FCE4EC 0%, #FFF8F7 55%, #E9E0F8 100%)',
    img: 'https://images.unsplash.com/photo-1596755389378-c31d21fd1273?auto=format&fit=crop&w=800&q=80',
  },
  {
    title: "Nature's Finest. Your Perfect Match.",
    subtitle: 'Explore Ayurvedic skincare formulations curated around your skin preferences and budget.',
    cta: 'Get ML Recommendations',
    target: 'Recommendations',
    bg: 'linear-gradient(135deg, #FFE4D6 0%, #FFFFFF 55%, #FCE4EC 100%)',
    img: 'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?auto=format&fit=crop&w=800&q=80',
  },
  {
    title: 'Meet Your AI Beauty Advisor',
    subtitle: 'Ask by text or voice for ingredient insights, budget moisturisers, and side-by-side comparisons.',
    cta: 'Chat with AI Advisor',
    target: 'AI Advisor',
    bg: 'linear-gradient(135deg, #E9E0F8 0%, #FFF8F7 55%, #FFE4D6 100%)',
    img: 'https://images.unsplash.com/photo-1570194065650-d99fb4b38b15?auto=format&fit=crop&w=800&q=80',
  },
];

const CATEGORY_TILES = [
  { label: 'Face Wash', value: 'face wash', img: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=300&q=80' },
  { label: 'Face Oils', value: 'face oil', img: 'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?auto=format&fit=crop&w=300&q=80' },
  { label: 'Moisturisers', value: 'moisturiser', img: 'https://images.unsplash.com/photo-1570194065650-d99fb4b38b15?auto=format&fit=crop&w=300&q=80' },
  { label: 'Face Masks', value: 'face mask', img: 'https://images.unsplash.com/photo-1596755389378-c31d21fd1273?auto=format&fit=crop&w=300&q=80' },
  { label: 'Toners', value: 'toner', img: 'https://images.unsplash.com/photo-1616683693504-3ea7e9ad6fec?auto=format&fit=crop&w=300&q=80' },
  { label: 'Hair Oils', value: 'hair oil', img: 'https://images.unsplash.com/photo-1526947425960-945c6e72858f?auto=format&fit=crop&w=300&q=80' },
  { label: 'Lip Care', value: 'lip balm', img: 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=300&q=80' },
  { label: 'Body Care', value: 'soap', img: 'https://images.unsplash.com/photo-1600857062241-98e5dba7f214?auto=format&fit=crop&w=300&q=80' },
];

export default function App() {
  const [page, setPage] = useState('Home');
  const [slide, setSlide] = useState(0);
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [wishlist, setWishlist] = useState(['prod_001']);
  const [compareIds, setCompareIds] = useState(['prod_001', 'prod_002']);
  const [comparison, setComparison] = useState([]);
  const [ingredients, setIngredients] = useState([]);
  const [ingSearch, setIngSearch] = useState('');
  const [headerSearch, setHeaderSearch] = useState('');
  const [filters, setFilters] = useState({ search: '', category: '', country: '', max_price: '', sort_by: 'rating' });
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
    api.getRecommendations({ user_id: 'usr_demo', top_k: 4 }).then((d) => setRecs(d.recommendations || [])).catch(() => {});
  }, []);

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

  function renderProductCard(p) {
    return (
      <div key={p.product_id} className="card">
        <div>
          <div className="img-wrap">
            <img
              className="product-img"
              src={p.image_url || 'https://images.unsplash.com/photo-1570194065650-d99fb4b38b15?auto=format&fit=crop&w=600&q=80'}
              alt={p.name}
              onError={(e) => {
                e.currentTarget.src = 'https://images.unsplash.com/photo-1570194065650-d99fb4b38b15?auto=format&fit=crop&w=600&q=80';
              }}
            />
            <button className="wish-btn" onClick={() => toggleWishlist(p.product_id)} title="Save to Wishlist">
              {wishlist.includes(p.product_id) ? '♥' : '♡'}
            </button>
          </div>
          <span className="badge pink">{p.verification_status}</span>
          <span className="badge">{p.category}</span>
          <div className="muted" style={{ fontSize: '0.78rem', fontWeight: 600 }}>{p.brand}</div>
          <h3 style={{ fontSize: '0.98rem', margin: '0.2rem 0' }}>{p.name}</h3>
          <p className="muted" style={{ fontSize: '0.8rem' }}>{p.description?.slice(0, 65)}...</p>
        </div>
        <div style={{ marginTop: '0.65rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <strong style={{ fontSize: '1rem' }}>{p.currency} {p.price}</strong>
            <span className="muted" style={{ fontSize: '0.8rem' }}>★ {p.rating} ({p.review_count})</span>
          </div>
          <button className="btn" style={{ width: '100%' }} onClick={() => openProduct(p.product_id)}>
            View Details
          </button>
        </div>
      </div>
    );
  }

  const activeBanner = BANNERS[slide];

  return (
    <div>
      <div className="announcement-bar">
        Discover the beauty of Ayurveda | Personalised recommendations with CosmoTech AI
      </div>

      <header className="ecom-header">
        <div className="header-top">
          <div className="brand" onClick={() => setPage('Home')}>
            Cosmo<span>Tech</span>
          </div>
          <form
            className="header-search"
            onSubmit={(e) => {
              e.preventDefault();
              setFilters({ ...filters, search: headerSearch });
              setPage('Explore');
            }}
          >
            <input
              placeholder="Search for Ayurvedic skincare, ingredients and brands..."
              value={headerSearch}
              onChange={(e) => setHeaderSearch(e.target.value)}
            />
            <button type="submit">Search</button>
          </form>
          <div className="header-actions">
            <button className="icon-btn" onClick={() => setPage('Profile')}>Profile</button>
            <button className="icon-btn" onClick={() => setPage('Dashboard')}>Wishlist ({wishlist.length})</button>
            <button className="icon-btn" style={{ background: '#FCE4EC', color: '#B83E70' }} onClick={() => setPage('AI Advisor')}>
              AI Advisor
            </button>
          </div>
        </div>

        <nav className="header-nav">
          {[
            ['Home', () => setPage('Home')],
            ['Shop All', () => { setFilters({ ...filters, category: '', search: '' }); setPage('Explore'); }],
            ['Face', () => { setFilters({ ...filters, category: 'face wash' }); setPage('Explore'); }],
            ['Hair', () => { setFilters({ ...filters, category: 'hair oil' }); setPage('Explore'); }],
            ['Body', () => { setFilters({ ...filters, category: 'soap' }); setPage('Explore'); }],
            ['Ingredients', () => setPage('Ingredients')],
            ['Recommendations', () => setPage('Recommendations')],
            ['AI Beauty Advisor', () => setPage('AI Advisor')],
            ['Compare', () => setPage('Compare')],
            ['Admin', () => setPage('Admin')],
          ].map(([label, handler]) => (
            <button
              key={label}
              className={`nav-btn ${page === label || (label === 'Shop All' && page === 'Explore') || (label === 'AI Beauty Advisor' && page === 'AI Advisor') ? 'active' : ''}`}
              onClick={() => { setStatusMsg(''); handler(); }}
            >
              {label}
            </button>
          ))}
        </nav>
      </header>

      <main className="container">
        {statusMsg && (
          <div className="card" style={{ marginBottom: '1rem', borderColor: '#E85D8E' }}>
            {statusMsg}
          </div>
        )}

        {page === 'Home' && (
          <div>
            <section className="carousel" style={{ background: activeBanner.bg }}>
              <div className="carousel-slide">
                <div>
                  <span className="badge pink">CosmoTech Ayurvedic Beauty</span>
                  <h1 style={{ fontSize: '2.2rem', margin: '0.5rem 0 0.75rem' }}>{activeBanner.title}</h1>
                  <p className="muted" style={{ fontSize: '1rem', marginBottom: '1.25rem' }}>{activeBanner.subtitle}</p>
                  <button className="btn" onClick={() => setPage(activeBanner.target)}>{activeBanner.cta}</button>
                </div>
                <img src={activeBanner.img} alt={activeBanner.title} />
              </div>
              <button className="carousel-arrow left" onClick={() => setSlide((s) => (s - 1 + BANNERS.length) % BANNERS.length)}>‹</button>
              <button className="carousel-arrow right" onClick={() => setSlide((s) => (s + 1) % BANNERS.length)}>›</button>
              <div className="carousel-dots">
                {BANNERS.map((_, i) => (
                  <button key={i} className={`dot ${slide === i ? 'active' : ''}`} onClick={() => setSlide(i)} />
                ))}
              </div>
            </section>

            <div className="section-header">
              <h2 className="section-title">Shop by Category</h2>
            </div>
            <div className="cat-grid">
              {CATEGORY_TILES.map((c) => (
                <div
                  key={c.value}
                  className="cat-tile"
                  onClick={() => {
                    setFilters({ ...filters, category: c.value });
                    setPage('Explore');
                  }}
                >
                  <img src={c.img} alt={c.label} />
                  <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{c.label}</div>
                </div>
              ))}
            </div>

            <div className="section-header">
              <h2 className="section-title">Bestsellers</h2>
              <button className="cat-pill" onClick={() => setPage('Explore')}>View All →</button>
            </div>
            <div className="product-grid">
              {products.slice(0, 4).map(renderProductCard)}
            </div>

            <div className="section-header">
              <h2 className="section-title">Trending in Ayurvedic Beauty</h2>
            </div>
            <div className="product-grid">
              {products.slice(4, 8).map(renderProductCard)}
            </div>

            <div className="section-header">
              <h2 className="section-title">Shop by Skin Preference</h2>
            </div>
            <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', marginBottom: '2.25rem' }}>
              {['Oily Skin', 'Dry Skin', 'Combination Skin', 'Sensitive Skin', 'Normal Skin'].map((skin) => (
                <button
                  key={skin}
                  className="cat-pill"
                  onClick={() => setPage('Recommendations')}
                >
                  {skin}
                </button>
              ))}
            </div>

            {recs.length > 0 && (
              <>
                <div className="section-header">
                  <h2 className="section-title">Personalised for You (ML Engine)</h2>
                  <button className="cat-pill" onClick={() => setPage('Recommendations')}>See All Matches →</button>
                </div>
                <div className="product-grid">
                  {recs.slice(0, 4).map((r) => (
                    <div key={r.product_id} className="card">
                      <div>
                        <span className="badge pink">Match: {r.match_score}%</span>
                        <div className="muted" style={{ fontSize: '0.78rem' }}>{r.brand}</div>
                        <h3 style={{ fontSize: '0.98rem', margin: '0.25rem 0' }}>{r.product_name}</h3>
                        <p className="muted" style={{ fontSize: '0.8rem' }}>{(r.reasons || []).join('; ')}</p>
                      </div>
                      <button className="btn" style={{ marginTop: '0.75rem' }} onClick={() => openProduct(r.product_id)}>
                        View Details
                      </button>
                    </div>
                  ))}
                </div>
              </>
            )}

            <div className="card" style={{ background: 'linear-gradient(135deg, #FCE4EC 0%, #E9E0F8 100%)', padding: '1.75rem', textAlign: 'center' }}>
              <h2 className="section-title">Meet Your AI Beauty Advisor</h2>
              <p className="muted" style={{ maxWidth: 600, margin: '0.4rem auto 1rem' }}>
                Ask by text or voice for Ayurvedic ingredient insights, budget-friendly moisturisers, and product comparisons.
              </p>
              <button className="btn" style={{ width: 'fit-content', margin: '0 auto' }} onClick={() => setPage('AI Advisor')}>
                Launch AI Beauty Advisor
              </button>
            </div>
          </div>
        )}

        {page === 'Explore' && (
          <div>
            <h2 className="section-title" style={{ marginBottom: '0.75rem' }}>Shop All Ayurvedic Cosmetics</h2>
            <div className="filters">
              <input className="input" placeholder="Search name or ingredient..." value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} />
              <select className="select" value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })}>
                <option value="">All Categories</option>
                {CATEGORY_TILES.map((c) => (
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
            <div className="product-grid">{products.map(renderProductCard)}</div>
          </div>
        )}

        {page === 'ProductDetail' && selectedProduct && (
          <div>
            <button className="btn secondary" onClick={() => setPage('Explore')} style={{ marginBottom: '1rem' }}>← Back to Shop</button>
            <div className="pdp-grid">
              <img
                src={selectedProduct.image_url || 'https://images.unsplash.com/photo-1570194065650-d99fb4b38b15?auto=format&fit=crop&w=700&q=80'}
                alt={selectedProduct.name}
                style={{ width: '100%', height: 340, objectFit: 'cover', borderRadius: 14 }}
              />
              <div>
                <span className="badge pink">{selectedProduct.verification_status}</span>
                <span className="badge">{selectedProduct.category}</span>
                <div className="muted" style={{ fontWeight: 600, marginTop: '0.25rem' }}>{selectedProduct.brand}</div>
                <h2 style={{ fontSize: '1.75rem', margin: '0.25rem 0' }}>{selectedProduct.name}</h2>
                <p className="muted">{selectedProduct.size_value} {selectedProduct.size_unit} • {selectedProduct.country} • ★ {selectedProduct.rating} ({selectedProduct.review_count} reviews)</p>
                <h3 style={{ fontSize: '1.4rem', color: '#B83E70', margin: '0.75rem 0' }}>{selectedProduct.currency} {selectedProduct.price}</h3>
                <p style={{ marginBottom: '0.85rem' }}>{selectedProduct.description}</p>
                <p style={{ marginBottom: '0.85rem' }}><strong>Ingredients:</strong> {(selectedProduct.ingredient_names || []).join(', ')}</p>
                <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', marginTop: '1rem' }}>
                  {selectedProduct.product_url && (
                    <a className="btn" href={selectedProduct.product_url} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
                      Buy on Official / Retailer Site ↗
                    </a>
                  )}
                  <button className="btn secondary" onClick={() => toggleWishlist(selectedProduct.product_id)}>
                    {wishlist.includes(selectedProduct.product_id) ? '♥ Saved' : '♡ Save to Wishlist'}
                  </button>
                  <button className="btn secondary" onClick={() => { setCompareIds((prev) => [...new Set([...prev.slice(-1), selectedProduct.product_id])]); setPage('Compare'); }}>
                    Compare
                  </button>
                </div>
                <p className="muted" style={{ marginTop: '0.85rem' }}>Source: {selectedProduct.data_source}</p>
              </div>
            </div>
          </div>
        )}

        {page === 'Ingredients' && (
          <div>
            <h2 className="section-title" style={{ marginBottom: '0.5rem' }}>Ayurvedic Ingredient Intelligence</h2>
            <input className="input" style={{ maxWidth: 360, marginBottom: '1.25rem' }} placeholder="Search ingredient (e.g. Neem, Turmeric)..." value={ingSearch} onChange={(e) => setIngSearch(e.target.value)} />
            <div className="grid">
              {ingredients.map((ing) => (
                <div key={ing.ingredient_id} className="card">
                  <h3>{ing.name}</h3>
                  <p className="muted">{(ing.alternative_names || []).join(', ')}</p>
                  <p style={{ margin: '0.45rem 0', fontSize: '0.88rem' }}>{ing.description}</p>
                  <p style={{ fontSize: '0.84rem' }}><strong>Traditional Uses:</strong> {(ing.traditional_cosmetic_uses || []).join(', ')}</p>
                  <p className="muted" style={{ marginTop: '0.35rem' }}>Caution: {ing.caution_notes}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {page === 'Recommendations' && (
          <div>
            <h2 className="section-title">ML Personalised Recommendations</h2>
            <p className="muted" style={{ marginBottom: '1rem' }}>Powered by TF-IDF + Cosine Similarity + Transparent Weighted Heuristic.</p>
            <button className="btn" onClick={runRecommendations} style={{ marginBottom: '1.25rem' }}>Generate Top 5 Recommendations</button>
            <div className="grid">
              {recs.map((r) => (
                <div key={r.product_id} className="card">
                  <div>
                    <span className="badge pink">Match: {r.match_score}%</span>
                    <h3>{r.product_name}</h3>
                    <p className="muted">{r.brand} • {r.currency} {r.price}</p>
                    <p style={{ fontSize: '0.84rem', marginTop: '0.4rem' }}><strong>Why:</strong> {(r.reasons || []).join('; ')}</p>
                  </div>
                  <button className="btn secondary" style={{ marginTop: '0.75rem' }} onClick={() => openProduct(r.product_id)}>View Product</button>
                </div>
              ))}
            </div>
          </div>
        )}

        {page === 'AI Advisor' && (
          <div>
            <h2 className="section-title" style={{ marginBottom: '0.5rem' }}>AI Ayurvedic Beauty Advisor</h2>
            <AdvisorWidget onSelectProduct={openProduct} />
          </div>
        )}

        {page === 'Compare' && (
          <div>
            <h2 className="section-title" style={{ marginBottom: '0.75rem' }}>Product Comparison</h2>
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
            <h2 className="section-title" style={{ marginBottom: '0.75rem' }}>User Dashboard & Sentiment Analyzer</h2>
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
