import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  jobApplicationSchema,
  type JobApplicationFormValues,
} from '../schemas/applicationSchema';
import type { Job, JobApplicationRecord } from '../types/job';

interface ApplicationFormProps {
  job: Job;
  existingRecord?: JobApplicationRecord;
  onSubmitRecord: (values: JobApplicationFormValues) => Promise<void> | void;
}

export const ApplicationForm = ({
  job,
  existingRecord,
  onSubmitRecord,
}: ApplicationFormProps) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<JobApplicationFormValues>({
    resolver: zodResolver(jobApplicationSchema),
    defaultValues: {
      fullName: '',
      email: '',
      status:
        existingRecord?.status === 'saved'
          ? 'applied'
          : (existingRecord?.status ?? 'applied'),
      note: existingRecord?.note ?? '',
    },
  });

  useEffect(() => {
    reset({
      fullName: '',
      email: '',
      status:
        existingRecord?.status === 'saved'
          ? 'applied'
          : (existingRecord?.status ?? 'applied'),
      note: existingRecord?.note ?? '',
    });
  }, [job.id, existingRecord, reset]);

  const onFormSubmit = async (values: JobApplicationFormValues) => {
    await new Promise((resolve) => setTimeout(resolve, 350));
    await onSubmitRecord(values);
    reset({
      fullName: '',
      email: '',
      status: values.status,
      note: '',
    });
  };

  return (
    <form
      onSubmit={handleSubmit(onFormSubmit)}
      noValidate
      className="bg-gray-50 dark:bg-slate-800/70 border border-gray-200 dark:border-slate-700 rounded-xl p-5 space-y-4 transition-colors"
    >
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
        {existingRecord
          ? 'Оновити статус подачі'
          : 'Відгукнутися та зафіксувати подачу'}
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="applicant-name"
            className="block text-xs font-medium text-gray-700 dark:text-slate-300 mb-1"
          >
            Ваше ім&apos;я та прізвище
          </label>
          <input
            id="applicant-name"
            type="text"
            {...register('fullName')}
            placeholder="Олена Коваленко"
            className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-slate-500 border border-gray-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {errors.fullName && (
            <p className="text-xs text-red-600 dark:text-red-400 mt-1">
              {errors.fullName.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="applicant-email"
            className="block text-xs font-medium text-gray-700 dark:text-slate-300 mb-1"
          >
            Email для зв&apos;язку
          </label>
          <input
            id="applicant-email"
            type="email"
            {...register('email')}
            placeholder="olena@example.com"
            className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-slate-500 border border-gray-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {errors.email && (
            <p className="text-xs text-red-600 dark:text-red-400 mt-1">
              {errors.email.message}
            </p>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor="application-status"
          className="block text-xs font-medium text-gray-700 dark:text-slate-300 mb-1"
        >
          Статус подачі
        </label>
        <select
          id="application-status"
          {...register('status')}
          className="w-full sm:w-64 px-3 py-2 text-sm bg-white dark:bg-slate-900 text-gray-900 dark:text-white border border-gray-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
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

      <div>
        <label
          htmlFor="application-note"
          className="block text-xs font-medium text-gray-700 dark:text-slate-300 mb-1"
        >
          Коментар або супровідна нотатка
        </label>
        <textarea
          id="application-note"
          rows={3}
          {...register('note')}
          placeholder="Контакт рекрутера, посилання на резюме або дата співбесіди..."
          className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-slate-500 border border-gray-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        {errors.note && (
          <p className="text-xs text-red-600 dark:text-red-400 mt-1">
            {errors.note.message}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-4 py-2 text-sm font-medium bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
        >
          {isSubmitting ? 'Збереження...' : 'Зберегти подачу'}
        </button>

        <a
          href={job.applyUrl}
          target="_blank"
          rel="noreferrer"
          className="px-4 py-2 text-sm font-medium bg-white dark:bg-slate-900 border border-gray-300 dark:border-slate-700 text-gray-700 dark:text-slate-200 rounded-md hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
        >
          Відкрити оригінал на Remotive
        </a>
      </div>
    </form>
  );
};