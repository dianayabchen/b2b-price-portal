import { useState } from 'react';
import { supabase } from '../../lib/supabase';
import type { Profile, PriceGroup } from '../../types';
import { UserCheck, UserX, ChevronDown, Search, Users } from 'lucide-react';

interface Props {
  users: Profile[];
  groups: PriceGroup[];
  onRefresh: () => void;
}

export default function AdminUsers({ users, groups, onRefresh }: Props) {
  const [search, setSearch] = useState('');
  const [updating, setUpdating] = useState<string | null>(null);

  const clients = users.filter((u) => !u.is_admin);

  const filtered = clients.filter((u) => {
    const q = search.toLowerCase();
    return !q || u.email.includes(q) || (u.company_name ?? '').toLowerCase().includes(q) || (u.contact_name ?? '').toLowerCase().includes(q);
  });

  async function toggleApproved(user: Profile) {
    setUpdating(user.id);
    await supabase.from('profiles').update({ approved: !user.approved }).eq('id', user.id);
    onRefresh();
    setUpdating(null);
  }

  async function setGroup(userId: string, groupId: string) {
    setUpdating(userId);
    await supabase.from('profiles').update({
      price_group_id: groupId || null,
      approved: groupId ? true : false,
    }).eq('id', userId);
    onRefresh();
    setUpdating(null);
  }

  const pending = clients.filter((u) => !u.approved).length;
  const approved = clients.filter((u) => u.approved).length;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="font-display text-2xl text-white mb-1">Пользователи</h2>
        <p className="text-obsidian-400 text-sm">Управление клиентами и их ценовыми группами</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Всего клиентов', value: clients.length, color: 'text-white' },
          { label: 'Ожидают активации', value: pending, color: 'text-amber-400' },
          { label: 'Активированных', value: approved, color: 'text-green-400' },
        ].map((s) => (
          <div key={s.label} className="card p-4">
            <div className={`text-2xl font-mono font-medium ${s.color}`}>{s.value}</div>
            <div className="text-obsidian-500 text-xs mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-obsidian-500" />
        <input
          className="input-field pl-9"
          placeholder="Поиск по email, компании..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="text-center py-20">
          <Users className="w-12 h-12 text-obsidian-700 mx-auto mb-4" />
          <p className="text-obsidian-400">Клиенты не найдены</p>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-obsidian-800">
                  <th className="text-left px-4 py-3 text-obsidian-500 font-mono text-xs uppercase">Клиент</th>
                  <th className="text-left px-4 py-3 text-obsidian-500 font-mono text-xs uppercase hidden md:table-cell">Компания</th>
                  <th className="text-left px-4 py-3 text-obsidian-500 font-mono text-xs uppercase hidden lg:table-cell">Телефон</th>
                  <th className="text-left px-4 py-3 text-obsidian-500 font-mono text-xs uppercase">Ценовая группа</th>
                  <th className="text-center px-4 py-3 text-obsidian-500 font-mono text-xs uppercase">Доступ</th>
                  <th className="text-left px-4 py-3 text-obsidian-500 font-mono text-xs uppercase hidden sm:table-cell">Дата</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((user) => (
                  <tr key={user.id} className="border-b border-obsidian-800/50 hover:bg-obsidian-800/20">
                    <td className="px-4 py-3">
                      <div className="text-obsidian-100">{user.contact_name || '—'}</div>
                      <div className="text-obsidian-500 text-xs font-mono">{user.email}</div>
                    </td>
                    <td className="px-4 py-3 text-obsidian-300 hidden md:table-cell">
                      {user.company_name || <span className="text-obsidian-600">—</span>}
                    </td>
                    <td className="px-4 py-3 text-obsidian-400 text-xs font-mono hidden lg:table-cell">
                      {user.phone || '—'}
                    </td>
                    <td className="px-4 py-3">
                      <div className="relative">
                        <select
                          className="appearance-none bg-obsidian-800 border border-obsidian-700 text-obsidian-200 text-xs px-3 py-1.5 pr-7 rounded-sm cursor-pointer
                                     focus:outline-none focus:border-amber-500 transition-colors"
                          value={user.price_group_id || ''}
                          onChange={(e) => setGroup(user.id, e.target.value)}
                          disabled={updating === user.id}
                        >
                          <option value="">— без группы —</option>
                          {groups.map((g) => (
                            <option key={g.id} value={g.id}>
                              {g.name} (−{g.discount_percent}%)
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-obsidian-500 pointer-events-none" />
                      </div>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => toggleApproved(user)}
                        disabled={updating === user.id}
                        title={user.approved ? 'Заблокировать' : 'Активировать'}
                        className="transition-transform hover:scale-110"
                      >
                        {updating === user.id ? (
                          <div className="w-5 h-5 border-2 border-obsidian-400 border-t-transparent rounded-full animate-spin mx-auto" />
                        ) : user.approved ? (
                          <UserCheck className="w-5 h-5 text-green-400 mx-auto" />
                        ) : (
                          <UserX className="w-5 h-5 text-red-500 mx-auto" />
                        )}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-obsidian-500 text-xs hidden sm:table-cell">
                      {new Date(user.created_at).toLocaleDateString('ru-RU')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
