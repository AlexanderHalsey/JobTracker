"use client"

export default function ExternalLink({
  url,
  ...props
}: { url: string } & Omit<
  React.AnchorHTMLAttributes<HTMLAnchorElement>,
  "href" | "target" | "rel" | "className" | "onClick"
>) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="text-primary no-underline underline-offset-4 hover:underline"
      onClick={(e) => e.stopPropagation()}
      {...props}
    >
      {url}
    </a>
  )
}
