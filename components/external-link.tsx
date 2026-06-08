"use client"

import { forwardRef } from "react"

function isSafeUrl(url: string) {
  try {
    return ["http:", "https:"].includes(new URL(url).protocol)
  } catch {
    return false
  }
}

const ExternalLink = forwardRef<
  HTMLAnchorElement,
  { url: string } & Omit<
    React.AnchorHTMLAttributes<HTMLAnchorElement>,
    "href" | "target" | "rel" | "className" | "onClick"
  >
>(({ url, children, ...props }, ref) => {
  return (
    <a
      ref={ref}
      href={isSafeUrl(url) ? url : "#"}
      target="_blank"
      rel="noopener noreferrer"
      className="text-primary no-underline underline-offset-4 hover:underline"
      onClick={(e) => e.stopPropagation()}
      {...props}
    >
      {children ?? url}
    </a>
  )
})

ExternalLink.displayName = "ExternalLink"

export default ExternalLink
