import { Button } from '@components/common/button';
import DatePicker from '@components/common/date-picker';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@components/common/dialog';
import DropdownSelect from '@components/common/dropdown-select';
import { Input } from '@components/common/input';
import { Label } from '@components/common/label';
import { Textarea } from '@components/common/textarea';
import RecurringCommute from '@components/recurring-commute';
import { CommuteUpdate } from '@lib/types/commute';
import { format } from 'date-fns';
import { useEffect, useState } from 'react';

interface UpdateCommuteModalProps {
  isOpen: boolean;
  commute: CommuteUpdate;
  onClose: () => void;
  onUpdate: (updateData: CommuteUpdate) => void;
}

const UpdateCommuteModal = ({
  isOpen,
  commute,
  onClose,
  onUpdate,
}: UpdateCommuteModalProps) => {
  const [updateData, setUpdateCommuteData] = useState<CommuteUpdate>({
    commuteStatus: commute.commuteStatus,
    startLocationId: commute.startLocationId,
    availableSeats: commute.availableSeats || 1,
    maxSeats: commute.maxSeats || 1,
    departureDateTime: commute.departureDateTime || '',
    description: commute.description || '',
    recurringDays: commute.recurringDays || [],
  });

  const [isRecurring, setIsRecurring] = useState(
    commute.recurringDays.length > 0,
  );
  const [departureDate, setDepartureDate] = useState<Date | undefined>(
    commute.departureDateTime ? new Date(commute.departureDateTime) : undefined,
  );
  const [selectedHour, setSelectedHour] = useState<string>(
    commute.departureDateTime
      ? format(new Date(commute.departureDateTime), 'hh')
      : '12',
  );
  const [selectedMinute, setSelectedMinute] = useState<string>(
    commute.departureDateTime
      ? format(new Date(commute.departureDateTime), 'mm')
      : '00',
  );
  const [selectedAMPM, setSelectedAMPM] = useState<string>(
    commute.departureDateTime
      ? format(new Date(commute.departureDateTime), 'a')
      : 'AM',
  );

  const hours = Array.from({ length: 12 }, (_, i) => {
    const hour = (i + 1).toString().padStart(2, '0');
    return { value: hour, label: hour };
  });

  const minutes = Array.from({ length: 60 }, (_, i) => {
    const minute = i.toString().padStart(2, '0');
    return { value: minute, label: minute };
  });

  const ampm = [
    { value: 'AM', label: 'AM' },
    { value: 'PM', label: 'PM' },
  ];

  const handleInputChange = (
    key: string,
    value: string | number | string[],
  ) => {
    setUpdateCommuteData((prevState) => ({ ...prevState, [key]: value }));
  };

  const handleUpdateCommute = () => {
    let departureDateTime = updateData.departureDateTime;

    if (departureDate) {
      const dateWithTime = new Date(departureDate);
      const hourNum = Number.parseInt(selectedHour, 10);
      const minuteNum = Number.parseInt(selectedMinute, 10);

      let hour24: number;
      if (selectedAMPM === 'AM') {
        hour24 = hourNum === 12 ? 0 : hourNum;
      } else {
        hour24 = hourNum === 12 ? 12 : hourNum + 12;
      }

      dateWithTime.setHours(hour24, minuteNum, 0, 0);
      departureDateTime = format(dateWithTime, "yyyy-MM-dd'T'HH:mm");
    }

    onUpdate({ ...updateData, departureDateTime });
    onClose();
  };

  useEffect(() => {
    if (!isRecurring) {
      handleInputChange('recurringDays', []);
    }
  }, [isRecurring]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">
            Update your commute
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="departureDateTime">Departure Date & Time</Label>
            <DatePicker
              date={departureDate}
              onSelect={setDepartureDate}
              disabledDays={true}
            />
            <div className="flex flex-col gap-2 sm:flex-row">
              <DropdownSelect
                placeholder="Hour"
                options={hours}
                defaultValue={selectedHour}
                onChange={(value) => setSelectedHour(value)}
              />
              <DropdownSelect
                placeholder="Minute"
                options={minutes}
                defaultValue={selectedMinute}
                onChange={(value) => setSelectedMinute(value)}
              />
              <DropdownSelect
                placeholder="AM/PM"
                options={ampm}
                defaultValue={selectedAMPM}
                onChange={(value) => setSelectedAMPM(value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="availableSeats">Available Seats</Label>
            <Input
              type="number"
              id="availableSeats"
              min="1"
              max="10"
              value={updateData.availableSeats}
              onChange={(e) => {
                handleInputChange('availableSeats', Number(e.target.value));
                handleInputChange('maxSeats', Number(e.target.value));
              }}
            />
          </div>

          <RecurringCommute
            isRecurring={isRecurring}
            setIsRecurring={setIsRecurring}
            recurringDays={updateData.recurringDays}
            setRecurringDays={(value) =>
              handleInputChange('recurringDays', value)
            }
          />

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={updateData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              placeholder="Enter your description here"
              rows={4}
            />
          </div>
          <DialogFooter>
            <Button className="w-full" onClick={handleUpdateCommute}>
              Update Listing
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
};

UpdateCommuteModal.displayName = 'UpdateCommuteModal';

export default UpdateCommuteModal;
