import { Badge } from '@/components/ui/badge';

interface RatingBadgeProps {
  rating: string;
  className?: string;
}

/**
 * A simple component for displaying rating as colored badges
 * Handles both standard rating labels and translation keys
 */
export function RatingBadge({ 
  rating, 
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
          borderColor: 'border-green-200 dark:border-green-800'
        };
      case 'good':
        return {
          label: 'Good',
          bgColor: 'bg-blue-50 dark:bg-blue-950/30',
          textColor: 'text-blue-700 dark:text-blue-400',
          borderColor: 'border-blue-200 dark:border-blue-800'
        };
      case 'average':
        return {
          label: 'Average',
          bgColor: 'bg-yellow-50 dark:bg-yellow-950/30',
          textColor: 'text-yellow-700 dark:text-yellow-400',
          borderColor: 'border-yellow-200 dark:border-yellow-800'
        };
      case 'poor':
        return {
          label: 'Poor',
          bgColor: 'bg-red-50 dark:bg-red-950/30',
          textColor: 'text-red-700 dark:text-red-400',
          borderColor: 'border-red-200 dark:border-red-800'
        };
      default:
        return {
          label: ratingValue.charAt(0).toUpperCase() + ratingValue.slice(1),
          bgColor: 'bg-gray-50 dark:bg-gray-900',
          textColor: 'text-gray-700 dark:text-gray-400',
          borderColor: 'border-gray-200 dark:border-gray-800'
        };
    }
  };
  
  const styles = getStylesByRating();
  
  return (
    <Badge 
      variant="outline" 
      className={`${styles.bgColor} ${styles.textColor} ${styles.borderColor} ${className}`}
    >
      {styles.label}
    </Badge>
  );
}