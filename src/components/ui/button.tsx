import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg font-semibold ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-60 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-compass-600 text-white shadow-sm hover:bg-compass-700 disabled:bg-compass-300 disabled:shadow-none",
        primary: "bg-compass-600 text-white shadow-sm hover:bg-compass-700 disabled:bg-compass-300 disabled:shadow-none",
        secondary: "bg-compass-50 text-compass-700 hover:bg-compass-100",
        outline: "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
        ghost: "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50",
        destructive: "border border-red-200 bg-white text-coral hover:bg-red-50",
        danger: "border border-red-200 bg-white text-coral hover:bg-red-50",
        link: "text-compass-700 underline-offset-4 hover:underline",
      },
      size: {
        default: "px-5 py-2.5 text-sm",
        md: "px-5 py-2.5 text-sm",
        sm: "px-3.5 py-2 text-xs",
        lg: "px-6 py-3 text-base",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />;
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
