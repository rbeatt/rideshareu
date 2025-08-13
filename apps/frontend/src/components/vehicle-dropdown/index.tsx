'use client';

import DropdownSelect from '@components/common/dropdown-select';
import { Label } from '@components/common/label';
import { useVehicle } from '@lib/context/vehicle-context';
import { getLabelByValue } from '@lib/types/dropdown-option';
import React, { useEffect, useMemo, useState } from 'react';

interface VehicleDropdownProps {
  defaultVehicleId?: string;
  defaultMake?: string;
  onDescriptionChangeAction: (value: number) => void;
}

const VehicleDropdown = React.memo(
  function VehicleDropdown({
    defaultVehicleId,
    defaultMake,
    onDescriptionChangeAction,
  }: VehicleDropdownProps) {
    const [vehicleMake, setVehicleMake] = useState('');
    const [vehicleInfo, setVehicleInfo] = useState(defaultVehicleId);
    const [descDisabled, setDescDisable] = useState(true);
    const {
      vehicleDescOptions,
      vehicleOptions,
      listAllMakes,
      infoForMake,
      isVehicleLoading,
    } = useVehicle();

    useEffect(() => {
      const fetchVehicleMakes = async () => {
        const makeResponse = await listAllMakes();
        if (!makeResponse.success) {
          console.error('Unable to retrieve vehicle makes');
        }
      };
      fetchVehicleMakes();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
      if (vehicleMake) {
        const getVehicleInfo = async (make: string) => {
          const infoResponse = await infoForMake(make);
          if (!infoResponse.success) {
            console.error('Unable to retrieve vehicle info');
          }
        };
        getVehicleInfo(vehicleMake);
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [vehicleMake]);

    const getvehicleMake = useMemo(() => {
      if (vehicleOptions && defaultMake) {
        return getLabelByValue(vehicleOptions, defaultMake.toString());
      }
      return '';
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [vehicleOptions]);

    useEffect(() => {
      if (getvehicleMake) {
        setVehicleMake(getvehicleMake);
      }
    }, [getvehicleMake]);

    useEffect(() => {
      if (vehicleDescOptions && vehicleInfo) {
        const info = getLabelByValue(vehicleDescOptions, vehicleInfo);
        if (info) {
          setVehicleInfo(info);
          setDescDisable(false);
        }
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [vehicleDescOptions]);

    return (
      <>
        <div className="space-y-2">
          <Label htmlFor="vehicleMake">Vehicle Make</Label>
          <DropdownSelect
            key={vehicleMake}
            placeholder="Select vehicle make"
            isLoading={isVehicleLoading}
            defaultValue={vehicleMake}
            options={vehicleOptions}
            onChange={(value) => {
              setVehicleInfo('');
              setDescDisable(false);
              setVehicleMake(value as string);
            }}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="vehicleDescription">Vehicle Description</Label>
          <DropdownSelect
            key={vehicleInfo}
            placeholder="Select vehicle description"
            isLoading={isVehicleLoading}
            options={vehicleDescOptions}
            defaultValue={vehicleInfo}
            disabled={descDisabled}
            onChange={(value) => {
              onDescriptionChangeAction(Number(value));
              setVehicleInfo(value);
            }}
          />
        </div>
      </>
    );
  },
  (prevProps, nextProps) => {
    return (
      prevProps.defaultVehicleId === nextProps.defaultVehicleId &&
      prevProps.defaultMake === nextProps.defaultMake &&
      prevProps.onDescriptionChangeAction ===
        nextProps.onDescriptionChangeAction
    );
  },
);

export default VehicleDropdown;
