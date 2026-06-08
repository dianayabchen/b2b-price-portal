import { useState, FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { LogIn, AlertCircle } from 'lucide-react';

export default function LoginPage() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    const { error } = await signIn(email, password);
    if (error) {
      setError('Неверный email или пароль.');
      setLoading(false);
    } else {
      navigate('/');
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 bg-obsidian-900 p-16 border-r border-obsidian-800 relative overflow-hidden">
        <div className="absolute inset-0 opacity-5"
          style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, #fbbf24 1px, transparent 0)', backgroundSize: '40px 40px' }} />
        <div className="relative">
          <div className="font-display text-2xl text-amber-400 font-semibold tracking-tight">B2B Portal</div>
        </div>
        <div className="relative space-y-6">
          <h1 className="font-display text-5xl text-white leading-tight">
            Ваши цены.<br />
            <span className="text-amber-400">Ваши условия.</span>
          </h1>
          <p className="text-obsidian-400 text-lg leading-relaxed max-w-sm">
            Профессиональная платформа для B2B-партнёров. Индивидуальные прайс-листы для каждого клиента.
          </p>
        </div>
        <div className="relative flex gap-8 text-sm">
          <div>
            <div className="text-amber-400 font-mono text-2xl font-medium">4</div>
            <div className="text-obsidian-500 mt-1">Ценовые группы</div>
          </div>
          <div>
            <div className="text-amber-400 font-mono text-2xl font-medium">35%</div>
            <div className="text-obsidian-500 mt-1">Макс. скидка</div>
          </div>
          <div>
            <div className="text-amber-400 font-mono text-2xl font-medium">∞</div>
            <div className="text-obsidian-500 mt-1">Товаров</div>
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md animate-slide-up">
          <div className="mb-8 lg:hidden">
            <div className="font-display text-xl text-amber-400 font-semibold">B2B Portal</div>
          </div>
          <div className="mb-8">
            <h2 className="font-display text-3xl text-white mb-2">Вход в кабинет</h2>
            <p className="text-obsidian-400">Войдите для просмотра ваших цен</p>
          </div>

          {error && (
            <div className="mb-6 flex items-center gap-3 bg-red-950/50 border border-red-800 rounded-sm px-4 py-3 text-red-300 text-sm">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm text-obsidian-300 mb-1.5">Email</label>
              <input
                type="email"
                className="input-field"
                placeholder="your@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block text-sm text-obsidian-300 mb-1.5">Пароль</label>
              <input
                type="password"
                className="input-field"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 mt-2">
              {loading ? (
                <div className="w-4 h-4 border-2 border-obsidian-900 border-t-transparent rounded-full animate-spin" />
              ) : (
                <LogIn className="w-4 h-4" />
              )}
              {loading ? 'Вход...' : 'Войти'}
            </button>
          </form>

          <p className="mt-6 text-center text-obsidian-500 text-sm">
            Ещё нет аккаунта?{' '}
            <Link to="/register" className="text-amber-400 hover:text-amber-300 transition-colors">
              Зарегистрироваться
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
