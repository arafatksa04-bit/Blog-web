import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@/lib/utils';

/**
 * Badge — shadcn/ui style, ArthoVerse brand tokens.
 *
 * Variants map one-to-one onto the brand's role colours (BRAND.md):
 * `default` blue (brand), `trending` rose #E11D48, `money` green
 * #059669, `affiliate` amber #D97706, `secondary` neutral slate.
 * No other hues: category pills must use one of these, never an
 * arbitrary DB-driven colour.
 *
 * Sizes: `default` is text-xs; `sm` preserves the pre-existing 10px
 * pills in PostCard (audit F-14 notes 10px is below the brand floor —
 * raising it is a separate typeset decision, not smuggled in here).
 */
const badgeVariants = cva(
  'inline-flex items-center rounded-full border px-2.5 py-0.5 font-bold transition-colors focus:outline-none focus:ring-2 focus:ring-brand-600 focus:ring-offset-2',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-brand-600 text-white shadow-md',
        secondary:
          'border-transparent bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
        trending: 'border-transparent bg-rose-600 text-white shadow-md',
        money: 'border-transparent bg-emerald-600 text-white shadow-md',
        affiliate:
          'border-amber-500/30 bg-slate-900/80 text-amber-300 backdrop-blur',
        outline: 'border-slate-200 text-slate-700 dark:border-slate-700 dark:text-slate-300',
      },
      size: {
        default: 'text-xs',
        sm: 'text-[10px]',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, size, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant, size }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
