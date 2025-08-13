import { Skeleton } from '@components/common/skeleton';
import { cn } from '@lib/utils';
import * as SelectPrimitive from '@radix-ui/react-select';
import { Check, ChevronDown, ChevronUp } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

export type DropdownSelectProps = {
  placeholder: string;
  options: { value: string; label: string }[];
  onChange?: (value: string) => void;
  defaultValue?: string;
  disabled?: boolean;
  isLoading?: boolean;
};

const DropdownSelect = ({
  placeholder,
  options,
  onChange,
  defaultValue,
  disabled,
  isLoading = false,
}: DropdownSelectProps) => {
  const [showSkeleton, setShowSkeleton] = useState(isLoading);
  const [selectedValue, setSelectedValue] = useState(defaultValue);
  const sortedOptions = useMemo(() => {
    return [...options].sort((a, b) => a.label.localeCompare(b.label));
  }, [options]);

  useEffect(() => {
    let timer: NodeJS.Timeout | null = null;

    if (isLoading) {
      setShowSkeleton(true);
    } else if (showSkeleton) {
      timer = setTimeout(() => setShowSkeleton(false), 100);
    }

    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [isLoading, showSkeleton]);

  useEffect(() => {
    setSelectedValue(defaultValue);
  }, [defaultValue]);

  if (showSkeleton) {
    return <Skeleton className={cn('h-9 w-full animate-pulse')} />;
  }

  const handleValueChange = (value: string) => {
    setSelectedValue(value);
    if (onChange) {
      onChange(value);
    }
  };

  return (
    <SelectPrimitive.Root
      value={selectedValue}
      onValueChange={handleValueChange}
      disabled={disabled}
    >
      <SelectPrimitive.Trigger
        className={cn(
          'border-input bg-background ring-offset-background focus:outline-hidden flex h-9 w-full cursor-pointer items-center justify-between rounded-md border px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50',
          selectedValue
            ? 'text-foreground'
            : 'text-muted-foreground hover:text-foreground',
        )}
      >
        <SelectPrimitive.Value placeholder={placeholder} />
        <SelectPrimitive.Icon asChild>
          <ChevronDown className="size-4 opacity-50" />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>

      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          position="popper"
          side="bottom"
          align="start"
          className={cn(
            'bg-popover text-popover-foreground relative z-50 mt-2 max-h-60 min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-md border shadow-lg',
            'data-[state=open]:animate-slide-down data-[state=closed]:animate-fade-out',
          )}
        >
          <SelectPrimitive.ScrollUpButton className="flex cursor-default items-center justify-center py-1">
            <ChevronUp className="size-4" />
          </SelectPrimitive.ScrollUpButton>

          <SelectPrimitive.Viewport className="p-1">
            {sortedOptions.map((option) => (
              <SelectPrimitive.Item
                key={option.value}
                value={option.value}
                className={cn(
                  'focus:bg-accent focus:text-accent-foreground outline-hidden data-disabled:pointer-events-none data-disabled:opacity-50 relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm',
                )}
              >
                <SelectPrimitive.ItemIndicator className="absolute left-2 flex size-3.5 items-center justify-center">
                  <Check className="text-primary size-4" />
                </SelectPrimitive.ItemIndicator>
                <SelectPrimitive.ItemText>
                  {option.label}
                </SelectPrimitive.ItemText>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>

          <SelectPrimitive.ScrollDownButton className="flex cursor-default items-center justify-center py-1">
            <ChevronDown className="size-4" />
          </SelectPrimitive.ScrollDownButton>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
};

DropdownSelect.displayName = 'DropdownSelect';

export default DropdownSelect;
