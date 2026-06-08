import { useState, useEffect, useMemo } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../hooks/useAuth';
import { exportToExcel, exportToPdf } from '../lib/export';
import type { Product, ProductWithPrice } from '../types';
import {
  Search, FileSpreadsheet, FileText,
  Tag, Package, LogOut, ChevronDown, CheckCircle, XCircle
} from 'lucide-react';

export default function ClientDashboard() {
  const { profile, signOut } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [exportLoading, setExportLoading] = useState<'excel' | 'pdf' | null>(null);

  const discountPercent = profile?.price_groups?.discount_percent ?? 0;
  const groupName = profile?.price_groups?.name ?? 'Розница';

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from('products')
        .select('*')
        .eq('in_stock', true)
        .order('category')
        .order('name');
      setProducts((data as Product[]) || []);
      setLoading(false);
    }
    load();
  }, []);

  const productsWithPrice: ProductWithPrice[] = useMemo(() =>
    products.map((p) => ({
      ...p,
      client_price: p.base_price * (1 - discountPercent / 100),
      discount_percent: discountPercent,
    })), [products, discountPercent]);

  const categories = useMemo(() =>
    [...new Set(products.map((p) => p.category).filter(Boolean))],
    [products]);

  const filtered = useMemo(() =>
    productsWithPrice.filter((p) => {
      const q = search.toLowerCase();
      const matchSearch = !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || (p.description ?? '').toLowerCase().includes(q);
      const matchCat = !categoryFilter || p.category === categoryFilter;
      return matchSearch && matchCat;
    }), [productsWithPrice, search, categoryFilter]);

  async function handleExportExcel() {
    setExportLoading('excel');
    exportToExcel(filtered, groupName);
    setExportLoading(null);
  }

  async function handleExportPdf() {
    setExportLoading('pdf');
    await exportToPdf(filtered, groupName, profile?.company_name);
    setExportLoading(null);
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b border-obsidian-800 bg-obsidian-950/80 backdrop-blur-sm sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="font-display text-xl text-amber-400 font-semibold">B2B Portal</span>
            <div className="hidden sm:flex items-center gap-2">
              <div className="w-1 h-4 bg-obsidian-700 rounded-full" />
              <span className="text-obsidian-400 text-sm">{profile?.company_name || profile?.email}</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-amber-400/10 border border-amber-400/20 rounded-sm">
              <Tag className="w-3.5 h-3.5 text-amber-400" />
              <span className="text-amber-400 text-xs font-mono font-medium">{groupName}</span>
              <span className="text-obsidian-600 text-xs">−{discountPercent}%</span>
            </div>
            <button onClick={signOut} className="btn-ghost flex items-center gap-2 text-sm">
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Выйти</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome + discount badge */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end gap-4 justify-between">
          <div>
            <h1 className="font-display text-2xl text-white mb-1">Прайс-лист</h1>
            <p className="text-obsidian-400 text-sm">
              Показаны ваши цены с учётом скидки группы «{groupName}»
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleExportExcel}
              disabled={exportLoading !== null}
              className="btn-secondary flex items-center gap-2 text-sm"
            >
              {exportLoading === 'excel' ? <div className="w-4 h-4 border-2 border-obsidian-400 border-t-transparent rounded-full animate-spin" /> : <FileSpreadsheet className="w-4 h-4 text-green-400" />}
              Excel
            </button>
            <button
              onClick={handleExportPdf}
              disabled={exportLoading !== null}
              className="btn-secondary flex items-center gap-2 text-sm"
            >
              {exportLoading === 'pdf' ? <div className="w-4 h-4 border-2 border-obsidian-400 border-t-transparent rounded-full animate-spin" /> : <FileText className="w-4 h-4 text-red-400" />}
              PDF
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex gap-3 mb-6">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-obsidian-500" />
            <input
              className="input-field pl-9"
              placeholder="Поиск по названию или артикулу..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          {categories.length > 0 && (
            <div className="relative">
              <select
                className="input-field pr-8 appearance-none cursor-pointer"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="">Все категории</option>
                {categories.map((c) => <option key={c} value={c!}>{c}</option>)}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-obsidian-500 pointer-events-none" />
            </div>
          )}
        </div>

        {/* Stats */}
        <div className="flex items-center gap-4 mb-4 text-sm text-obsidian-500">
          <span>{filtered.length} позиций</span>
          {search && <span>· поиск: «{search}»</span>}
          {categoryFilter && <span>· {categoryFilter}</span>}
        </div>

        {/* Products table */}
        {loading ? (
          <div className="space-y-2">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="card h-14 animate-pulse" style={{ animationDelay: `${i * 60}ms` }} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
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
                    <th className="text-left px-4 py-3 text-obsidian-500 font-mono text-xs uppercase tracking-wider">Артикул</th>
                    <th className="text-left px-4 py-3 text-obsidian-500 font-mono text-xs uppercase tracking-wider">Наименование</th>
                    <th className="text-left px-4 py-3 text-obsidian-500 font-mono text-xs uppercase tracking-wider hidden md:table-cell">Категория</th>
                    <th className="text-right px-4 py-3 text-obsidian-500 font-mono text-xs uppercase tracking-wider hidden lg:table-cell">Базовая цена</th>
                    <th className="text-right px-4 py-3 text-obsidian-500 font-mono text-xs uppercase tracking-wider">Ваша цена</th>
                    <th className="text-center px-4 py-3 text-obsidian-500 font-mono text-xs uppercase tracking-wider hidden sm:table-cell">Ед.</th>
                    <th className="text-center px-4 py-3 text-obsidian-500 font-mono text-xs uppercase tracking-wider hidden md:table-cell">Наличие</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((p, i) => (
                    <tr
                      key={p.id}
                      className="border-b border-obsidian-800/50 hover:bg-obsidian-800/30 transition-colors"
                      style={{ animationDelay: `${i * 20}ms` }}
                    >
                      <td className="px-4 py-3">
                        <span className="font-mono text-xs text-obsidian-400">{p.sku}</span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-obsidian-100 font-medium">{p.name}</div>
                        {p.description && (
                          <div className="text-obsidian-500 text-xs mt-0.5 hidden sm:block">{p.description}</div>
                        )}
                      </td>
                      <td className="px-4 py-3 hidden md:table-cell">
                        {p.category && (
                          <span className="tag bg-obsidian-800 text-obsidian-300">{p.category}</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right hidden lg:table-cell">
                        {discountPercent > 0 ? (
                          <span className="text-obsidian-500 line-through text-xs">{p.base_price.toFixed(2)} €</span>
                        ) : (
                          <span className="text-obsidian-300">{p.base_price.toFixed(2)} €</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {discountPercent > 0 && (
                            <span className="tag bg-amber-500/10 text-amber-400 hidden sm:inline-flex">
                              −{discountPercent}%
                            </span>
                          )}
                          <span className="text-white font-semibold font-mono">{p.client_price.toFixed(2)} €</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center text-obsidian-400 hidden sm:table-cell text-xs">{p.unit}</td>
                      <td className="px-4 py-3 text-center hidden md:table-cell">
                        {p.in_stock
                          ? <CheckCircle className="w-4 h-4 text-green-500 mx-auto" />
                          : <XCircle className="w-4 h-4 text-red-600 mx-auto" />
                        }
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
