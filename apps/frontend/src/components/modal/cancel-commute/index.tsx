'use client';

import { Button } from '@components/common/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@components/common/dialog';
import { CommuteDetails } from '@lib/types/commute-combined';
import { formatReadableDate, toTitleCase } from '@lib/utils';

interface CancelCommuteModalProps {
  isOpen: boolean;
  commute: CommuteDetails;
  onClose: () => void;
  onCancelCommute: () => void;
}

export default function CancelCommuteModal({
  isOpen,
  commute,
  onClose,
  onCancelCommute,
}: CancelCommuteModalProps) {
  const startLocation = toTitleCase(commute.startLocation.locationName);
  const endLocation = toTitleCase(commute.universities.universityName);
  const departureDateTime = formatReadableDate(commute.departureDateTime);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">
            Cancel Commute
          </DialogTitle>
          <DialogDescription className="pt-2">
            You are cancelling your commute from {startLocation} to{' '}
            {endLocation} on {departureDateTime}.
          </DialogDescription>
          <DialogDescription className="text-muted-foreground mt-1">
            This action cannot be undone.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex flex-col gap-2 sm:flex-row sm:justify-between">
          <Button
            variant="outline"
            onClick={onClose}
            className="w-full sm:w-auto"
          >
            Keep Commute
          </Button>
          <Button
            variant="destructive"
            onClick={onCancelCommute}
            className="w-full sm:w-auto"
          >
            Confirm Cancellation
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
