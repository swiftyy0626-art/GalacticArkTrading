import { useState } from 'react';
import { ImageOff, Lock, Pencil, Plus, Save, Trash2, Upload, X, ImageUp, LogOut } from 'lucide-react';
import type { Creature, CreatureStat, SurvivalTip } from '@/lib/supabase';
import { CATEGORIES } from '@/lib/supabase';

type Props = {
  password: string;
  creatures: Creature[];
  tips: SurvivalTip[];
  backgroundImage: string;
  onSaveCreature: (c: Partial<Creature> & { id?: string }) => Promise<void>;
  onDeleteCreature: (id: string) => Promise<void>;
  onSaveTip: (tip: Partial<SurvivalTip> & { id?: string }) => Promise<void>;
  onDeleteTip: (id: string) => Promise<void>;
  onSaveBackground: (url: string) => Promise<void>;
  onExit: () => void;
};

const emptyDraft: Partial<Creature> & { stats: CreatureStat[] } = {
  name: '',
  category: 'Utility',
  level: null,
  gender: '',
  mutations: '',
  price: 0,
  image: '',
  notes: '',
  stats: [
    { label: 'HP', value: '' },
    { label: 'Melee', value: '' },
    { label: 'Weight', value: '' },
    { label: 'Stamina', value: '' },
  ],
  sort_order: 0,
};

export default function AdminPanel({
  password,
  creatures,
  tips,
  backgroundImage,
  onSaveCreature,
  onDeleteCreature,
  onSaveTip,
  onDeleteTip,
  onSaveBackground,
  onExit,
}: Props) {
  const [authed, setAuthed] = useState(false);
  const [pwInput, setPwInput] = useState('');
  const [pwError, setPwError] = useState(false);

  const [editing, setEditing] = useState<Partial<Creature> & { stats: CreatureStat[] } | null>(null);
  const [editingTip, setEditingTip] = useState<Partial<SurvivalTip> | null>(null);
  const [saving, setSaving] = useState(false);
  const [bgUrl, setBgUrl] = useState(backgroundImage || '');
  const [bgSaving, setBgSaving] = useState(false);
  const [msg, setMsg] = useState('');

  const handleLogin = () => {
    if (pwInput === password) {
      setAuthed(true);
      setPwError(false);
    } else {
      setPwError(true);
    }
  };

  const flash = (m: string) => {
    setMsg(m);
    setTimeout(() => setMsg(''), 2000);
  };

  const startEdit = (c: Creature) => {
    setEditing({ ...c, stats: c.stats && c.stats.length ? c.stats : emptyDraft.stats });
  };

  const startNew = () => {
    setEditing({ ...emptyDraft, sort_order: creatures.length });
  };

  const handleSave = async () => {
    if (!editing || !editing.name || !editing.name.trim()) {
      flash('Name is required');
      return;
    }
    setSaving(true);
    try {
      await onSaveCreature(editing);
      flash(editing.id ? 'Creature updated' : 'Creature added');
      setEditing(null);
    } catch {
      flash('Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this creature? This cannot be undone.')) return;
    try {
      await onDeleteCreature(id);
      flash('Creature deleted');
    } catch {
      flash('Delete failed');
    }
  };

  const handleTipSave = async () => {
    if (!editingTip || !editingTip.title?.trim()) {
      flash('Tip title is required');
      return;
    }
    setSaving(true);
    try {
      await onSaveTip(editingTip);
      flash(editingTip.id ? 'Tip updated' : 'Tip added');
      setEditingTip(null);
    } catch {
      flash('Tip save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleTipDelete = async (id: string) => {
    if (!confirm('Delete this survival tip? This cannot be undone.')) return;
    try {
      await onDeleteTip(id);
      flash('Tip deleted');
    } catch {
      flash('Tip delete failed');
    }
  };

  const handleBgSave = async () => {
    setBgSaving(true);
    try {
      await onSaveBackground(bgUrl);
      flash('Background updated');
    } catch {
      flash('Background save failed');
    } finally {
      setBgSaving(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, isCreature: boolean) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result as string;
      if (isCreature && editing) {
        setEditing({ ...editing, image: dataUrl });
      } else {
        setBgUrl(dataUrl);
      }
    };
    reader.readAsDataURL(file);
  };

  if (!authed) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
        <div className="liquid-glass-surface rounded-2xl max-w-sm w-full p-6">
          <div className="flex items-center gap-2 mb-4">
            <Lock className="w-5 h-5 text-sky-400" />
            <h3 className="font-bold text-glass-primary">Admin Mode</h3>
          </div>
          <p className="text-xs text-glass-secondary mb-4">Enter the admin password to manage the shop.</p>
          <input
            type="password"
            value={pwInput}
            onChange={(e) => {
              setPwInput(e.target.value);
              setPwError(false);
            }}
            onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
            placeholder="Password"
            className="admin-field mb-2"
            autoFocus
          />
          {pwError && <p className="text-xs text-rose-400 mb-2">Incorrect password.</p>}
          <div className="flex gap-2">
            <button type="button" onClick={handleLogin} className="liquid-primary-btn flex-1 py-2 rounded-xl text-sm font-semibold cursor-pointer">
              Unlock
            </button>
            <button type="button" onClick={onExit} className="liquid-secondary-btn px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer">
              Cancel
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
      <div className="max-w-[1100px] mx-auto px-4 sm:px-6 py-6">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-lg font-bold brand-title-gradient inline-block">Admin Mode</h2>
            <p className="text-xs text-glass-secondary mt-0.5">Add, edit, or delete creatures and change the background. Changes save automatically.</p>
          </div>
          <button type="button" onClick={onExit} className="liquid-secondary-btn px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5">
            <LogOut className="w-3.5 h-3.5" />
            Exit Admin
          </button>
        </div>

        {msg && (
          <div className="liquid-glass-surface rounded-xl px-4 py-2 mb-4 text-xs font-medium text-sky-300">{msg}</div>
        )}

        {/* Background control */}
        <div className="liquid-glass-surface rounded-2xl p-4 mb-5">
          <h3 className="text-sm font-semibold text-glass-primary mb-3 inline-flex items-center gap-2">
            <ImageUp className="w-4 h-4 text-sky-400" />
            Background Image
          </h3>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="url"
              value={bgUrl.startsWith('data:') ? '' : bgUrl}
              onChange={(e) => setBgUrl(e.target.value)}
              placeholder="Paste an image URL"
              className="admin-field flex-1"
            />
            <label className="liquid-secondary-btn px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer inline-flex items-center justify-center gap-1.5">
              <Upload className="w-3.5 h-3.5" />
              Upload
              <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileUpload(e, false)} />
            </label>
            <button type="button" disabled={bgSaving} onClick={handleBgSave} className="liquid-primary-btn px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer">
              {bgSaving ? 'Saving...' : 'Save background'}
            </button>
          </div>
          {bgUrl && (
            <div className="mt-3 w-full h-28 rounded-xl bg-black/60 border border-white/15 overflow-hidden">
              <img src={bgUrl} alt="bg preview" className="w-full h-full object-cover" />
            </div>
          )}
        </div>

        {/* Survival tips */}
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-glass-primary">ARK Survival tips ({tips.length})</h3>
          <button type="button" onClick={() => setEditingTip({ title: '', content: '', image: '', sort_order: tips.length })} className="liquid-primary-btn px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5">
            <Plus className="w-3.5 h-3.5" />
            Add tip
          </button>
        </div>
        <div className="space-y-2 mb-6">
          {tips.map((tip) => (
            <div key={tip.id} className="liquid-glass-surface rounded-xl p-3 flex items-center gap-3">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-glass-primary truncate">{tip.title}</p>
                <p className="text-xs text-glass-muted truncate">{tip.content || 'No content yet'}</p>
              </div>
              <button type="button" onClick={() => setEditingTip({ ...tip })} className="liquid-secondary-btn p-2 rounded-lg cursor-pointer"><Pencil className="w-4 h-4" /></button>
              <button type="button" onClick={() => handleTipDelete(tip.id)} className="liquid-danger-btn p-2 rounded-lg cursor-pointer"><Trash2 className="w-4 h-4" /></button>
            </div>
          ))}
          {tips.length === 0 && <p className="text-sm text-glass-muted text-center py-6">No tips yet. Add your first survival guide.</p>}
        </div>

        {/* Creature list */}
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-glass-primary">Creatures ({creatures.length})</h3>
          <button type="button" onClick={startNew} className="liquid-primary-btn px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5">
            <Plus className="w-3.5 h-3.5" />
            Add creature
          </button>
        </div>

        <div className="space-y-2 mb-6">
          {creatures.map((c) => (
            <div key={c.id} className="liquid-glass-surface rounded-xl p-3 flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg bg-black/60 border border-white/15 flex items-center justify-center overflow-hidden shrink-0">
                {c.image ? (
                  <img src={c.image} alt={c.name} className="w-full h-full object-contain" />
                ) : (
                  <ImageOff className="w-5 h-5 text-glass-muted" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-glass-primary truncate">{c.name}</p>
                <p className="text-xs text-glass-muted">
                  {c.category} • {c.price.toLocaleString()} points
                </p>
              </div>
              <button type="button" onClick={() => startEdit(c)} className="liquid-secondary-btn p-2 rounded-lg cursor-pointer">
                <Pencil className="w-4 h-4" />
              </button>
              <button type="button" onClick={() => handleDelete(c.id)} className="liquid-danger-btn p-2 rounded-lg cursor-pointer">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
          {creatures.length === 0 && <p className="text-sm text-glass-muted text-center py-8">No creatures yet. Add your first one.</p>}
        </div>
      </div>

      {/* Tip editor modal */}
      {editingTip && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
          <div className="liquid-glass-surface rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/15 sticky top-0 bg-slate-950/40">
              <h3 className="font-bold text-glass-primary">{editingTip.id ? 'Edit Survival Tip' : 'New Survival Tip'}</h3>
              <button type="button" onClick={() => setEditingTip(null)} className="p-1.5 rounded-lg text-glass-muted hover:text-glass-primary hover:bg-white/10 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-5 space-y-3">
              <div><label className="block text-[11px] font-semibold uppercase tracking-wider text-glass-muted mb-1">Title</label><input className="admin-field" value={editingTip.title || ''} onChange={(e) => setEditingTip({ ...editingTip, title: e.target.value })} /></div>
              <div><label className="block text-[11px] font-semibold uppercase tracking-wider text-glass-muted mb-1">Tip content</label><textarea className="admin-field min-h-[180px]" value={editingTip.content || ''} onChange={(e) => setEditingTip({ ...editingTip, content: e.target.value })} placeholder="Share a useful ARK strategy..." /></div>
              <div><label className="block text-[11px] font-semibold uppercase tracking-wider text-glass-muted mb-1">Image URL</label><input className="admin-field" value={editingTip.image || ''} onChange={(e) => setEditingTip({ ...editingTip, image: e.target.value })} placeholder="Optional image URL" /></div>
              <div><label className="block text-[11px] font-semibold uppercase tracking-wider text-glass-muted mb-1">Sort order</label><input type="number" className="admin-field" value={editingTip.sort_order ?? 0} onChange={(e) => setEditingTip({ ...editingTip, sort_order: Number(e.target.value) })} /></div>
              <div className="flex gap-2 pt-2">
                <button type="button" disabled={saving} onClick={handleTipSave} className="liquid-primary-btn flex-1 py-2.5 rounded-xl text-sm font-semibold cursor-pointer inline-flex items-center justify-center gap-1.5"><Save className="w-4 h-4" />{saving ? 'Saving...' : 'Save tip'}</button>
                <button type="button" onClick={() => setEditingTip(null)} className="liquid-secondary-btn px-4 py-2.5 rounded-xl text-sm font-semibold cursor-pointer">Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Editor modal */}
      {editing && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
          <div className="liquid-glass-surface rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/15 sticky top-0 bg-slate-950/40">
              <h3 className="font-bold text-glass-primary">{editing.id ? 'Edit Creature' : 'New Creature'}</h3>
              <button type="button" onClick={() => setEditing(null)} className="p-1.5 rounded-lg text-glass-muted hover:text-glass-primary hover:bg-white/10 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-3">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-glass-muted mb-1">Name</label>
                <input className="admin-field" value={editing.name || ''} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-glass-muted mb-1">Category</label>
                  <select
                    className="admin-field"
                    value={editing.category || 'Utility'}
                    onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                  >
                    {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                      <option key={c} value={c} className="bg-slate-900">
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-glass-muted mb-1">Price (points)</label>
                  <input
                    type="number"
                    className="admin-field"
                    value={editing.price ?? 0}
                    onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-glass-muted mb-1">Level</label>
                  <input
                    type="number"
                    className="admin-field"
                    value={editing.level ?? ''}
                    onChange={(e) => setEditing({ ...editing, level: e.target.value === '' ? null : Number(e.target.value) })}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-glass-muted mb-1">Gender</label>
                  <input className="admin-field" value={editing.gender || ''} onChange={(e) => setEditing({ ...editing, gender: e.target.value })} />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-glass-muted mb-1">Sort order</label>
                  <input
                    type="number"
                    className="admin-field"
                    value={editing.sort_order ?? 0}
                    onChange={(e) => setEditing({ ...editing, sort_order: Number(e.target.value) })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-glass-muted mb-1">Mutations</label>
                <input className="admin-field" value={editing.mutations || ''} onChange={(e) => setEditing({ ...editing, mutations: e.target.value })} />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-glass-muted mb-1">Notes</label>
                <textarea className="admin-field" value={editing.notes || ''} onChange={(e) => setEditing({ ...editing, notes: e.target.value })} />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-glass-muted mb-1">Image (URL or upload)</label>
                <div className="flex gap-2 mb-2">
                  <input className="admin-field flex-1" value={editing.image?.startsWith('data:') ? '' : editing.image || ''} onChange={(e) => setEditing({ ...editing, image: e.target.value })} placeholder="Image URL" />
                  <label className="liquid-secondary-btn px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5">
                    <Upload className="w-3.5 h-3.5" />
                    Upload
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileUpload(e, true)} />
                  </label>
                </div>
                {editing.image && (
                  <div className="w-full h-32 rounded-xl bg-black/60 border border-white/15 overflow-hidden">
                    <img src={editing.image} alt="preview" className="w-full h-full object-contain" />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-glass-muted mb-2">Custom Stats (up to 4)</label>
                <div className="grid grid-cols-2 gap-2">
                  {editing.stats.map((s, i) => (
                    <div key={i} className="flex gap-1.5">
                      <input
                        className="admin-field"
                        placeholder="Label"
                        value={s.label}
                        onChange={(e) => {
                          const stats = [...editing.stats];
                          stats[i] = { ...stats[i], label: e.target.value };
                          setEditing({ ...editing, stats });
                        }}
                      />
                      <input
                        className="admin-field w-24"
                        placeholder="Value"
                        value={s.value as string}
                        onChange={(e) => {
                          const stats = [...editing.stats];
                          stats[i] = { ...stats[i], value: e.target.value };
                          setEditing({ ...editing, stats });
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button type="button" disabled={saving} onClick={handleSave} className="liquid-primary-btn flex-1 py-2.5 rounded-xl text-sm font-semibold cursor-pointer inline-flex items-center justify-center gap-1.5">
                  <Save className="w-4 h-4" />
                  {saving ? 'Saving...' : 'Save creature'}
                </button>
                <button type="button" onClick={() => setEditing(null)} className="liquid-secondary-btn px-4 py-2.5 rounded-xl text-sm font-semibold cursor-pointer">
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
