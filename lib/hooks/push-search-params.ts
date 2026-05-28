import { useCallback, useTransition } from "react"
import { usePathname, useSearchParams, useRouter } from "next/navigation"

export function usePushSearchParams(): {
  isUrlPending: boolean
  pushSearchParams: (mutate: (params: URLSearchParams) => void) => void
} {
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()
  const [isUrlPending, startUrlTransition] = useTransition()

  const pushSearchParams = useCallback(
    (mutate: (params: URLSearchParams) => void) => {
      const params = new URLSearchParams(searchParams?.toString() ?? "")
      mutate(params)
      const qs = params.toString()
      startUrlTransition(() => {
        router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
        router.refresh()
      })
    },
    [router, pathname, searchParams],
  )

  return { isUrlPending, pushSearchParams }
}
