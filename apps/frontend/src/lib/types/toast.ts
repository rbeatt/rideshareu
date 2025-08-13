export interface ToastItem {
  id: number;
  message: string;
  type: ToastType;
}

export enum ToastType {
  SUCCESS = 'success',
  ERROR = 'error',
}
