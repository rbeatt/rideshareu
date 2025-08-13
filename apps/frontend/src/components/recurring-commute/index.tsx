'use client';

import { Label } from '@components/common/label';
import { Switch } from '@components/common/switch';
import { ToggleGroup, ToggleGroupItem } from '@components/common/toggle-group';
import { RecurringDays } from '@lib/types/commute';
import type React from 'react';
import { useEffect, useState } from 'react';

interface RecurringCommuteProps {
  isRecurring: boolean;
  setIsRecurring: (value: boolean) => void;
  recurringDays: string[];
  setRecurringDays: (value: string[]) => void;
  validationError?: boolean;
}

const RecurringCommute: React.FC<RecurringCommuteProps> = ({
  isRecurring,
  setIsRecurring,
  recurringDays,
  setRecurringDays,
  validationError,
}) => {
  const [showError, setShowError] = useState(false);

  const recurringOptions = [
    RecurringDays.MON,
    RecurringDays.TUE,
    RecurringDays.WED,
    RecurringDays.THU,
    RecurringDays.FRI,
  ];

  const handleRecurringDaysChange = (updatedDays: RecurringDays[]) => {
    const sortedDays = updatedDays.sort(
      (a, b) => recurringOptions.indexOf(a) - recurringOptions.indexOf(b),
    );
    setRecurringDays(sortedDays);
  };

  const handleSwitchChange = (checked: boolean) => {
    setIsRecurring(checked);
  };

  useEffect(() => {
    setShowError(!!validationError);
  }, [validationError]);

  return (
    <div className="flex flex-col">
      <div className="flex items-center justify-between">
        <Label htmlFor="recurring" className="text-base font-semibold">
          Recurring Commute
        </Label>
        <Switch
          id="recurring"
          checked={isRecurring}
          onCheckedChange={handleSwitchChange}
        />
      </div>
      <div
        className={`overflow-hidden transition-all duration-300 ease-in-out ${
          isRecurring
            ? 'mt-2 max-h-screen scale-100 opacity-100'
            : 'mt-0 max-h-0 scale-95 opacity-0'
        }`}
      >
        <div className="mb-2 flex items-center justify-between">
          <Label>Recurring Days</Label>
          <p
            className={`text-destructive text-xs font-medium transition-opacity duration-200 ${
              showError && isRecurring && recurringDays.length === 0
                ? 'opacity-100'
                : 'opacity-0'
            }`}
            aria-hidden={
              !(showError && isRecurring && recurringDays.length === 0)
            }
          >
            Please select at least one day
          </p>
        </div>
        <div className="flex">
          <div
            className={`inline-flex rounded-md border p-1 transition-colors duration-200 ${
              showError && isRecurring && recurringDays.length === 0
                ? 'border-destructive'
                : 'border-transparent'
            }`}
          >
            <ToggleGroup
              type="multiple"
              value={recurringDays}
              onValueChange={handleRecurringDaysChange}
              className="flex justify-start gap-2"
            >
              {recurringOptions.map((day) => {
                const isSelected = recurringDays.includes(day);
                return (
                  <ToggleGroupItem
                    key={day}
                    value={day}
                    aria-label={`Toggle ${day}`}
                    data-state={isSelected ? 'on' : 'off'}
                    className={`data-[state=on]:bg-primary/80 data-[state=on]:text-primary-foreground data-[state=off]:bg-secondary data-[state=off]:text-secondary-foreground data-[state=off]:hover:bg-primary/80 data-[state=off]:hover:text-primary-foreground h-8 w-12 rounded-md text-xs font-medium transition-colors duration-200`}
                  >
                    {day}
                  </ToggleGroupItem>
                );
              })}
            </ToggleGroup>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecurringCommute;
