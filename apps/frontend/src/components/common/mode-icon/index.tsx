import { Bike, Car, PersonStanding } from 'lucide-react';
import React from 'react';

const ModeIcon: React.FC<{ mode: string }> = ({ mode }) => {
  switch (mode.toLowerCase()) {
    case 'cycling':
      return <Bike className="size-5" />;
    case 'car':
      return <Car className="size-5" />;
    case 'walking':
      return <PersonStanding className="size-5" />;
    default:
      return <Car className="size-5" />;
  }
};

export default ModeIcon;
