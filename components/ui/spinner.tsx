import { cn } from '@/lib/utils';

interface SpinnerProps {
  className?: string;
  size?: number | string;
}

export function Spinner({ className, size = 24 }: SpinnerProps) {
  return (
    <div className={cn('flex items-center justify-center', className)}>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="text-muted-foreground animate-spin"
      >
        <path d="M21 12a9 9 0 1 1-6.219-8.56" />
      </svg>
    </div>
  );
}

export function LoadingOverlay() {
  return (
    <div className="bg-background/50 absolute inset-0 z-50 flex items-center justify-center backdrop-blur-sm">
      <Spinner size={32} />
    </div>
  );
}
