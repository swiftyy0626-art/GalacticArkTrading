import { useMemo, useState } from 'react';
import { Copy, Minus, Plus, ShoppingCart, Trash2, X, ArrowLeft, RotateCcw } from 'lucide-react';
import type { Creature } from '@/lib/supabase';
import { formatNumber } from '@/lib/cart';

type CartEntry = { id: string; qty: number };

type Props = {
  open: boolean;
  onClose: () => void;
  cart: CartEntry[];
  creatures: Creature[];
  onUpdateQty: (id: string, delta: number) => void;
  onRemove: (id: string) => void;
  onClear: () => void;
};

export default function CartDrawer({ open, onClose, cart, creatures, onUpdateQty, onRemove, onClear }: Props) {
  const [view, setView] = useState<'cart' | 'invoice'>('cart');
  const [ign, setIgn] = useState('');
  const [copied, setCopied] = useState(false);

  const lines = useMemo(() => {
    return cart
      .map((entry) => {
        const c = creatures.find((item) => item.id === entry.id);
        if (!c) return null;
        return { creature: c, qty: entry.qty, lineTotal: (c.price || 0) * entry.qty };
      })
      .filter((x): x is { creature: Creature; qty: number; lineTotal: number } => x !== null);
  }, [cart, creatures]);

  const grandTotal = lines.reduce((sum, l) => sum + l.lineTotal, 0);
  const totalQty = lines.reduce((sum, l) => sum + l.qty, 0);

  const invoiceText = useMemo(() => {
    const itemLines = lines.map((l) => `- ${l.creature.name} x${l.qty} @ ${l.creature.price} points = ${l.lineTotal} points`);
    return [
      'Galactic Republic - Order',
      ...(ign ? [`In-game name: ${ign}`] : []),
      '',
      ...itemLines,
      '',
      `Total: ${grandTotal} points`,
      '',
      'Paid in points. No real money involved.',
    ].join('\n');
  }, [lines, ign, grandTotal]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(invoiceText);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = invoiceText;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleClose = () => {
    setView('cart');
    onClose();
  };

  const handleNewOrder = () => {
    onClear();
    setIgn('');
    setView('cart');
    handleClose();
  };

  return (
    <>
      <div
        className={`fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-xs transition-opacity ${
          open ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={handleClose}
      />
      <aside
        className={`fixed top-0 right-0 z-50 h-full w-full max-w-[400px] liquid-glass-surface border-l border-white/25 shadow-2xl transition-transform duration-300 ease-out flex flex-col rounded-none ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {view === 'cart' ? (
          <div className="flex flex-col h-full">
            <div className="px-5 pt-5 pb-3 flex items-start justify-between border-b border-white/15">
              <div>
                <h2 className="text-sm font-semibold tracking-wider uppercase text-glass-primary">Cart</h2>
                <p className="text-xs text-glass-muted mt-0.5">
                  {totalQty} {totalQty === 1 ? 'item' : 'items'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleClose}
                className="p-1.5 text-glass-muted hover:text-glass-primary rounded-lg hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-2 divide-y divide-white/10">
              {lines.length === 0 ? (
                <div className="py-16 text-center">
                  <ShoppingCart className="w-8 h-8 mx-auto text-glass-muted opacity-60 mb-2" />
                  <p className="text-sm text-glass-secondary">Your cart is empty.</p>
                  <p className="text-xs text-glass-muted mt-1">Add creatures from the shop to build an order.</p>
                </div>
              ) : (
                lines.map((l) => (
                  <div className="py-3.5 flex items-start gap-3" key={l.creature.id}>
                    <div className="w-12 h-12 rounded-xl bg-black/60 border border-white/15 flex items-center justify-center overflow-hidden shrink-0">
                      {l.creature.image ? (
                        <img src={l.creature.image} alt={l.creature.name} className="w-full h-full object-contain" />
                      ) : (
                        <ShoppingCart className="w-5 h-5 text-glass-muted" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="text-[13px] font-semibold text-glass-primary truncate">{l.creature.name}</h4>
                        <button
                          type="button"
                          onClick={() => onRemove(l.creature.id)}
                          title="Remove item"
                          className="text-glass-muted hover:text-rose-400 p-0.5 cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="flex items-center justify-between mt-2.5">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(l.creature.id, -1)}
                            className="w-7 h-7 rounded-lg border border-sky-400/50 bg-white/10 hover:bg-white/20 text-glass-primary font-semibold text-sm flex items-center justify-center cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-xs font-semibold text-glass-primary min-w-[16px] text-center">{l.qty}</span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(l.creature.id, 1)}
                            className="w-7 h-7 rounded-lg border border-white/20 bg-white/10 hover:bg-white/20 text-glass-primary font-semibold text-sm flex items-center justify-center cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <span className="text-[13px] font-semibold text-glass-primary">{formatNumber(l.lineTotal)} points</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="p-5 border-t border-white/15 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-glass-secondary">Total</span>
                <span className="text-lg font-bold text-glass-primary">{formatNumber(grandTotal)} points</span>
              </div>
              <div>
                <input
                  type="text"
                  value={ign}
                  onChange={(e) => setIgn(e.target.value)}
                  placeholder="Your in-game name (optional)"
                  className="liquid-pill w-full px-3.5 py-2.5 rounded-xl text-sm placeholder:opacity-60 focus:outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-400/25"
                />
              </div>
              <button
                type="button"
                disabled={lines.length === 0}
                onClick={() => setView('invoice')}
                className="liquid-primary-btn w-full py-2.5 rounded-xl font-semibold text-sm cursor-pointer"
              >
                Copy Order for Discord
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col h-full">
            <div className="px-5 pt-5 pb-3 flex items-start justify-between border-b border-white/15">
              <div className="pr-4">
                <h2 className="text-sm font-semibold tracking-wider uppercase text-glass-primary">Order</h2>
                <p className="text-xs text-glass-secondary mt-1 leading-relaxed">
                  Copy this and paste it in Discord to place your order. Points are not real money.
                </p>
              </div>
              <button
                type="button"
                onClick={handleClose}
                className="p-1.5 text-glass-muted hover:text-glass-primary rounded-lg hover:bg-white/10 cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-5 py-3 flex-1 flex flex-col">
              <textarea
                readOnly
                value={invoiceText}
                rows={10}
                className="w-full p-3.5 rounded-xl border border-sky-400/50 bg-slate-950/60 text-slate-100 font-mono-invoice text-[13px] leading-relaxed focus:outline-none resize-y"
              />
            </div>

            <div className="p-5 space-y-2.5 border-t border-white/15">
              <button
                type="button"
                onClick={handleCopy}
                className="liquid-primary-btn w-full py-2.5 rounded-xl font-semibold text-sm cursor-pointer inline-flex items-center justify-center gap-2"
              >
                <Copy className="w-4 h-4" />
                {copied ? 'Copied!' : 'Copy Order for Discord'}
              </button>
              <button
                type="button"
                onClick={() => setView('cart')}
                className="liquid-secondary-btn w-full py-2.5 rounded-xl font-semibold text-sm cursor-pointer inline-flex items-center justify-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to cart
              </button>
              <button
                type="button"
                onClick={handleNewOrder}
                className="liquid-pill w-full py-2.5 rounded-xl font-semibold text-sm cursor-pointer inline-flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                Start a new order
              </button>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
