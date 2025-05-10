import { Badge } from '@/components/ui/badge';
import { Star, StarHalf, StarOff } from 'lucide-react';

interface RatingBadgeProps {
  rating: string;
  showLabel?: boolean;
  showStars?: boolean;
  className?: string;
}

/**
 * A component for displaying rating as badges with appropriate styling
 * Handles both standard rating labels and translation keys
 */
export function RatingBadge({ 
  rating, 
  showLabel = true, 
  showStars = true,
  className = '' 
}: RatingBadgeProps) {
  const normalizedRating = rating.toLowerCase();
  
  // Handle both possible formats: direct strings like "poor" or translation keys like "rating.poor"
  const ratingValue = normalizedRating.includes('rating.') 
    ? normalizedRating.split('.')[1] 
    : normalizedRating;
  
  // Map each rating to appropriate styling
  const getStylesByRating = () => {
    switch(ratingValue) {
      case 'excellent':
        return {
          label: 'Excellent',
          bgColor: 'bg-green-50 dark:bg-green-950/30',
          textColor: 'text-green-700 dark:text-green-400',
          borderColor: 'border-green-200 dark:border-green-800',
          stars: 5
        };
      case 'good':
        return {
          label: 'Good',
          bgColor: 'bg-blue-50 dark:bg-blue-950/30',
          textColor: 'text-blue-700 dark:text-blue-400',
          borderColor: 'border-blue-200 dark:border-blue-800',
          stars: 4
        };
      case 'average':
        return {
          label: 'Average',
          bgColor: 'bg-yellow-50 dark:bg-yellow-950/30',
          textColor: 'text-yellow-700 dark:text-yellow-400',
          borderColor: 'border-yellow-200 dark:border-yellow-800',
          stars: 3
        };
      case 'poor':
        return {
          label: 'Poor',
          bgColor: 'bg-red-50 dark:bg-red-950/30',
          textColor: 'text-red-700 dark:text-red-400',
          borderColor: 'border-red-200 dark:border-red-800',
          stars: 1
        };
      default:
        return {
          label: ratingValue.charAt(0).toUpperCase() + ratingValue.slice(1),
          bgColor: 'bg-gray-50 dark:bg-gray-900',
          textColor: 'text-gray-700 dark:text-gray-400',
          borderColor: 'border-gray-200 dark:border-gray-800',
          stars: 0
        };
    }
  };
  
  const styles = getStylesByRating();
  
  return (
    <Badge 
      variant="outline" 
      className={`${styles.bgColor} ${styles.textColor} ${styles.borderColor} ${className} flex items-center`}
    >
      {showStars && styles.stars > 0 && (
        <span className="flex mr-1.5">
          {Array(5).fill(0).map((_, index) => {
            if (index < styles.stars) {
              return <Star key={index} className="h-3 w-3 fill-current" />;
            } else if (index === styles.stars && styles.stars % 1 !== 0) {
              return <StarHalf key={index} className="h-3 w-3 fill-current" />;
            } else {
              return <StarOff key={index} className="h-3 w-3 stroke-current opacity-40" />;
            }
          })}
        </span>
      )}
      {showLabel && (
        <span>{styles.label}</span>
      )}
    </Badge>
  );
}