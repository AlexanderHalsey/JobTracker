import type { ColSpan, FieldOption, ResponsiveColSpan } from "./types"

export function optionFor(options: FieldOption[], val: string): FieldOption {
  return options.find((o) => o.value === val) ?? { value: val, label: val }
}

export function gridColsClass(
  col?: number,
  colSm?: number,
  colMd?: number,
  colLg?: number,
): string {
  return Object.entries({ "": col, sm: colSm, md: colMd, lg: colLg })
    .filter(([, c]) => c != null)
    .map(([bp, c]) => (bp ? `${bp}:grid-cols-${c}` : `grid-cols-${c}`))
    .join(" ")
}

export function gridContainerClass(
  col?: number,
  colSm?: number,
  colMd?: number,
  colLg?: number,
): string {
  const cols = gridColsClass(col, colSm, colMd, colLg)
  return cols ? `grid ${cols} gap-x-6` : ""
}

function singleColSpanClass(bp: string, value: ColSpan): string {
  const cls = value === "full" ? "col-span-full" : `col-span-${value}`
  return bp ? `${bp}:${cls}` : cls
}

export function colSpanClass(colSpan?: ResponsiveColSpan): string {
  if (!colSpan) return ""
  if (typeof colSpan === "number" || colSpan === "full")
    return singleColSpanClass("", colSpan)
  return Object.entries({
    "": colSpan.default,
    sm: colSpan.sm,
    md: colSpan.md,
    lg: colSpan.lg,
  })
    .filter(([, v]) => v != null)
    .map(([bp, v]) => singleColSpanClass(bp, v!))
    .join(" ")
}
