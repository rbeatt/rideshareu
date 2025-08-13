import { ReactNode, useEffect, useState } from 'react';

type WithSpinnerProps = {
  isLoading: boolean;
  children?: ReactNode;
};

const WithSpinner = ({ isLoading, children }: WithSpinnerProps) => {
  const [showSpinner, setShowSpinner] = useState(isLoading);

  useEffect(() => {
    setShowSpinner(isLoading);
  }, [isLoading]);

  if (showSpinner) {
    return <Spinner />;
  }

  return <>{children}</>;
};

export function Spinner() {
  return (
    <div className="flex h-full items-center justify-center">
      <div className="size-16 animate-spin rounded-full border-4 border-t-4 border-gray-300 border-t-green-500"></div>
    </div>
  );
}

WithSpinner.displayName = 'WithSpinner';

export default WithSpinner;
