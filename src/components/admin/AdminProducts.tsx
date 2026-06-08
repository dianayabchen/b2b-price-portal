import { useState, useRef, FormEvent } from 'react';
import { supabase } from '../../lib/supabase';
import { importFromExcel, exportToExcel } from '../../lib/export';
import type { Product } from '../../types';
import {
  Plus, Pencil, Trash2, Check, X, Upload, Download,
  FileSpreadsheet, Package, Search, ChevronDown, AlertCircle
} from 'lucide-react';

interface Props {
  products: Product[];
  onRefresh: () => void;
}

const EMPTY_FORM = { sku: '', name: '', description: '', category: '', base_price: '', unit: 'шт.', in_stock: true };

export default function AdminProducts({ products, onRefresh }: Props) {
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [adding, setAdding] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const [importError, setImportError] = useState('');
  const [importSuccess, setImportSuccess] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const categories = [...new Set(products.map((p) => p.category).filter(Boolean))];

  const filtered = products.filter((p) => {
    const q = search.toLowerCase();
    const ms = !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
    const mc = !catFilter || p.category === catFilter;
    return ms && mc;
  });

  function startAdd() {
    setForm(EMPTY_FORM);
    setAdding(true);
    setEditId(null);
  }

  function startEdit(p: Product) {
    setForm({
      sku: p.sku, name: p.name, description: p.description || '',
      category: p.category || '', base_price: String(p.base_price),
      unit: p.unit, in_stock: p.in_stock,
    });
    setEditId(p.id);
    setAdding(false);
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    const payload = {
      sku: form.sku.trim(),
      name: form.name.trim(),
      description: form.description.trim() || null,
      category: form.category.trim() || null,
      base_price: parseFloat(form.base_price),
      unit: form.unit.trim() || 'шт.',
      in_stock: form.in_stock,
    };
    if (editId) {
      await supabase.from('products').update(payload).eq('id', editId);
    } else {
      await supabase.from('products').insert(payload);
    }
    setAdding(false);
    setEditId(null);
    onRefresh();
    setSaving(false);
  }

  async function handleDelete(id: string) {
    if (!confirm('Удалить товар?')) return;
    setDeleting(id);
    await supabase.from('products').delete().eq('id', id);
    onRefresh();
    setDeleting(null);
  }

  async function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImporting(true);
    setImportError('');
    setImportSuccess('');
    try {
      const rows = await importFromExcel(file);
      if (rows.length === 0) { setImportError('Нет подходящих данных. Проверьте колонки: Артикул, Наименование, Базовая цена.'); return; }
      // Upsert by SKU
      const { error } = await supabase.from('products').upsert(rows, { onConflict: 'sku' });
      if (error) { setImportError(error.message); return; }
      setImportSuccess(`Импортировано ${rows.length} товаров.`);
      onRefresh();
    } catch (err) {
      setImportError('Ошибка чтения файла. Поддерживается .xlsx, .xls');
    } finally {
      setImporting(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  function handleExport() {
    const data = products.map((p) => ({ ...p, client_price: p.base_price, discount_percent: 0 }));
    exportToExcel(data, 'all-products');
  }

  const FormFields = () => (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
      <div>
        <label className="block text-xs text-obsidian-400 mb-1.5">Артикул *</label>
        <input className="input-field" placeholder="PRD-001" value={form.sku} onChange={(e) => setForm(f => ({...f, sku: e.target.value}))} required />
      </div>
      <div className="col-span-2 sm:col-span-2">
        <label className="block text-xs text-obsidian-400 mb-1.5">Наименование *</label>
        <input className="input-field" placeholder="Название товара" value={form.name} onChange={(e) => setForm(f => ({...f, name: e.target.value}))} required />
      </div>
      <div className="col-span-2 sm:col-span-3">
        <label className="block text-xs text-obsidian-400 mb-1.5">Описание</label>
        <input className="input-field" placeholder="Необязательно" value={form.description} onChange={(e) => setForm(f => ({...f, description: e.target.value}))} />
      </div>
      <div>
        <label className="block text-xs text-obsidian-400 mb-1.5">Категория</label>
        <input className="input-field" placeholder="Насосы" value={form.category} onChange={(e) => setForm(f => ({...f, category: e.target.value}))} />
      </div>
      <div>
        <label className="block text-xs text-obsidian-400 mb-1.5">Базовая цена (€) *</label>
        <input type="number" min="0" step="0.01" className="input-field" placeholder="0.00" value={form.base_price} onChange={(e) => setForm(f => ({...f, base_price: e.target.value}))} required />
      </div>
      <div>
        <label className="block text-xs text-obsidian-400 mb-1.5">Единица</label>
        <input className="input-field" placeholder="шт." value={form.unit} onChange={(e) => setForm(f => ({...f, unit: e.target.value}))} />
      </div>
      <div className="flex items-center gap-3">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            className="w-4 h-4 accent-amber-400"
            checked={form.in_stock}
            onChange={(e) => setForm(f => ({...f, in_stock: e.target.checked}))}
          />
          <span className="text-sm text-obsidian-300">В наличии</span>
        </label>
      </div>
      <div className="col-span-2 sm:col-span-3 flex gap-2">
        <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2 text-sm">
          <Check className="w-4 h-4" />
          {saving ? 'Сохранение...' : 'Сохранить'}
        </button>
        <button type="button" onClick={() => { setAdding(false); setEditId(null); }} className="btn-secondary flex items-center gap-2 text-sm">
          <X className="w-4 h-4" />
          Отмена
        </button>
      </div>
    </div>
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl text-white mb-1">Товары</h2>
          <p className="text-obsidian-400 text-sm">{products.length} позиций в каталоге</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input ref={fileRef} type="file" accept=".xlsx,.xls" className="hidden" onChange={handleImport} />
          <button
            onClick={() => fileRef.current?.click()}
            disabled={importing}
            className="btn-secondary flex items-center gap-2 text-sm"
          >
            {importing
              ? <div className="w-4 h-4 border-2 border-obsidian-400 border-t-transparent rounded-full animate-spin" />
              : <Upload className="w-4 h-4 text-green-400" />
            }
            Импорт Excel
          </button>
          <button onClick={handleExport} className="btn-secondary flex items-center gap-2 text-sm">
            <Download className="w-4 h-4 text-blue-400" />
            Экспорт
          </button>
          <button onClick={startAdd} className="btn-primary flex items-center gap-2 text-sm">
            <Plus className="w-4 h-4" />
            Добавить
          </button>
        </div>
      </div>

      {/* Import messages */}
      {importError && (
        <div className="flex items-center gap-3 bg-red-950/40 border border-red-800 rounded-sm px-4 py-3 text-red-300 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {importError}
        </div>
      )}
      {importSuccess && (
        <div className="flex items-center gap-3 bg-green-950/40 border border-green-800 rounded-sm px-4 py-3 text-green-300 text-sm">
          <FileSpreadsheet className="w-4 h-4 shrink-0" />
          {importSuccess}
        </div>
      )}

      {/* Excel format hint */}
      <div className="card p-4 text-xs text-obsidian-500">
        <span className="font-mono text-obsidian-400">Формат Excel:</span> колонки —{' '}
        <span className="text-obsidian-300">Артикул, Наименование, Описание, Категория, Базовая цена, Единица, В наличии (Да/Нет)</span>
      </div>

      {/* Add form */}
      {adding && (
        <div className="card p-6 border-amber-400/20 animate-slide-up">
          <h3 className="font-display text-lg text-white mb-4">Новый товар</h3>
          <form onSubmit={handleSave}><FormFields /></form>
        </div>
      )}

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-obsidian-500" />
          <input className="input-field pl-9" placeholder="Поиск..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        {categories.length > 0 && (
          <div className="relative">
            <select className="input-field pr-8 appearance-none cursor-pointer" value={catFilter} onChange={(e) => setCatFilter(e.target.value)}>
              <option value="">Все категории</option>
              {categories.map((c) => <option key={c} value={c!}>{c}</option>)}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-obsidian-500 pointer-events-none" />
          </div>
        )}
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="text-center py-20">
          <Package className="w-12 h-12 text-obsidian-700 mx-auto mb-4" />
          <p className="text-obsidian-400">Товары не найдены</p>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-obsidian-800">
                  <th className="text-left px-4 py-3 text-obsidian-500 font-mono text-xs uppercase">Артикул</th>
                  <th className="text-left px-4 py-3 text-obsidian-500 font-mono text-xs uppercase">Наименование</th>
                  <th className="text-left px-4 py-3 text-obsidian-500 font-mono text-xs uppercase hidden md:table-cell">Категория</th>
                  <th className="text-right px-4 py-3 text-obsidian-500 font-mono text-xs uppercase">Цена (€)</th>
                  <th className="text-center px-4 py-3 text-obsidian-500 font-mono text-xs uppercase hidden sm:table-cell">Ед.</th>
                  <th className="text-center px-4 py-3 text-obsidian-500 font-mono text-xs uppercase hidden sm:table-cell">Наличие</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => (
                  editId === p.id ? (
                    <tr key={p.id} className="bg-obsidian-800/50">
                      <td colSpan={7} className="px-4 py-4">
                        <form onSubmit={handleSave}><FormFields /></form>
                      </td>
                    </tr>
                  ) : (
                    <tr key={p.id} className="border-b border-obsidian-800/50 hover:bg-obsidian-800/20">
                      <td className="px-4 py-3 font-mono text-xs text-obsidian-400">{p.sku}</td>
                      <td className="px-4 py-3">
                        <div className="text-obsidian-100 font-medium">{p.name}</div>
                        {p.description && <div className="text-obsidian-500 text-xs mt-0.5 hidden sm:block">{p.description}</div>}
                      </td>
                      <td className="px-4 py-3 hidden md:table-cell">
                        {p.category && <span className="tag bg-obsidian-800 text-obsidian-300">{p.category}</span>}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-amber-400 font-medium">{p.base_price.toFixed(2)}</td>
                      <td className="px-4 py-3 text-center text-obsidian-400 text-xs hidden sm:table-cell">{p.unit}</td>
                      <td className="px-4 py-3 text-center hidden sm:table-cell">
                        <span className={`tag ${p.in_stock ? 'bg-green-950/50 text-green-400' : 'bg-red-950/50 text-red-400'}`}>
                          {p.in_stock ? 'Да' : 'Нет'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <button onClick={() => startEdit(p)} className="btn-ghost p-1.5" title="Редактировать">
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(p.id)}
                            disabled={deleting === p.id}
                            className="btn-ghost p-1.5 text-red-500 hover:text-red-400"
                            title="Удалить"
                          >
                            {deleting === p.id
                              ? <div className="w-3.5 h-3.5 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
                              : <Trash2 className="w-3.5 h-3.5" />
                            }
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
