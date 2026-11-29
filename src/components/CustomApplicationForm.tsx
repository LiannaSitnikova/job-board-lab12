import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  customApplicationSchema,
  type CustomApplicationFormValues,
} from '../schemas/applicationSchema';

interface CustomApplicationFormProps {
  onAddApplication: (values: CustomApplicationFormValues) => Promise<void> | void;
}

export const CustomApplicationForm = ({
  onAddApplication,
}: CustomApplicationFormProps) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CustomApplicationFormValues>({
    resolver: zodResolver(customApplicationSchema),
    defaultValues: {
      jobTitle: '',
      companyName: '',
      category: 'Software Development',
      status: 'applied',
      note: '',
    },
  });

  const onFormSubmit = async (values: CustomApplicationFormValues) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    await onAddApplication(values);
    reset({
      jobTitle: '',
      companyName: '',
      category: 'Software Development',
      status: 'applied',
      note: '',
    });
  };

  return (
    <form
      onSubmit={handleSubmit(onFormSubmit)}
      noValidate
      className="bg-gray-50 dark:bg-slate-800/70 border border-gray-200 dark:border-slate-700 rounded-xl p-5 space-y-4 transition-colors"
    >
      <h3 className="text-base font-semibold text-gray-900 dark:text-white">
        Додати власну подачу вручну
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="custom-job-title"
            className="block text-xs font-medium text-gray-700 dark:text-slate-300 mb-1"
          >
            Назва позиції
          </label>
          <input
            id="custom-job-title"
            type="text"
            {...register('jobTitle')}
            placeholder="Frontend React Developer"
            className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-slate-500 border border-gray-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {errors.jobTitle && (
            <p className="text-xs text-red-600 dark:text-red-400 mt-1">
              {errors.jobTitle.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="custom-company-name"
            className="block text-xs font-medium text-gray-700 dark:text-slate-300 mb-1"
          >
            Компанія
          </label>
          <input
            id="custom-company-name"
            type="text"
            {...register('companyName')}
            placeholder="Monobank / MacPaw"
            className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-slate-500 border border-gray-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {errors.companyName && (
            <p className="text-xs text-red-600 dark:text-red-400 mt-1">
              {errors.companyName.message}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="custom-category"
            className="block text-xs font-medium text-gray-700 dark:text-slate-300 mb-1"
          >
            Категорія або напрям
          </label>
          <input
            id="custom-category"
            type="text"
            {...register('category')}
            placeholder="Software Development"
            className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-slate-500 border border-gray-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {errors.category && (
            <p className="text-xs text-red-600 dark:text-red-400 mt-1">
              {errors.category.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="custom-status"
            className="block text-xs font-medium text-gray-700 dark:text-slate-300 mb-1"
          >
            Поточний статус
          </label>
          <select
            id="custom-status"
            {...register('status')}
            className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 text-gray-900 dark:text-white border border-gray-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="applied">Подано</option>
            <option value="interview">Співбесіда</option>
            <option value="offer">Оффер</option>
            <option value="rejected">Відмова</option>
          </select>
          {errors.status && (
            <p className="text-xs text-red-600 dark:text-red-400 mt-1">
              {errors.status.message}
            </p>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor="custom-note"
          className="block text-xs font-medium text-gray-700 dark:text-slate-300 mb-1"
        >
          Нотатка
        </label>
        <textarea
          id="custom-note"
          rows={2}
          {...register('note')}
          placeholder="Посилання на вакансію або коментар..."
          className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-slate-500 border border-gray-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        {errors.note && (
          <p className="text-xs text-red-600 dark:text-red-400 mt-1">
            {errors.note.message}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="px-4 py-2 text-sm font-medium bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
      >
        {isSubmitting ? 'Додавання...' : 'Додати подачу'}
      </button>
    </form>
  );
};