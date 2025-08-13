import { Button } from '@components/common/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@components/common/dialog';
import { Textarea } from '@components/common/textarea';
import { CommuteDetails } from '@lib/types/commute-combined';
import { toTitleCase } from '@lib/utils';
import React, { useState } from 'react';

interface ReportCommuteModalProps {
  isOpen: boolean;
  commute: CommuteDetails;
  onClose: () => void;
  onSubmit: (reportMessage: string) => void;
}

const ReportCommuteModal: React.FC<ReportCommuteModalProps> = ({
  isOpen,
  commute,
  onClose,
  onSubmit,
}) => {
  const [reportMessage, setReportMessage] = useState('');

  const handleSubmit = () => {
    if (!reportMessage.trim()) {
      alert('Please enter a report message.');
      return;
    }

    onSubmit(reportMessage);
    setReportMessage('');
    onClose();
  };

  const handleClose = () => {
    setReportMessage('');
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            Report for Commute {toTitleCase(commute.startLocation.locationName)}{' '}
            to {commute.universities.universityName}
          </DialogTitle>
          <DialogDescription>
            Please describe the issue you want to report.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <Textarea
            className="min-h-[120px]"
            placeholder="Enter your report message here..."
            value={reportMessage}
            onChange={(e) => setReportMessage(e.target.value)}
          />
        </div>
        <DialogFooter className="flex flex-col gap-2 sm:flex-row sm:justify-between">
          <Button variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={!reportMessage.trim()}>
            Submit Report
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ReportCommuteModal;
