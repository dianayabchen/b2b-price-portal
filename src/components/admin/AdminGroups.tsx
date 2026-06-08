import { useState, FormEvent } from 'react';
import { supabase } from '../../lib/supabase';
import type { PriceGroup } from '../../types';
import { Plus, Pencil, Trash2, Check, X, Tags } from 'lucide-react';

interface Props {
  groups: PriceGroup[];
  onRefresh: () => void;
}

const BASE_PRICE_EXAMPLE = 100;

export default function AdminGroups({ groups, onRefresh }: Props) {
  const [adding, setAdding] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', discount_percent: '0', description: '' });
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  function startAdd() {
    setForm({ name: '', discount_percent: '0', description: '' });
    setAdding(true);
    setEditId(null);
  }

  function startEdit(g: PriceGroup) {
    setForm({ name: g.name, discount_percent: String(g.discount_percent), description: g.description || '' });
    setEditId(g.id);
    setAdding(false);
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    const payload = {
      name: form.name.trim(),
      discount_percent: parseFloat(form.discount_percent),
      description: form.description.trim() || null,
    };
    if (editId) {
      await supabase.from('price_groups').update(payload).eq('id', editId);
    } else {
      await supabase.from('price_groups').insert(payload);
    }
    setAdding(false);
    setEditId(null);
    onRefresh();
    setSaving(false);
  }

  async function handleDelete(id: string) {
    if (!confirm('Удалить группу? Пользователи группы потеряют привязку.')) return;
    setDeleting(id);
    await supabase.from('price_groups').delete().eq('id', id);
    onRefresh();
    setDeleting(null);
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="font-display text-2xl text-white mb-1">Ценовые группы</h2>
          <p className="text-obsidian-400 text-sm">Создание и управление скидками для групп клиентов</p>
        </div>
        <button onClick={startAdd} className="btn-primary flex items-center gap-2 text-sm">
          <Plus className="w-4 h-4" />
          Добавить группу
        </button>
      </div>

      {/* Example */}
      <div className="card p-4 border-amber-400/10">
        <div className="text-xs text-obsidian-500 uppercase tracking-wider mb-3 font-mono">
          Пример расчёта (базовая цена {BASE_PRICE_EXAMPLE} €)
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {groups.map((g) => (
            <div key={g.id} className="bg-obsidian-800 rounded-sm p-3 text-center">
              <div className="text-xs text-obsidian-400 mb-1">{g.name}</div>
              <div className="text-amber-400 font-mono font-medium text-lg">
                {(BASE_PRICE_EXAMPLE * (1 - g.discount_percent / 100)).toFixed(0)} €
              </div>
              <div className="text-obsidian-500 text-xs">−{g.discount_percent}%</div>
            </div>
          ))}
        </div>
      </div>

      {/* Add form */}
      {adding && (
        <div className="card p-6 border-amber-400/20 animate-slide-up">
          <h3 className="font-display text-lg text-white mb-4">Новая группа</h3>
          <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs text-obsidian-400 mb-1.5">Название</label>
              <input
                className="input-field"
                placeholder="VIP клиенты"
                value={form.name}
                onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))}
                required
              />
            </div>
            <div>
              <label className="block text-xs text-obsidian-400 mb-1.5">Скидка (%)</label>
              <input
                type="number"
                min="0"
                max="100"
                step="0.5"
                className="input-field"
                placeholder="0"
                value={form.discount_percent}
                onChange={(e) => setForm(f => ({ ...f, discount_percent: e.target.value }))}
                required
              />
            </div>
            <div>
              <label className="block text-xs text-obsidian-400 mb-1.5">Описание</label>
              <input
                className="input-field"
                placeholder="Необязательно"
                value={form.description}
                onChange={(e) => setForm(f => ({ ...f, description: e.target.value }))}
              />
            </div>
            <div className="sm:col-span-3 flex gap-2">
              <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2 text-sm">
                <Check className="w-4 h-4" />
                {saving ? 'Сохранение...' : 'Сохранить'}
              </button>
              <button type="button" onClick={() => setAdding(false)} className="btn-secondary flex items-center gap-2 text-sm">
                <X className="w-4 h-4" />
                Отмена
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Groups list */}
      {groups.length === 0 ? (
        <div className="text-center py-20">
          <Tags className="w-12 h-12 text-obsidian-700 mx-auto mb-4" />
          <p className="text-obsidian-400">Нет ценовых групп</p>
        </div>
      ) : (
        <div className="space-y-3">
          {groups.map((g) => (
            <div key={g.id}>
              {editId === g.id ? (
                <div className="card p-5 border-amber-400/20 animate-slide-up">
                  <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs text-obsidian-400 mb-1.5">Название</label>
                      <input
                        className="input-field"
                        value={form.name}
                        onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))}
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-obsidian-400 mb-1.5">Скидка (%)</label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        step="0.5"
                        className="input-field"
                        value={form.discount_percent}
                        onChange={(e) => setForm(f => ({ ...f, discount_percent: e.target.value }))}
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-obsidian-400 mb-1.5">Описание</label>
                      <input
                        className="input-field"
                        value={form.description}
                        onChange={(e) => setForm(f => ({ ...f, description: e.target.value }))}
                      />
                    </div>
                    <div className="sm:col-span-3 flex gap-2">
                      <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2 text-sm">
                        <Check className="w-4 h-4" />
                        {saving ? 'Сохранение...' : 'Сохранить'}
                      </button>
                      <button type="button" onClick={() => setEditId(null)} className="btn-secondary flex items-center gap-2 text-sm">
                        <X className="w-4 h-4" />
                        Отмена
                      </button>
                    </div>
                  </form>
                </div>
              ) : (
                <div className="card p-4 flex items-center gap-4 hover:border-obsidian-700 transition-colors">
                  <div className="flex-1 flex items-center gap-4">
                    <div className="w-14 h-14 rounded-sm bg-obsidian-800 flex flex-col items-center justify-center shrink-0">
                      <span className="text-amber-400 font-mono font-bold text-lg leading-none">
                        {(BASE_PRICE_EXAMPLE * (1 - g.discount_percent / 100)).toFixed(0)}
                      </span>
                      <span className="text-obsidian-600 text-xs">€</span>
                    </div>
                    <div>
                      <div className="text-white font-medium">{g.name}</div>
                      {g.description && <div className="text-obsidian-500 text-xs mt-0.5">{g.description}</div>}
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="text-amber-400 font-mono font-medium">−{g.discount_percent}%</div>
                      <div className="text-obsidian-600 text-xs">скидка</div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => startEdit(g)}
                        className="btn-ghost p-2"
                        title="Редактировать"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(g.id)}
                        disabled={deleting === g.id}
                        className="btn-ghost p-2 text-red-500 hover:text-red-400"
                        title="Удалить"
                      >
                        {deleting === g.id
                          ? <div className="w-4 h-4 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
                          : <Trash2 className="w-4 h-4" />
                        }
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
