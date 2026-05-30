import type React from "react"

type Provider = React.ComponentType<{ children: React.ReactNode }>

export function composeProviders(...providers: Provider[]): Provider {
  return providers.reduceRight(
    (Inner, Outer) => {
      function Wrapper({ children }: { children: React.ReactNode }) {
        return (
          <Outer>
            <Inner>{children}</Inner>
          </Outer>
        )
      }
      return Wrapper
    },
    function Base({ children }: { children: React.ReactNode }) {
      return <>{children}</>
    },
  )
}
