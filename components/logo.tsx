export function LogoMark({
  size = 22,
  className,
}: {
  size?: number
  className?: string
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      className={className}
      aria-hidden="true"
    >
      <rect width="32" height="32" rx="7" fill="#09090b" />
      <path d="M24 6L4 15L14 19L24 6Z" fill="white" />
      <path d="M24 6L14 19L17 26Z" fill="white" opacity="0.72" />
    </svg>
  )
}
