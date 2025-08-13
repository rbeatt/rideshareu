export type DropdownOptions = {
  value: string;
  label: string;
};

export const getLabelByValue = (
  options: DropdownOptions[],
  value: string,
): string | undefined => {
  const option = options.find((opt) => opt.value == value);
  return option?.value;
};
