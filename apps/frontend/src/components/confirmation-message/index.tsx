import { Button } from '@components/common/button';

interface ConfirmationMessageProps {
  title: string;
  message: string;
  icon: React.ReactNode;
  actionText: string;
  action: () => void;
}

const ConfirmationMessage = ({
  title,
  message,
  icon,
  actionText,
  action,
}: ConfirmationMessageProps) => {
  return (
    <div className="bg-card text-card-foreground shadow-xs w-full max-w-md space-y-6 rounded-lg border p-6 text-center">
      <div className="mb-4 flex justify-center">{icon}</div>
      <h2 className="text-2xl font-bold">{title}</h2>
      <p className="text-muted-foreground text-sm">{message}</p>
      <Button onClick={action} className="mt-6 w-full">
        {actionText}
      </Button>
    </div>
  );
};

ConfirmationMessage.displayName = 'ConfirmationMessage';

export default ConfirmationMessage;
