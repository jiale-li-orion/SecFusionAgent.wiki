import * as AccordionPrimitive from "@radix-ui/react-accordion"
import * as DialogPrimitive from "@radix-ui/react-dialog"
import * as DropdownPrimitive from "@radix-ui/react-dropdown-menu"
import * as PopoverPrimitive from "@radix-ui/react-popover"
import * as ScrollAreaPrimitive from "@radix-ui/react-scroll-area"
import * as TabsPrimitive from "@radix-ui/react-tabs"
import * as ToggleGroupPrimitive from "@radix-ui/react-toggle-group"
import * as TooltipPrimitive from "@radix-ui/react-tooltip"
import { ChevronDown, Check } from "lucide-react"
import { cn } from "../lib"

export const TooltipProvider = TooltipPrimitive.Provider

export function Tooltip({ children, content, side = "right", delayDuration = 250 }) {
  return (
    <TooltipPrimitive.Root delayDuration={delayDuration}>
      <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
      <TooltipPrimitive.Portal>
        <TooltipPrimitive.Content
          side={side}
          sideOffset={8}
          className="z-[100] rounded-md bg-[#172033] px-2.5 py-1.5 text-[14px] font-medium text-white shadow-xl"
        >
          {content}
          <TooltipPrimitive.Arrow className="fill-[#172033]" />
        </TooltipPrimitive.Content>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  )
}

export const Sheet = DialogPrimitive.Root
export const SheetTrigger = DialogPrimitive.Trigger
export const SheetClose = DialogPrimitive.Close

export function SheetContent({ className, children, title }) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-[80] bg-slate-950/24 backdrop-blur-[1px] data-[state=open]:animate-[sf-overlay-in_.18s_ease-out_both]" />
      <DialogPrimitive.Content
        className={cn(
          "fixed inset-y-0 right-0 z-[90] flex w-[min(94vw,760px)] flex-col border-l border-[#D1D9E6] bg-white shadow-[-24px_0_80px_rgba(15,23,42,.18)] outline-none data-[state=open]:animate-[sf-sheet-in_.24s_var(--sf-ease-out)_both]",
          className
        )}
      >
        {title ? <DialogPrimitive.Title className="sr-only">{title}</DialogPrimitive.Title> : null}
        {children}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  )
}

export const Tabs = TabsPrimitive.Root
export function TabsContent({ className, children, ...props }) {
  return (
    <TabsPrimitive.Content
      className={cn("outline-none data-[state=active]:animate-[sf-panel-in_.18s_var(--sf-ease-out)_both]", className)}
      {...props}
    >
      {children}
    </TabsPrimitive.Content>
  )
}

export function TabsList({ className, children }) {
  return (
    <TabsPrimitive.List className={cn("inline-flex items-center rounded-lg bg-black/[.045] p-1", className)}>
      {children}
    </TabsPrimitive.List>
  )
}

export function TabsTrigger({ className, children, ...props }) {
  return (
    <TabsPrimitive.Trigger
      className={cn(
        "rounded-md px-3.5 py-2 text-[14px] font-medium text-slate-700 outline-none transition-[color,background-color,box-shadow,transform] duration-200 ease-[var(--sf-ease-out)] hover:text-slate-950 focus-visible:ring-2 focus-visible:ring-[#2559D6]/30 active:scale-[.98] data-[state=active]:bg-white data-[state=active]:text-slate-950 data-[state=active]:shadow-sm",
        className
      )}
      {...props}
    >
      {children}
    </TabsPrimitive.Trigger>
  )
}

export function ScrollArea({ className, children }) {
  return (
    <ScrollAreaPrimitive.Root className={cn("overflow-hidden", className)}>
      <ScrollAreaPrimitive.Viewport className="size-full">{children}</ScrollAreaPrimitive.Viewport>
      <ScrollAreaPrimitive.Scrollbar orientation="vertical" className="flex w-2.5 touch-none select-none p-[2px]">
        <ScrollAreaPrimitive.Thumb className="relative flex-1 rounded-full bg-slate-300" />
      </ScrollAreaPrimitive.Scrollbar>
      <ScrollAreaPrimitive.Corner />
    </ScrollAreaPrimitive.Root>
  )
}

export const Accordion = AccordionPrimitive.Root

export function AccordionItem({ value, className, children }) {
  return <AccordionPrimitive.Item value={value} className={cn("border-b border-[#D1D9E6]", className)}>{children}</AccordionPrimitive.Item>
}

export function AccordionTrigger({ className, children }) {
  return (
    <AccordionPrimitive.Header>
      <AccordionPrimitive.Trigger className={cn("group flex w-full items-center justify-between gap-4 py-4 text-left text-[15px] font-semibold text-slate-900", className)}>
        {children}
        <ChevronDown className="size-4 shrink-0 text-slate-600 transition-transform duration-200 ease-[var(--sf-ease-out)] group-data-[state=open]:rotate-180" />
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  )
}

export function AccordionContent({ className, children }) {
  return (
    <AccordionPrimitive.Content className="overflow-hidden text-[15px] data-[state=closed]:animate-[accordion-up_.18s_ease-out] data-[state=open]:animate-[accordion-down_.18s_ease-out]">
      <div className={cn("pb-5 leading-7 text-slate-700", className)}>{children}</div>
    </AccordionPrimitive.Content>
  )
}

export const Popover = PopoverPrimitive.Root
export const PopoverTrigger = PopoverPrimitive.Trigger

export function PopoverContent({ className, children, align = "end", sideOffset = 8 }) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        align={align}
        sideOffset={sideOffset}
        className={cn("z-50 w-[300px] rounded-xl border border-[#D1D9E6] bg-white p-4 shadow-[0_18px_60px_rgba(42,60,92,.16)] outline-none data-[state=open]:animate-[sf-panel-in_.18s_var(--sf-ease-out)_both]", className)}
      >
        {children}
      </PopoverPrimitive.Content>
    </PopoverPrimitive.Portal>
  )
}

export const DropdownMenu = DropdownPrimitive.Root
export const DropdownMenuTrigger = DropdownPrimitive.Trigger

export function DropdownMenuContent({ className, children, align = "end" }) {
  return (
    <DropdownPrimitive.Portal>
      <DropdownPrimitive.Content
        align={align}
        sideOffset={8}
        className={cn("z-50 min-w-[180px] rounded-xl border border-[#D1D9E6] bg-white p-1.5 shadow-[0_18px_60px_rgba(42,60,92,.16)] outline-none data-[state=open]:animate-[sf-panel-in_.18s_var(--sf-ease-out)_both]", className)}
      >
        {children}
      </DropdownPrimitive.Content>
    </DropdownPrimitive.Portal>
  )
}

export function DropdownMenuItem({ className, children, inset = false, ...props }) {
  return (
    <DropdownPrimitive.Item
      className={cn(
        "flex cursor-default select-none items-center gap-2 rounded-lg px-3 py-2 text-[14px] text-slate-700 outline-none data-[highlighted]:bg-slate-100 data-[highlighted]:text-slate-950",
        inset && "pl-8",
        className
      )}
      {...props}
    >
      {children}
    </DropdownPrimitive.Item>
  )
}

export const Dialog = DialogPrimitive.Root
export const DialogTrigger = DialogPrimitive.Trigger
export const DialogClose = DialogPrimitive.Close

export function DialogContent({ className, children, title }) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-[80] bg-[#172033]/35 backdrop-blur-[2px] data-[state=open]:animate-[sf-overlay-in_.18s_ease-out_both]" />
      <DialogPrimitive.Content
        className={cn(
          "fixed left-1/2 top-1/2 z-[90] max-h-[86vh] w-[min(92vw,760px)] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-2xl border border-[#D1D9E6] bg-white shadow-[0_28px_100px_rgba(42,60,92,.28)] outline-none data-[state=open]:animate-[sf-dialog-in_.2s_var(--sf-ease-out)_both]",
          className
        )}
      >
        {title ? <DialogPrimitive.Title className="sr-only">{title}</DialogPrimitive.Title> : null}
        {children}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  )
}

export function ToggleGroup({ className, children, ...props }) {
  return (
    <ToggleGroupPrimitive.Root className={cn("inline-flex rounded-lg bg-black/[.045] p-1", className)} {...props}>
      {children}
    </ToggleGroupPrimitive.Root>
  )
}

export function ToggleItem({ className, children, ...props }) {
  return (
    <ToggleGroupPrimitive.Item
      className={cn("rounded-md px-3 py-1.5 text-[14px] font-medium text-slate-700 transition-[color,background-color,box-shadow,transform] duration-200 ease-[var(--sf-ease-out)] hover:text-slate-950 active:scale-[.98] data-[state=on]:bg-white data-[state=on]:text-slate-950 data-[state=on]:shadow-sm", className)}
      {...props}
    >
      {children}
    </ToggleGroupPrimitive.Item>
  )
}

export function CheckRow({ checked = true, children, className }) {
  return (
    <div className={cn("flex items-start gap-3 py-2.5 text-[15px] leading-6 text-slate-700", className)}>
      <span className={cn("mt-0.5 grid size-5 shrink-0 place-items-center rounded-md border", checked ? "border-[#2559D6] bg-[#2559D6] text-white" : "border-slate-300 bg-white")}>
        {checked ? <Check className="size-3.5" /> : null}
      </span>
      <span>{children}</span>
    </div>
  )
}
