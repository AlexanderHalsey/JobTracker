// RecursivelyReplaceNullWithUndefined is a utility type made for the convertNullsToUndefined function. These two belong together.
export type RecursivelyReplaceNullWithUndefined<T> = T extends null
  ? undefined
  : T extends Date
    ? T
    : {
        [K in keyof T]: T[K] extends (infer U)[]
          ? RecursivelyReplaceNullWithUndefined<U>[]
          : RecursivelyReplaceNullWithUndefined<T[K]>
      }

// mutation
export function convertNullsToUndefined<T>(
  obj: T,
): RecursivelyReplaceNullWithUndefined<T> {
  if (obj === null || obj === undefined) {
    return undefined as RecursivelyReplaceNullWithUndefined<T>
  }

  // object check based on: https://stackoverflow.com/a/51458052/6489012
  if (obj.constructor.name === "Object" || Array.isArray(obj)) {
    for (const key in obj) {
      obj[key] = convertNullsToUndefined(obj[key]) as (T & {})[Extract<
        keyof (T & {}),
        string
      >]
    }
  }
  return obj as RecursivelyReplaceNullWithUndefined<T>
}
