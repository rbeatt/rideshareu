import { useRating } from '@lib/context/rating-context';
import { Star } from 'lucide-react';
import { useEffect, useState } from 'react';

interface UserRatingProps {
  userId: string;
}

const UserRating = ({ userId }: UserRatingProps) => {
  const { getAverageRating } = useRating();
  const [rating, setRating] = useState<number>(0);

  useEffect(() => {
    let mounted = true;
    getAverageRating(userId).then((avg: number) => {
      if (mounted) {
        setRating(avg);
      }
    });
    return () => {
      mounted = false;
    };
  }, [userId, getAverageRating]);

  const renderRating = (rating: number) => {
    const normalizedRating = Math.min(5, Math.max(0, rating));
    return (
      <div className="flex items-center gap-1">
        <div className="flex">
          {[1, 2, 3, 4, 5].map((star) => (
            <Star
              key={star}
              className={`size-4 ${
                star <= normalizedRating
                  ? 'fill-yellow-400 text-yellow-400'
                  : 'fill-none text-gray-300'
              }`}
            />
          ))}
        </div>
        <span className="text-sm font-medium text-[hsl(var(--primary-foreground))]">
          {normalizedRating.toFixed(1)}
        </span>
      </div>
    );
  };

  return renderRating(rating);
};

export default UserRating;
