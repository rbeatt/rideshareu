'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@components/common/avatar';
import { Button } from '@components/common/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@components/common/dialog';
import Notifications from '@lib/constants/messages';
import { useRating } from '@lib/context/rating-context';
import { useToast } from '@lib/context/toast-context';
import { CommuteDetails } from '@lib/types/commute-combined';
import { ToastType } from '@lib/types/toast';
import { formatReadableDate, toTitleCase } from '@lib/utils';
import { Star, ThumbsUp } from 'lucide-react';
import { useState } from 'react';

interface RateCommuteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRatingSubmitted: () => void;
  commute: CommuteDetails;
  userId: string;
}

export default function RateCommuteModal({
  isOpen,
  onClose,
  onRatingSubmitted,
  commute,
  userId,
}: RateCommuteModalProps) {
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const { createRating } = useRating();
  const { addToast } = useToast();

  const handleSubmit = async () => {
    if (rating === 0) return;
    setIsSubmitting(true);
    try {
      await createRating(userId, commute.commuteId, rating);
      setIsSuccess(true);
      onRatingSubmitted();
      addToast(Notifications.RATING.CREATE_RATING_SUCCESS, ToastType.SUCCESS);
    } catch (error) {
      console.error('Failed to submit rating:', error);
      addToast(Notifications.RATING.CREATE_RATING_FAILED, ToastType.ERROR);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setRating(0);
    setHoveredRating(0);
    setIsSuccess(false);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Rate Your Commute</DialogTitle>
          <DialogDescription>
            How was your experience with {commute.userProfile.firstName}?
          </DialogDescription>
        </DialogHeader>
        {!isSuccess ? (
          <>
            <div className="flex flex-col items-center space-y-4 py-4">
              <div className="flex items-center space-x-4">
                <Avatar className="size-16 border-2 border-green-100">
                  {commute.userProfile.avatar && (
                    <AvatarImage
                      src={commute.userProfile.avatar}
                      alt={commute.userProfile.firstName}
                    />
                  )}
                  <AvatarFallback className="bg-green-50 text-green-700">
                    {(
                      commute.userProfile.firstName[0] +
                      commute.userProfile.lastName[0]
                    ).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-medium">
                    {commute.userProfile.firstName}
                  </h3>
                  <p className="text-muted-foreground text-sm">
                    From {toTitleCase(commute.startLocation.locationName)} to{' '}
                    {commute.universities.universityName}
                  </p>
                  <div className="mt-1 flex items-center space-x-2">
                    <span className="inline-flex items-center rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">
                      Completed
                    </span>
                    <span className="text-muted-foreground text-xs">
                      {formatReadableDate(commute.departureDateTime)}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-center space-x-1 py-6">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoveredRating(star)}
                    onMouseLeave={() => setHoveredRating(0)}
                    className="rounded-md p-1 focus:outline-none"
                  >
                    <Star
                      className={`size-10 ${
                        star <= (hoveredRating || rating)
                          ? 'fill-yellow-400 text-yellow-400'
                          : 'text-gray-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
            <DialogFooter className="flex justify-center">
              <Button
                onClick={handleSubmit}
                disabled={rating === 0 || isSubmitting}
              >
                {isSubmitting ? 'Submitting...' : 'Submit Rating'}
              </Button>
            </DialogFooter>
          </>
        ) : (
          <div className="flex flex-col items-center space-y-4 py-8">
            <div className="rounded-full bg-green-100 p-3">
              <ThumbsUp className="size-8 text-green-600" />
            </div>
            <h3 className="text-xl font-semibold">Thanks for your feedback!</h3>
            <p className="text-muted-foreground text-center">
              Your rating helps improve the community.
            </p>
            <Button onClick={handleClose}>Close</Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
