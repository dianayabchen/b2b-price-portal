# B2B Price Portal

Полноценный B2B прайс-портал с личными кабинетами, ценовыми группами и индивидуальными скидками.

## Стек технологий

- **Frontend**: React 18 + TypeScript + Vite
- **Стили**: Tailwind CSS
- **Backend / Auth / DB**: Supabase (PostgreSQL + Row Level Security)
- **Экспорт**: xlsx (Excel), jsPDF + AutoTable (PDF)
- **Деплой**: Vercel

---

## Быстрый старт

### 1. Клонировать и установить зависимости

```bash
git clone https://github.com/your-username/b2b-price-portal.git
cd b2b-price-portal
npm install
```

### 2. Создать проект в Supabase

1. Зайди на [supabase.com](https://supabase.com) → New Project
2. В **SQL Editor** выполни содержимое файла `supabase/schema.sql`
3. Скопируй `Project URL` и `anon public key` из Settings → API

### 3. Настроить переменные окружения

```bash
cp .env.example .env.local
```

Заполни `.env.local`:
```
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### 4. Запустить локально

```bash
npm run dev
```

### 5. Назначить первого администратора

В Supabase Dashboard → SQL Editor:
```sql
UPDATE profiles SET is_admin = TRUE WHERE email = 'admin@yourdomain.com';
```

---

## Деплой на Vercel

### Через GitHub

1. Запушь проект на GitHub
2. Зайди на [vercel.com](https://vercel.com) → Import Project
3. Выбери репозиторий
4. Добавь Environment Variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Deploy!

### Через Vercel CLI

```bash
npm i -g vercel
vercel
```

---

## Структура базы данных

| Таблица | Назначение |
|---|---|
| `profiles` | Профили пользователей (расширяет auth.users) |
| `price_groups` | Ценовые группы со скидками |
| `products` | Каталог товаров с базовыми ценами |

### Логика ценообразования

```
Цена клиента = Базовая цена × (1 - Скидка группы / 100)
```

Пример при базовой цене 100 €:
- Розница (0%) → 100 €
- Партнёр (10%) → 90 €
- Опт (20%) → 80 €
- VIP (35%) → 65 €

---

## Функции

### Администратор
- ✅ Просмотр всех зарегистрированных пользователей
- ✅ Назначение пользователей в ценовые группы
- ✅ Активация / блокировка доступа клиентов
- ✅ Создание и редактирование ценовых групп
- ✅ Изменение процента скидки для группы
- ✅ Управление товарами (CRUD)
- ✅ Импорт прайса через Excel
- ✅ Экспорт товаров в Excel

### Клиент
- ✅ Регистрация с данными компании
- ✅ Вход в личный кабинет
- ✅ Просмотр каталога со своими ценами
- ✅ Фильтрация по категориям и поиск
- ✅ Скачивание прайса в Excel
- ✅ Скачивание прайса в PDF

---

## Формат Excel для импорта товаров

| Артикул | Наименование | Описание | Категория | Базовая цена | Единица | В наличии |
|---|---|---|---|---|---|---|
| PRD-001 | Насос A100 | Описание | Насосы | 100 | шт. | Да |

---

## Безопасность

- Row Level Security (RLS) включён на всех таблицах
- Клиент видит только товары и свой профиль
- Цены не содержат скидку на уровне БД — расчёт происходит на фронте на основе группы клиента
- Администратор имеет полный доступ через функцию `is_admin()`
