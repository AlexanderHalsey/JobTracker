/**
 * Chunks may straddle line boundaries; call flush() when the stream closes to drain any trailing fragment.
 */
export function makeLineBuffer(onLine: (line: string) => Promise<void>) {
  let buf = ""
  return {
    async handle(chunk: Buffer) {
      buf += chunk.toString()
      const lines = buf.split("\n")
      buf = lines.pop() ?? ""
      for (const line of lines) {
        await onLine(line)
      }
    },
    async flush() {
      if (buf) {
        await onLine(buf)
        buf = ""
      }
    },
  }
}

export type LineBuffer = ReturnType<typeof makeLineBuffer>
