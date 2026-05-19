export type ObjectValuedPaths<T> = {
  [K in keyof T & string]: NonNullable<T[K]> extends readonly unknown[]
    ? never
    : NonNullable<T[K]> extends Record<string, unknown>
      ? K | `${K}.${ObjectValuedPaths<NonNullable<T[K]>>}`
      : never
}[keyof T & string]
