import { useState, FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { UserPlus, CheckCircle, AlertCircle } from 'lucide-react';

export default function RegisterPage() {
  const { signUp } = useAuth();
  const [form, setForm] = useState({ email: '', password: '', confirm: '', contact_name: '', company_name: '', phone: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  function update(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirm) { setError('Пароли не совпадают.'); return; }
    if (form.password.length < 6) { setError('Пароль должен быть не менее 6 символов.'); return; }
    setLoading(true);
    const { error } = await signUp(form.email, form.password, {
      contact_name: form.contact_name,
      company_name: form.company_name,
      phone: form.phone,
    });
    if (error) {
      setError(error.message.includes('already registered') ? 'Этот email уже зарегистрирован.' : error.message);
      setLoading(false);
    } else {
      setSuccess(true);
    }
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8">
        <div className="text-center max-w-md animate-slide-up">
          <div className="w-16 h-16 rounded-full bg-amber-400/10 border border-amber-400/30 flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-8 h-8 text-amber-400" />
          </div>
          <h2 className="font-display text-2xl text-white mb-3">Заявка отправлена!</h2>
          <p className="text-obsidian-400 mb-2">Ваш аккаунт создан. Ожидайте активации администратором.</p>
          <p className="text-obsidian-500 text-sm mb-8">Мы проверим данные и откроем доступ к прайс-листу.</p>
          <Link to="/login" className="btn-primary inline-flex">Войти в кабинет</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex flex-col justify-between w-1/2 bg-obsidian-900 p-16 border-r border-obsidian-800 relative overflow-hidden">
        <div className="absolute inset-0 opacity-5"
          style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, #fbbf24 1px, transparent 0)', backgroundSize: '40px 40px' }} />
        <div className="relative">
          <div className="font-display text-2xl text-amber-400 font-semibold tracking-tight">B2B Portal</div>
        </div>
        <div className="relative space-y-4">
          <h1 className="font-display text-4xl text-white leading-tight">Станьте партнёром</h1>
          <p className="text-obsidian-400 text-lg leading-relaxed max-w-sm">
            Зарегистрируйтесь и получите доступ к специальным ценам, адаптированным для вашего бизнеса.
          </p>
          <div className="space-y-3 pt-4">
            {['Индивидуальные цены', 'Скачивание прайс-листа (Excel / PDF)', 'Поиск по каталогу'].map((item) => (
              <div key={item} className="flex items-center gap-3 text-obsidian-300">
                <div className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                {item}
              </div>
            ))}
          </div>
        </div>
        <div />
      </div>

      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md animate-slide-up">
          <div className="mb-8 lg:hidden">
            <div className="font-display text-xl text-amber-400 font-semibold">B2B Portal</div>
          </div>
          <div className="mb-8">
            <h2 className="font-display text-3xl text-white mb-2">Регистрация</h2>
            <p className="text-obsidian-400">Заполните данные вашей компании</p>
          </div>

          {error && (
            <div className="mb-6 flex items-center gap-3 bg-red-950/50 border border-red-800 rounded-sm px-4 py-3 text-red-300 text-sm">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="block text-sm text-obsidian-300 mb-1.5">Компания <span className="text-amber-500">*</span></label>
                <input className="input-field" placeholder="ООО «Название»" value={form.company_name} onChange={(e) => update('company_name', e.target.value)} required />
              </div>
              <div className="col-span-2">
                <label className="block text-sm text-obsidian-300 mb-1.5">Контактное лицо <span className="text-amber-500">*</span></label>
                <input className="input-field" placeholder="Иван Иванов" value={form.contact_name} onChange={(e) => update('contact_name', e.target.value)} required />
              </div>
              <div>
                <label className="block text-sm text-obsidian-300 mb-1.5">Телефон</label>
                <input className="input-field" placeholder="+7 (999) 000-00-00" value={form.phone} onChange={(e) => update('phone', e.target.value)} />
              </div>
              <div>
                <label className="block text-sm text-obsidian-300 mb-1.5">Email <span className="text-amber-500">*</span></label>
                <input type="email" className="input-field" placeholder="email@company.com" value={form.email} onChange={(e) => update('email', e.target.value)} required />
              </div>
              <div>
                <label className="block text-sm text-obsidian-300 mb-1.5">Пароль <span className="text-amber-500">*</span></label>
                <input type="password" className="input-field" placeholder="••••••••" value={form.password} onChange={(e) => update('password', e.target.value)} required />
              </div>
              <div>
                <label className="block text-sm text-obsidian-300 mb-1.5">Подтверждение <span className="text-amber-500">*</span></label>
                <input type="password" className="input-field" placeholder="••••••••" value={form.confirm} onChange={(e) => update('confirm', e.target.value)} required />
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 mt-2">
              {loading ? (
                <div className="w-4 h-4 border-2 border-obsidian-900 border-t-transparent rounded-full animate-spin" />
              ) : (
                <UserPlus className="w-4 h-4" />
              )}
              {loading ? 'Регистрация...' : 'Зарегистрироваться'}
            </button>
          </form>

          <p className="mt-6 text-center text-obsidian-500 text-sm">
            Уже есть аккаунт?{' '}
            <Link to="/login" className="text-amber-400 hover:text-amber-300 transition-colors">Войти</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
