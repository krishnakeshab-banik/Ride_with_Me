import { cn } from '@/utils/cn';

interface ProgressSegmentsProps {
  current: number;
  total: number;
}

export function ProgressSegments({ current, total }: ProgressSegmentsProps) {
  return (
    <div
      role="progressbar"
      aria-valuemin={1}
      aria-valuemax={total}
      aria-valuenow={current}
      aria-label={`Step ${current} of ${total}`}
      className="flex flex-1 gap-1"
    >
      {Array.from({ length: total }, (_, index) => (
        <span
          key={index}
          className={cn(
            'h-1 flex-1 rounded-full transition-colors duration-300',
            index < current ? 'bg-primary' : 'bg-line',
          )}
        />
      ))}
    </div>
  );
}
