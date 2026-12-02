import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full text-[13.5px] font-medium transition-[background-color,border-color,color,box-shadow,transform] duration-200 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/15 disabled:pointer-events-none disabled:opacity-45 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-white shadow-[0_8px_20px_-12px_rgba(227,30,38,0.8)] hover:bg-[#c8161d]",
        destructive:
          "bg-red-600 text-white shadow-sm hover:bg-red-700",
        // icon-only remove buttons on repeatable items
        destructiveIcon:
          "rounded-lg border border-red-200 bg-red-50 text-red-600 shadow-none hover:border-red-600 hover:bg-red-600 hover:text-white",
        outline:
          "border border-black/15 bg-white text-secondary shadow-sm hover:border-secondary/50 hover:bg-[#F4F4F2]",
        secondary:
          "bg-secondary text-white shadow-sm hover:bg-[#1f1f1f]",
        ghost: "text-secondary hover:bg-black/[0.05]",
        link: "rounded-none text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-5",
        sm: "h-8 px-3.5 text-xs",
        lg: "h-11 px-8",
        icon: "h-9 w-9 p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

// "Add item" buttons on repeatable lists: dashed, quiet until hovered.
const addItemClass =
  "h-9 rounded-full border border-dashed border-primary/45 bg-primary/[0.04] px-4 text-[13px] text-primary shadow-none hover:border-solid hover:border-primary hover:bg-primary hover:text-white"

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
  addItem?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, addItem, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(
          buttonVariants({ variant, size }),
          addItem && addItemClass,
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
