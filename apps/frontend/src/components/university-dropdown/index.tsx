'use client';

import DropdownSelect from '@components/common/dropdown-select';
import { Label } from '@components/common/label';
import { useUniversity } from '@lib/context/university-context';
import { getLabelByValue } from '@lib/types/dropdown-option';
import React, { memo, useEffect, useState } from 'react';

interface UniversityDropdownProps {
  defaultUni?: string;
  onChangeAction: (value: number) => void;
}

const UniversityDropdown: React.FC<UniversityDropdownProps> = ({
  defaultUni,
  onChangeAction,
}) => {
  const { universityOptions, listAllUnis, isUniLoading } = useUniversity();
  const [defaultValue, setDefaultValue] = useState('');

  useEffect(() => {
    const fetchUnis = async () => {
      const uniResponse = await listAllUnis();
      if (!uniResponse.success)
        console.error('Unable to retrieve universities');
    };
    fetchUnis();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (universityOptions && defaultUni) {
      const uni = getLabelByValue(universityOptions, defaultUni);
      if (uni) setDefaultValue(uni);
    }
  }, [universityOptions, defaultUni]);

  return (
    <div className="space-y-2">
      <Label htmlFor="university">University</Label>
      <DropdownSelect
        key={defaultValue}
        isLoading={isUniLoading}
        placeholder="Select university"
        options={universityOptions}
        defaultValue={defaultValue}
        onChange={(value) => {
          onChangeAction(Number(value));
          setDefaultValue(value);
        }}
      />
    </div>
  );
};

export default memo(UniversityDropdown);
