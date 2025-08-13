import { ToastType } from '@lib/types/toast';
import { cn } from '@lib/utils';
import { AlertCircle, CircleCheck, X } from 'lucide-react';
import { useEffect } from 'react';

interface ToastProps {
  message: string;
  type: ToastType;
  onClose: () => void;
}

export function Toast({ message, type, onClose }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const Icon = type === ToastType.SUCCESS ? CircleCheck : AlertCircle;

  return (
    <div
      role="alert"
      className={cn(
        'animate-toast-slide fixed bottom-4 left-0 right-0 z-50 mx-auto flex w-[90%] max-w-sm items-center space-x-3 rounded-md px-4 py-3 shadow-2xl',
        type === ToastType.SUCCESS
          ? 'bg-primary-alt text-primary-alt-foreground'
          : 'bg-destructive-alt text-destructive-alt-foreground',
      )}
    >
      <Icon className="size-6 shrink-0" aria-hidden="true" />
      <span className="grow overflow-hidden text-sm font-medium leading-tight">
        {message}
      </span>
      <button
        onClick={onClose}
        className={cn(
          'shrink-0 rounded-md p-1 transition-colors',
          type === ToastType.SUCCESS
            ? 'hover:bg-primary-alt-foreground hover:text-primary-alt'
            : 'hover:bg-destructive-alt-foreground hover:text-destructive-alt',
        )}
        aria-label="Close notification"
      >
        <X className="size-5" aria-hidden="true" />
      </button>
    </div>
  );
}
