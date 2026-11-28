import { useEffect, useMemo, useState } from 'react';
import { Search, ShoppingCart, X } from 'lucide-react';
import { supabase, CATEGORIES, SORT_OPTIONS, type Creature, type SurvivalTip, type SortId } from '@/lib/supabase';
import { loadCart, saveCart } from '@/lib/cart';
import CreatureCard from '@/components/CreatureCard';
import CartDrawer from '@/components/CartDrawer';
import AdminPanel from '@/components/AdminPanel';
import SurvivalTips from '@/components/SurvivalTips';

type CartEntry = { id: string; qty: number };

export default function App() {
  const [creatures, setCreatures] = useState<Creature[]>([]);
  const [tips, setTips] = useState<SurvivalTip[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [backgroundImage, setBackgroundImage] = useState<string>('');

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeView, setActiveView] = useState<'shop' | 'tips'>('shop');
  const [selectedSort, setSelectedSort] = useState<SortId>('name-asc');
  const [searchQuery, setSearchQuery] = useState('');

  const [cart, setCart] = useState<CartEntry[]>([]);
  const [cartOpen, setCartOpen] = useState(false);

  const [adminOpen, setAdminOpen] = useState(false);
  const [adminPassword, setAdminPassword] = useState('Jo664489!4501');

  const cartCount = cart.reduce((sum, i) => sum + i.qty, 0);

  // Initial load: creatures + settings
  useEffect(() => {
    setCart(loadCart());
    (async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('creatures')
        .select('*')
        .order('sort_order', { ascending: true });
      if (error) {
        setLoadError(error.message);
      } else {
        setCreatures((data as Creature[]) || []);
      }
      const { data: tipData } = await supabase.from('survival_tips').select('*').order('sort_order', { ascending: true });
      setTips((tipData as SurvivalTip[]) || []);
      const { data: settings } = await supabase.from('shop_settings').select('key, value');
      (settings || []).forEach((s: { key: string; value: string | null }) => {
        if (s.key === 'background_image') setBackgroundImage(s.value || '');
        if (s.key === 'admin_password' && s.value) setAdminPassword(s.value);
      });
      setLoading(false);
    })();
  }, []);

  // Apply background to DOM
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--app-bg-image', backgroundImage ? `url('${backgroundImage}')` : "url('')");
  }, [backgroundImage]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = creatures.filter((c) => {
      const matchesCat = selectedCategory === 'All' || c.category === selectedCategory;
      const matchesQuery =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        (c.mutations && c.mutations.toLowerCase().includes(q));
      return matchesCat && matchesQuery;
    });
    const sorted = [...list].sort((a, b) => {
      if (selectedSort === 'name-asc') return a.name.localeCompare(b.name);
      if (selectedSort === 'price-asc') return (a.price || 0) - (b.price || 0);
      if (selectedSort === 'price-desc') return (b.price || 0) - (a.price || 0);
      if (selectedSort === 'level-asc') return (a.level ?? -1) - (b.level ?? -1);
      if (selectedSort === 'level-desc') return (b.level ?? -1) - (a.level ?? -1);
      return 0;
    });
    return sorted;
  }, [creatures, selectedCategory, selectedSort, searchQuery]);

  const addToCart = (creature: Creature) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === creature.id);
      const next = existing ? prev.map((i) => (i.id === creature.id ? { ...i, qty: i.qty + 1 } : i)) : [...prev, { id: creature.id, qty: 1 }];
      saveCart(next);
      return next;
    });
  };

  const updateQty = (id: string, delta: number) => {
    setCart((prev) => {
      const next = prev
        .map((i) => (i.id === id ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0);
      saveCart(next);
      return next;
    });
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => {
      const next = prev.filter((i) => i.id !== id);
      saveCart(next);
      return next;
    });
  };

  const clearCart = () => {
    setCart([]);
    saveCart([]);
  };

  const refreshCreatures = async () => {
    const { data } = await supabase.from('creatures').select('*').order('sort_order', { ascending: true });
    if (data) setCreatures(data as Creature[]);
  };

  const refreshTips = async () => {
    const { data } = await supabase.from('survival_tips').select('*').order('sort_order', { ascending: true });
    if (data) setTips(data as SurvivalTip[]);
  };

  const handleSaveCreature = async (c: Partial<Creature> & { id?: string }) => {
    const payload = {
      name: c.name,
      category: c.category,
      level: c.level ?? null,
      gender: c.gender ?? null,
      mutations: c.mutations ?? null,
      price: c.price ?? 0,
      image: c.image ?? null,
      stats: c.stats ?? [],
      notes: c.notes ?? null,
      sort_order: c.sort_order ?? 0,
    };
    if (c.id) {
      const { error } = await supabase.from('creatures').update(payload).eq('id', c.id);
      if (error) throw error;
    } else {
      const { error } = await supabase.from('creatures').insert(payload);
      if (error) throw error;
    }
    await refreshCreatures();
  };

  const handleDeleteCreature = async (id: string) => {
    const { error } = await supabase.from('creatures').delete().eq('id', id);
    if (error) throw error;
    await refreshCreatures();
  };

  const handleSaveTip = async (tip: Partial<SurvivalTip> & { id?: string }) => {
    const payload = {
      title: tip.title?.trim() || '',
      content: tip.content || '',
      image: tip.image || null,
      sort_order: tip.sort_order ?? 0,
    };
    if (tip.id) {
      const { error } = await supabase.from('survival_tips').update(payload).eq('id', tip.id);
      if (error) throw error;
    } else {
      const { error } = await supabase.from('survival_tips').insert(payload);
      if (error) throw error;
    }
    await refreshTips();
  };

  const handleDeleteTip = async (id: string) => {
    const { error } = await supabase.from('survival_tips').delete().eq('id', id);
    if (error) throw error;
    await refreshTips();
  };

  const handleSaveBackground = async (url: string) => {
    const { error } = await supabase.from('shop_settings').upsert({ key: 'background_image', value: url, updated_at: new Date().toISOString() }, { onConflict: 'key' });
    if (error) throw error;
    setBackgroundImage(url);
  };

  const handleLogoDoubleClick = () => {
    setAdminOpen(true);
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
  };

  return (
    <>
      <div id="bg-wallpaper" />
      <div id="bg-tint-layer" />

      <header className="sticky top-0 z-30 liquid-header">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3" onDoubleClick={handleLogoDoubleClick} title="Shop">
            <div className="w-8 h-7 rounded-lg overflow-hidden border border-white/30 bg-slate-900/90 flex items-center justify-center shadow-sm shrink-0">
              <svg className="w-5 h-5" viewBox="0 0 64 64" fill="none">
                <defs>
                  <linearGradient id="grEmblemGrad" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#38bdf8" />
                    <stop offset="50%" stopColor="#22d3ee" />
                    <stop offset="100%" stopColor="#c084fc" />
                  </linearGradient>
                </defs>
                <path d="M32 6L54 52H10L32 6Z" stroke="url(#grEmblemGrad)" strokeWidth="5" stroke-linejoin="round" />
                <circle cx="32" cy="36" r="6" fill="#38bdf8" />
              </svg>
            </div>
            <span className="text-sm font-semibold text-glass-primary tracking-tight select-none">Shop</span>
          </div>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="liquid-pill inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs sm:text-[13px] font-medium cursor-pointer"
          >
            <ShoppingCart className="w-4 h-4 text-sky-400 shrink-0" />
            <span>Cart</span>
            <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-[#0084a8] text-white text-[11px] font-bold">
              {cartCount}
            </span>
          </button>
        </div>
      </header>

      <main className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-7 pb-16">
        <div className="mb-6">
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-wide uppercase brand-title-gradient inline-block">
            GALACTIC REPUBLIC
          </h1>
          <div className="mt-4 max-w-[280px] relative">
            <Search className="w-4 h-4 text-glass-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none z-10" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search creatures..."
              className="liquid-pill w-full pl-9 pr-3 py-1.5 rounded-xl text-[13px] placeholder:opacity-65 focus:outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-400/25"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5 mt-4">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setActiveView('shop');
                  setSelectedCategory(cat);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer ${
                  activeView === 'shop' && selectedCategory === cat ? 'liquid-pill-active' : 'liquid-pill'
                }`}
              >
                {cat}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setActiveView('tips')}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer ${activeView === 'tips' ? 'liquid-pill-active' : 'liquid-pill'}`}
            >
              ARK Survival tips
            </button>
          </div>

          {activeView === 'shop' && <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
            {SORT_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSelectedSort(opt.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer ${
                  selectedSort === opt.id ? 'liquid-pill-active' : 'liquid-pill'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>}
        </div>

        {loading ? (
          <div className="liquid-glass-surface rounded-2xl p-12 text-center">
            <p className="text-glass-secondary text-sm">Loading creatures...</p>
          </div>
        ) : loadError ? (
          <div className="liquid-glass-surface rounded-2xl p-12 text-center">
            <p className="text-rose-400 text-sm">Couldn't load creatures. Please refresh.</p>
          </div>
        ) : activeView === 'tips' ? (
          <SurvivalTips tips={tips} />
        ) : filtered.length === 0 ? (
          <div className="liquid-glass-surface rounded-2xl p-12 text-center">
            <p className="text-glass-secondary text-sm font-medium">No creatures match your current search or category filter.</p>
            <button type="button" onClick={clearFilters} className="liquid-primary-btn mt-3 px-4 py-1.5 rounded-xl text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5">
              <X className="w-3.5 h-3.5" />
              Show all creatures
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {filtered.map((c) => (
              <CreatureCard key={c.id} creature={c} onAddToCart={addToCart} />
            ))}
          </div>
        )}
      </main>

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        creatures={creatures}
        onUpdateQty={updateQty}
        onRemove={removeFromCart}
        onClear={clearCart}
      />

      {adminOpen && (
        <AdminPanel
          password={adminPassword}
          creatures={creatures}
          tips={tips}
          backgroundImage={backgroundImage}
          onSaveCreature={handleSaveCreature}
          onDeleteCreature={handleDeleteCreature}
          onSaveTip={handleSaveTip}
          onDeleteTip={handleDeleteTip}
          onSaveBackground={handleSaveBackground}
          onExit={() => setAdminOpen(false)}
        />
      )}
    </>
  );
}
