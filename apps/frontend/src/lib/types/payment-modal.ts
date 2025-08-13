export interface PaymentModalProps {
  isOpen: boolean;
  onCloseAction: () => void;
  onProceed?: () => void;
  userId: string;
  commuteId: number;
  tripDetails: {
    from: string;
    to: string;
    date: string;
    price: string | number;
    seats: number;
  };
}
