import { useEffect } from 'react';

export interface ToastItemData {
  id: string;
  text: string;
  type: 'success' | 'info' | 'error';
}

interface ToastContainerProps {
  toasts: ToastItemData[];
  onDismiss: (id: string) => void;
}

const ToastRow = ({
  toast,
  onDismiss,
}: {
  toast: ToastItemData;
  onDismiss: (id: string) => void;
}) => {
  useEffect(() => {
    const timer = setTimeout(() => onDismiss(toast.id), 3000);
    return () => clearTimeout(timer);
  }, [toast.id, onDismiss]);

  const borderColors: Record<ToastItemData['type'], string> = {
    success: 'border-l-emerald-500',
    info: 'border-l-blue-500',
    error: 'border-l-red-500',
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className={`pointer-events-auto bg-gray-900 text-white rounded-lg shadow-lg border border-gray-700 border-l-4 ${borderColors[toast.type]} px-4 py-3 text-sm flex items-center justify-between gap-3 min-w-[260px] max-w-sm`}
    >
      <span>{toast.text}</span>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        aria-label="Закрити сповіщення"
        className="text-gray-400 hover:text-white cursor-pointer"
      >
        ✕
      </button>
    </div>
  );
};

export const ToastContainer = ({ toasts, onDismiss }: ToastContainerProps) => {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 pointer-events-none">
      {toasts.map((item) => (
        <ToastRow key={item.id} toast={item} onDismiss={onDismiss} />
      ))}
    </div>
  );
};