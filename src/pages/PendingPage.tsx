// 
import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Clock, LogOut } from 'lucide-react';

export default function PendingPage() {
  const { profile, signOut } = useAuth();
  if (profile?.price_group_id) {
  return <Navigate to="/dashboard" replace />;
}

  return (
    <div className="min-h-screen flex items-center justify-center p-8">
      <div className="text-center max-w-md animate-slide-up">
        <div className="w-20 h-20 rounded-full bg-amber-400/10 border border-amber-400/20 flex items-center justify-center mx-auto mb-8">
          <Clock className="w-10 h-10 text-amber-400" />
        </div>
        <div className="font-display text-2xl text-white mb-3">Ожидание активации</div>
        <p className="text-obsidian-400 mb-2">
          Здравствуйте, <span className="text-white">{profile?.contact_name || profile?.email}</span>!
        </p>
        <p className="text-obsidian-500 text-sm mb-2">
          Ваш аккаунт{profile?.company_name ? ` компании «${profile.company_name}»` : ''} зарегистрирован и ожидает проверки.
        </p>
        <p className="text-obsidian-600 text-sm mb-10">
          Администратор назначит вам ценовую группу и откроет доступ к прайс-листу.
        </p>
        <div className="card p-6 text-left mb-8">
          <div className="text-xs text-obsidian-500 uppercase tracking-wider mb-3">Ваши данные</div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-obsidian-400">Email</span>
              <span className="text-obsidian-200 font-mono">{profile?.email}</span>
            </div>
            {profile?.company_name && (
              <div className="flex justify-between">
                <span className="text-obsidian-400">Компания</span>
                <span className="text-obsidian-200">{profile.company_name}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-obsidian-400">Статус</span>
              <span className="tag bg-amber-500/10 text-amber-400">На рассмотрении</span>
            </div>
          </div>
        </div>
        <button onClick={signOut} className="btn-ghost flex items-center gap-2 mx-auto text-sm">
          <LogOut className="w-4 h-4" />
          Выйти
        </button>
      </div>
    </div>
  );
}
