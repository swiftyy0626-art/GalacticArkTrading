import { BookOpen, ExternalLink, ImageOff } from 'lucide-react';
import type { SurvivalTip } from '@/lib/supabase';

type Props = {
  tips: SurvivalTip[];
};

export default function SurvivalTips({ tips }: Props) {
  return (
    <section className="space-y-4">
      <div className="liquid-glass-surface rounded-2xl p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-400/15 border border-cyan-300/25 flex items-center justify-center shrink-0">
            <BookOpen className="w-5 h-5 text-cyan-300" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-glass-primary">ARK Survival tips</h2>
            <p className="text-sm text-glass-secondary mt-1">Tribe knowledge for better builds, safer tames, and stronger runs.</p>
          </div>
        </div>
      </div>

      {tips.length === 0 ? (
        <div className="liquid-glass-surface rounded-2xl p-12 text-center">
          <BookOpen className="w-8 h-8 mx-auto text-glass-muted opacity-60 mb-2" />
          <p className="text-sm text-glass-secondary">No survival tips have been posted yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {tips.map((tip) => (
            <article key={tip.id} className="liquid-glass-surface rounded-2xl overflow-hidden">
              {tip.image ? (
                <img src={tip.image} alt={tip.title} className="w-full h-44 object-cover" />
              ) : (
                <div className="w-full h-20 bg-black/20 border-b border-white/10 flex items-center justify-center">
                  <ImageOff className="w-6 h-6 text-glass-muted" />
                </div>
              )}
              <div className="p-5">
                <h3 className="text-base font-bold text-glass-primary">{tip.title}</h3>
                <p className="text-sm text-glass-secondary leading-6 mt-3 whitespace-pre-line">{tip.content}</p>
                <div className="mt-4 pt-3 border-t border-white/10 text-[11px] uppercase tracking-wider text-cyan-300 inline-flex items-center gap-1.5">
                  Galactic Republic field notes <ExternalLink className="w-3 h-3" />
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
