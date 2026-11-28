import type { ReactNode } from 'react';

interface AsyncStateViewProps {
  isLoading: boolean;
  error: string | null;
  isEmpty: boolean;
  loadingText?: string;
  emptyText?: string;
  onRetry?: () => void;
  children: ReactNode;
}

export const AsyncStateView = ({
  isLoading,
  error,
  isEmpty,
  loadingText = 'Завантаження даних...',
  emptyText = 'Нічого не знайдено.',
  onRetry,
  children,
}: AsyncStateViewProps) => {
  if (isLoading) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="text-center py-12 bg-gray-50 border border-gray-200 rounded-lg"
      >
        <div className="inline-block w-7 h-7 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-2" />
        <p className="text-gray-600 font-medium text-sm">{loadingText}</p>
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="text-center py-8 px-4 bg-red-50 border border-red-200 rounded-lg"
      >
        <p className="text-red-700 font-medium text-sm mb-3">
          Помилка: {error}
        </p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="px-4 py-2 text-sm font-medium bg-red-600 text-white rounded-md hover:bg-red-700 cursor-pointer"
          >
            Спробувати ще
          </button>
        )}
      </div>
    );
  }

  if (isEmpty) {
    return (
      <div className="text-center py-8 bg-gray-50 border border-dashed border-gray-300 rounded-lg">
        <p className="text-gray-500 font-medium text-sm">{emptyText}</p>
      </div>
    );
  }

  return <>{children}</>;
};