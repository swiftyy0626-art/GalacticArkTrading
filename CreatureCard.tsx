import { ImageOff, Plus } from 'lucide-react';
import type { Creature } from '@/lib/supabase';
import { formatNumber } from '@/lib/cart';

type Props = {
  creature: Creature;
  onAddToCart: (creature: Creature) => void;
};

function StatValue({ value }: { value: string | number | null }) {
  return <>{value !== null && value !== undefined && value !== '' ? value : '—'}</>;
}

export default function CreatureCard({ creature, onAddToCart }: Props) {
  const levelText = creature.level !== null && creature.level !== undefined ? `Level ${creature.level}` : 'Level —';
  const genderText = creature.gender ? ` • ${creature.gender}` : '';
  const subline = `${creature.category} • ${levelText}${genderText}`;
  const stats = (creature.stats || []).slice(0, 4);

  return (
    <article className="liquid-glass-surface creature-card p-3.5 flex flex-col justify-between rounded-[20px]">
      <div>
        <div className="w-full h-44 rounded-xl bg-black/60 border border-white/15 flex items-center justify-center overflow-hidden">
          {creature.image ? (
            <img
              src={creature.image}
              alt={creature.name}
              className="w-full h-full object-contain"
              onError={(e) => {
                const img = e.currentTarget;
                img.style.display = 'none';
                const fallback = img.nextElementSibling as HTMLElement | null;
                if (fallback) fallback.style.display = 'flex';
              }}
            />
          ) : null}
          <div
            className="w-full h-full flex flex-col items-center justify-center text-glass-muted gap-1.5"
            style={{ display: creature.image ? 'none' : 'flex' }}
          >
            <ImageOff className="w-8 h-8 opacity-80" />
            <span className="text-[11px] font-medium opacity-75">{creature.category}</span>
          </div>
        </div>

        <div className="mt-3">
          <h2 className="text-[15px] font-semibold text-glass-primary leading-snug">{creature.name}</h2>
          <p className="text-xs text-glass-secondary mt-0.5">{subline}</p>
          {creature.mutations ? (
            <div className="mt-2.5">
              <span className="inline-block px-2.5 py-0.5 rounded-full border border-white/25 bg-white/10 text-[11px] font-medium text-glass-primary">
                Mutations: {creature.mutations}
              </span>
            </div>
          ) : null}
        </div>

        <div className="grid grid-cols-2 gap-2 text-center my-4">
          {stats.length > 0 ? (
            stats.map((s, i) => (
              <div className="glass-stat-cell" key={i}>
                <div className="text-[10px] font-semibold tracking-wider uppercase text-glass-muted">{s.label}</div>
                <div className="text-sm font-bold text-glass-primary mt-0.5">
                  <StatValue value={s.value} />
                </div>
              </div>
            ))
          ) : (
            <p className="col-span-2 text-xs text-glass-muted py-2">No stats listed</p>
          )}
        </div>
      </div>

      <div>
        <div className="text-[13px] font-bold text-glass-primary mb-2.5">{formatNumber(creature.price)} points</div>
        <button
          type="button"
          onClick={() => onAddToCart(creature)}
          className="liquid-primary-btn w-full py-2 rounded-xl text-xs font-semibold cursor-pointer inline-flex items-center justify-center gap-1.5"
        >
          <Plus className="w-3.5 h-3.5" />
          Add to cart
        </button>
      </div>
    </article>
  );
}
