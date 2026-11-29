import { Link } from 'react-router-dom';

export const NotFoundPage = () => {
  return (
    <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl shadow-md p-8 text-center space-y-4 transition-colors">
      <p className="text-sm font-semibold text-blue-600 dark:text-blue-400">
        404
      </p>
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
        Сторінку не знайдено
      </h2>
      <p className="text-sm text-gray-600 dark:text-slate-400 max-w-md mx-auto">
        Запитана адреса не існує або сторінка була переміщена.
      </p>
      <Link
        to="/jobs"
        className="inline-block px-4 py-2 text-sm font-medium bg-blue-600 text-white rounded-md hover:bg-blue-700"
      >
        Повернутися до каталогу вакансій
      </Link>
    </div>
  );
};