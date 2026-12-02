"use client"

import * as React from "react"
import * as LabelPrimitive from "@radix-ui/react-label"
import { Eye, EyeOff } from "lucide-react"
import { cn } from "@/lib/utils"

type LabelProps = React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root> & {
  // section title of an AdminItemContainer card
  main?: boolean
  oneInput?: boolean
  isHidden?: boolean
  onToggleHidden?: () => void
}

const Label = React.forwardRef<
  React.ElementRef<typeof LabelPrimitive.Root>,
  LabelProps
>(({ className, main, oneInput, isHidden, onToggleHidden, children, ...props }, ref) => {
  if (main) {
    // A section title is NOT a <label>: a label forwards every click on it to the first
    // button inside (the visibility toggle), which flipped Visible/Hidden on expand.
    const { id, style, title } = props
    return (
      <div
        id={id}
        style={style}
        title={title}
        role="heading"
        aria-level={2}
        data-section-title=""
        className={cn(
          "relative flex items-center justify-between gap-3 border-b border-black/[0.07] py-5 pl-6 pr-5 font-tasa text-[17px] font-semibold leading-none text-secondary",
          "before:absolute before:left-0 before:top-1/2 before:h-5 before:w-[3px] before:-translate-y-1/2 before:rounded-r-full before:bg-primary before:transition-[height] before:duration-400 before:ease-[cubic-bezier(0.34,1.4,0.5,1)]",
          className
        )}
      >
        <span className="min-w-0 truncate">{children}</span>
        {onToggleHidden !== undefined && (
          <button
            type="button"
            onClick={(e) => {
              // don't let the card header also toggle open/closed
              e.preventDefault()
              e.stopPropagation()
              onToggleHidden()
            }}
            onKeyDown={(e) => e.stopPropagation()}
            title={isHidden ? "Hidden on website: click to show" : "Visible on website: click to hide"}
            aria-pressed={!isHidden}
            aria-label={isHidden ? "Show section on website" : "Hide section on website"}
            className={cn(
              "flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full ring-1 transition-colors",
              isHidden
                ? "bg-black/[0.04] text-secondary/55 ring-black/10 hover:bg-black/[0.07]"
                : "bg-emerald-50 text-emerald-700 ring-emerald-200 hover:bg-emerald-100"
            )}
          >
            {isHidden ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        )}
      </div>
    )
  }

  return (
    <LabelPrimitive.Root
      ref={ref}
      className={cn(
        "text-[14px] font-medium leading-none text-secondary/85 peer-disabled:cursor-not-allowed peer-disabled:opacity-70",
        oneInput && "font-semibold",
        className
      )}
      {...props}
    >
      {children}
    </LabelPrimitive.Root>
  )
})
Label.displayName = LabelPrimitive.Root.displayName

export { Label }
