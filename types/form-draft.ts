export type FormDraft<T> = T extends
  | Date
  | File
  | Map<string, T>
  | Set<T>
  | WeakMap<WeakKey, T>
  | WeakSet<WeakKey>
  | RegExp
  | ArrayBuffer
  | SharedArrayBuffer
  | DataView
  ? T
  : T extends Array<infer U>
    ? FormDraft<U>[]
    : T extends object
      ? { [K in keyof T]?: FormDraft<T[K]> }
      : T
