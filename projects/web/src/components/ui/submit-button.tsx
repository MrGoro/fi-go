import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

type Variant = 'primary' | 'outline';

const DISABLED_BASE_CLASS =
  'aria-disabled:opacity-40 aria-disabled:cursor-not-allowed aria-disabled:scale-100 aria-disabled:shadow-none ' +
  'aria-disabled:hover:brightness-100 aria-disabled:active:brightness-100 aria-disabled:active:scale-100';

const VARIANT_CLASS: Record<Variant, string> = {
  primary:
    'bg-primary text-white ' +
    'hover:brightness-110 hover:shadow-[0_6px_20px_hsl(var(--primary)/0.35)] ' +
    'active:scale-[0.98] active:brightness-95 ' +
    DISABLED_BASE_CLASS,
  outline:
    'border border-primary bg-card text-primary ' +
    'shadow-[0_2px_10px_hsl(var(--foreground)/0.07)] ' +
    'hover:bg-primary/5 ' +
    'active:scale-[0.98] ' +
    DISABLED_BASE_CLASS +
    ' aria-disabled:hover:bg-card',
};

interface SubmitButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
  variant?: Variant;
  /** Override-Klassen für den inneren <button>. */
  children: ReactNode;
}

/**
 * App-weiter "Pill"-Button (h-13, rounded-2xl) mit Loading-Spinner-Swap.
 * Ersetzt das `PrimaryButton` aus LoginView und diverse Inline-Buttons.
 */
export const SubmitButton = forwardRef<HTMLButtonElement, SubmitButtonProps>(
  function SubmitButton({ loading, disabled, children, className, type = 'button', variant = 'primary', onClick, ...props }, ref) {
    const isDisabled = Boolean(disabled || loading);
    return (
      <button
        ref={ref}
        type={type}
        // Do NOT set native `disabled` for an incomplete form: a natively
        // disabled button drops out of the tab order. Whenever it is the last
        // focusable control in a focus-trapped dialog/drawer (Radix FocusScope),
        // Tab would then wrap on the preceding <input type="time"> element
        // instead of advancing to its next native segment (hours → minutes).
        // `aria-disabled` keeps the button in the tab order and still blocks clicks.
        disabled={loading}
        aria-disabled={isDisabled || undefined}
        onClick={(event) => {
          if (isDisabled) {
            event.preventDefault();
            return;
          }
          onClick?.(event);
        }}
        className={cn(
          'w-full h-13 rounded-2xl font-semibold text-[15px]',
          'flex items-center justify-center gap-1.5',
          'transition-all duration-150',
          'focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-primary/30',
          VARIANT_CLASS[variant],
          className,
        )}
        {...props}
      >
        {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : children}
      </button>
    );
  },
);
