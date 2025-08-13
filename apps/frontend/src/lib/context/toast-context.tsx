'use client';

import { Toast } from '@components/common/toast';
import { ToastItem, ToastType } from '@lib/types/toast';
import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react';

interface ToastContextProps {
  addToast: (message: string, type: ToastType) => void;
}

const ToastContext = createContext<ToastContextProps>({
  addToast: () => {},
});

export function ToastProvider({ children }: { children: ReactNode }) {
  const [queue, setQueue] = useState<ToastItem[]>([]);
  const [current, setCurrent] = useState<ToastItem | null>(null);
  const [counter, setCounter] = useState(0);

  useEffect(() => {
    if (!current && queue.length > 0) {
      setCurrent(queue[0]);
      setQueue((prev) => prev.slice(1));
    }
  }, [current, queue]);

  function addToast(message: string, type: ToastType) {
    setQueue((prevQueue) => [...prevQueue, { id: counter, message, type }]);
    setCounter((prev) => prev + 1);
  }

  function closeCurrent() {
    setCurrent(null);
  }

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      {current && (
        <Toast
          key={current.id}
          message={current.message}
          type={current.type}
          onClose={closeCurrent}
        />
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
