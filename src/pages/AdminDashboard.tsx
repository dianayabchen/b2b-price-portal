import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../hooks/useAuth';
import type { Profile, PriceGroup, Product } from '../types';
import AdminUsers from '../components/admin/AdminUsers';
import AdminGroups from '../components/admin/AdminGroups';
import AdminProducts from '../components/admin/AdminProducts';
import {
  Users, Tags, Package, LogOut, LayoutDashboard, ChevronRight
} from 'lucide-react';

type Section = 'users' | 'groups' | 'products';

export default function AdminDashboard() {
  const { profile, signOut } = useAuth();
  const [section, setSection] = useState<Section>('users');
  const [users, setUsers] = useState<Profile[]>([]);
  const [groups, setGroups] = useState<PriceGroup[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const loadUsers = useCallback(async () => {
    const { data } = await supabase.from('profiles').select('*, price_groups(*)').order('created_at', { ascending: false });
    setUsers((data as Profile[]) || []);
  }, []);

  const loadGroups = useCallback(async () => {
    const { data } = await supabase.from('price_groups').select('*').order('discount_percent');
    setGroups((data as PriceGroup[]) || []);
  }, []);

  const loadProducts = useCallback(async () => {
    const { data } = await supabase.from('products').select('*').order('category').order('name');
    setProducts((data as Product[]) || []);
  }, []);

  useEffect(() => { loadUsers(); loadGroups(); loadProducts(); }, [loadUsers, loadGroups, loadProducts]);

  const navItems: { id: Section; label: string; icon: React.ReactNode; count?: number }[] = [
    { id: 'users', label: 'Пользователи', icon: <Users className="w-4 h-4" />, count: users.filter(u => !u.is_admin).length },
    { id: 'groups', label: 'Ценовые группы', icon: <Tags className="w-4 h-4" />, count: groups.length },
    { id: 'products', label: 'Товары', icon: <Package className="w-4 h-4" />, count: products.length },
  ];

  const pendingCount = users.filter(u => !u.is_admin && !u.approved).length;

  return (
    <div className="min-h-screen flex">
      {/* Sidebar overlay (mobile) */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/60 z-30 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`fixed top-0 left-0 h-full w-64 bg-obsidian-900 border-r border-obsidian-800 z-40 flex flex-col transform transition-transform duration-200 lg:relative lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-6 border-b border-obsidian-800">
          <div className="font-display text-xl text-amber-400 font-semibold">B2B Portal</div>
          <div className="flex items-center gap-1.5 mt-1">
            <LayoutDashboard className="w-3 h-3 text-obsidian-500" />
            <span className="text-obsidian-500 text-xs">Панель администратора</span>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => { setSection(item.id); setSidebarOpen(false); }}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-sm text-sm transition-all ${
                section === item.id
                  ? 'bg-amber-400/10 text-amber-400 border border-amber-400/20'
                  : 'text-obsidian-300 hover:bg-obsidian-800 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3">
                {item.icon}
                {item.label}
              </div>
              <div className="flex items-center gap-2">
                {item.id === 'users' && pendingCount > 0 && (
                  <span className="flex items-center justify-center w-5 h-5 bg-amber-400 text-obsidian-950 rounded-full text-xs font-bold">
                    {pendingCount}
                  </span>
                )}
                <span className="text-obsidian-600 text-xs font-mono">{item.count}</span>
              </div>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-obsidian-800">
          <div className="text-xs text-obsidian-500 mb-1">{profile?.email}</div>
          <button onClick={signOut} className="btn-ghost flex items-center gap-2 text-sm p-0">
            <LogOut className="w-4 h-4" />
            Выйти
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="border-b border-obsidian-800 bg-obsidian-950 h-14 flex items-center px-4 sm:px-6 gap-4 sticky top-0 z-20">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden btn-ghost p-1"
          >
            <LayoutDashboard className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2 text-sm text-obsidian-400">
            <span>Админ</span>
            <ChevronRight className="w-3 h-3" />
            <span className="text-white">{navItems.find(n => n.id === section)?.label}</span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-auto">
          {section === 'users' && (
            <AdminUsers users={users} groups={groups} onRefresh={loadUsers} />
          )}
          {section === 'groups' && (
            <AdminGroups groups={groups} onRefresh={loadGroups} />
          )}
          {section === 'products' && (
            <AdminProducts products={products} onRefresh={loadProducts} />
          )}
        </main>
      </div>
    </div>
  );
}
