# JobBoard — Каталог віддалених вакансій та трекер подач

Вебзастосунок для пошуку віддалених вакансій, збереження обраних позицій та обліку власних відгуків і етапів відбору.

## Живе посилання (Deploy)

- **Production URL:** https://job-board-lab12.vercel.app

## Предметна область

- **Тема:** №7 — Job Board (каталог вакансій + відгук/збереження).
- **Джерело даних:** публічне REST API [Remotive](https://remotive.com/api/remote-jobs) (актуальні віддалені вакансії та список категорій).
- **Основні сценарії користувача:**
  - перегляд каталогу вакансій із пошуком (debounce + URL sync), фільтрацією за категорією, типом зайнятості (`Full-Time`, `Part-Time`, `Contract`, `Freelance`), діапазоном зарплати, сортуванням та пагінацією;
  - перегляд детальної сторінки вакансії (`/jobs/:jobId`) з повним описом, зарплатою, схожими вакансіями та формою відгуку;
  - збереження обраних вакансій (`/saved`) із підтвердженням видалення через модальне вікно;
  - ведення власного трекера подач (`/applications`): створення записів зі сторінки вакансії або вручну, зміна статусу (`Подано`, `Співбесіда`, `Оффер`, `Відмова`), перегляд статистики та видалення записів;
  - перемикання світлої та темної теми.

## Технологічний стек

- **Core:** React 19, TypeScript, Vite
- **Маршрутизація:** React Router (`BrowserRouter`, динамічні параметри `:jobId`, `query`-параметри фільтрів, `React.lazy` + `Suspense`, сторінка `404`)
- **Server State:** TanStack Query (`QueryClient`, кешування, `staleTime`, повторні запити, обробка `loading` / `error` / `empty`)
- **Client / UI State:** Zustand із middleware `persist` (`localStorage`)
- **Форми та валідація:** React Hook Form + Zod (`@hookform/resolvers`)
- **Стилізація:** Tailwind CSS v4 (адаптивна верстка + підтримка темної теми `.dark`)

## Встановлення та запуск

1. Клонувати репозиторій та перейти в директорію проєкту:
   ```bash
   git clone https://github.com/LiannaSitnikova/job-board-lab12
   cd job-board-lab12
   ```
2. Встановити залежності:
   ```bash
   npm install
   ```
3. Запустити середовище розробки:
   ```bash
   npm run dev
   ```

## Архітектура проєкту

Структура `src/` організована за технічною відповідальністю з відокремленням шару даних від UI-компонентів:

```text
src/
├── api/           # Базовий HTTP-клієнт (httpClient.ts)
├── repositories/  # Адаптер даних (jobRepository.ts): запити до API, мапінг DTO у доменну модель, фільтрація, сортування та пагінація
├── hooks/         # Хуки TanStack Query (useJobs.ts, useJobCategories.ts)
├── store/         # Клієнтський стор Zustand із persist (useJobBoardStore.ts)
├── providers/     # Налаштування QueryClientProvider (QueryProvider.tsx)
├── routes/        # Конфігурація маршрутів із lazy loading (AppRouter.tsx)
├── schemas/       # Схеми валідації Zod (applicationSchema.ts)
├── types/         # Доменні типи та DTO (job.ts)
├── utils/         # Допоміжні функції форматування (jobHelpers.ts)
├── components/    # Повторно використовувані UI-компоненти (JobCard, JobFilters, ApplicationForm, CustomApplicationForm, ConfirmModal, AsyncStateView, Pagination, StatusBadge, ToastContainer, Layout)
└── pages/         # Сторінки маршрутів (JobsPage, JobDetailsPage, SavedJobsPage, ApplicationsPage, NotFoundPage)
```

UI-компоненти не виконують прямих `fetch`-запитів і не працюють із сирими полями зовнішнього API напряму — усю нормалізацію виконує `jobRepository`.

## Розподіл стану: Server State vs Client State

- **Server State (TanStack Query):**
  - список вакансій (`['jobs', params]`), деталі конкретної вакансії (`['job', jobId]`), схожі вакансії (`['related-jobs', category, excludeId]`) та список категорій (`['job-categories']`);
  - автоматичне кешування відповідей, контроль актуальності (`staleTime`), повторні спроби завантаження (`refetch`) та стани завантаження/помилок.
- **Client & UI State (Zustand + `persist` у `localStorage`):**
  - `savedJobIds` — список ідентифікаторів збережених вакансій;
  - `applications` — словник власних записів користувача про подачі (статус, нотатка, дата оновлення);
  - `theme` — активна тема інтерфейсу (`light` / `dark`);
  - локальний стан форм керується через React Hook Form, а стан фільтрів та сторінки каталогу синхронізується з URL (`useSearchParams`).
