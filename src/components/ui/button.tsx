import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-medium cursor-pointer transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-cta text-cta-foreground shadow-soft hover:brightness-90",
        hero: "bg-cta text-cta-foreground shadow-lift hover:brightness-90 hover:-translate-y-0.5 tracking-wide",
        cta: "bg-cta text-cta-foreground shadow-soft hover:brightness-90",
        ink: "bg-ink text-ink-foreground hover:bg-ink/90",
        destructive: "bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90",
        outline:
          "border border-input bg-card text-foreground hover:bg-secondary hover:text-secondary-foreground",
        "outline-ink":
          "border border-ink-foreground/40 bg-transparent text-ink-foreground hover:bg-ink-foreground/10",
        secondary: "bg-secondary text-secondary-foreground hover:bg-accent",
        ghost: "hover:bg-secondary hover:text-secondary-foreground",
        link: "text-primary underline-offset-4 hover:underline",
        success: "bg-success text-success-foreground hover:bg-success/90",
      },
      size: {
        default: "h-10 [@media(pointer:coarse),(max-width:1100px)]:h-11 px-4 py-2",
        sm: "h-8 [@media(pointer:coarse),(max-width:1100px)]:h-11 px-3 text-xs",
        lg: "h-12 px-7 text-base",
        icon: "h-10 w-10 [@media(pointer:coarse),(max-width:1100px)]:h-11 [@media(pointer:coarse),(max-width:1100px)]:w-11",
        "icon-sm": "h-8 w-8 [@media(pointer:coarse),(max-width:1100px)]:h-11 [@media(pointer:coarse),(max-width:1100px)]:w-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
