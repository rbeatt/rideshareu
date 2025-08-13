import { cn } from '@lib/utils';
import { format, startOfToday } from 'date-fns';
import { Button } from '../button';
import { Calendar } from '../calendar';
import { Popover, PopoverContent, PopoverTrigger } from '../popover';

interface DatePickerProps {
  onSelect: (date?: Date) => void;
  date?: Date;
  disabledDays?: boolean;
}

function DatePicker({ onSelect, date, disabledDays }: DatePickerProps) {
  const disabledMatchers = disabledDays
    ? [{ dayOfWeek: [0, 6] }, { before: startOfToday() }]
    : undefined;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            'w-full justify-start bg-white px-3 text-left font-normal hover:bg-white',
            !date && 'text-muted-foreground',
          )}
        >
          {date ? format(date, 'do MMMM, yyyy') : 'Select date'}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          className="animate-slide-down select-none"
          mode="single"
          selected={date}
          onSelect={(selected) => {
            if (selected) {
              const dateOnly = new Date(
                selected.getFullYear(),
                selected.getMonth(),
                selected.getDate(),
              );
              onSelect(dateOnly);
            } else {
              onSelect(undefined);
            }
          }}
          disabled={disabledMatchers}
          autoFocus
        />
      </PopoverContent>
    </Popover>
  );
}

export default DatePicker;
