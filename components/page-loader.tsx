// components/page-loader.tsx
import { Spinner } from "./ui"

export function PageLoader() {
  return (
    <div className="flex min-h-svh items-center justify-center">
      <Spinner className="size-10" />
    </div>
  )
}
