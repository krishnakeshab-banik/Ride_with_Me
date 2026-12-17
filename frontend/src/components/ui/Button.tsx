import { ArrowRight } from 'lucide-react';
import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { BrandLoader } from '@/components/ui/BrandLoader';
import { cn } from '@/utils/cn';

type ButtonVariant = 'primary' | 'secondary' | 'text';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  loading?: boolean;
  withArrow?: boolean;
  fullWidth?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'h-14 rounded-control bg-primary px-6 text-base font-semibold text-on-primary hover:bg-primary-hover',
  secondary:
    'h-14 rounded-control border border-line bg-surface px-6 text-base font-semibold text-primary hover:bg-primary-soft',
  text: 'h-11 bg-transparent px-2 text-base font-semibold text-primary hover:text-primary-hover',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button({
  variant = 'primary',
  loading = false,
  withArrow = false,
  fullWidth = true,
  disabled,
  className,
  children,
  type = 'button',
  ...rest
}, ref) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      className={cn(
        'inline-flex items-center justify-center gap-2 transition duration-150 active:scale-[0.98]',
        fullWidth && 'w-full',
        'disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100',
        variantClasses[variant],
        className,
      )}
      {...rest}
    >
      {children}
      {loading ? (
        <BrandLoader variant="car" size="sm" />
      ) : (
        withArrow && <ArrowRight className="size-5" aria-hidden />
      )}
    </button>
  );
});
