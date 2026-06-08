/**
 * Chunks may straddle line boundaries; call flush() when the stream closes to drain any trailing fragment.
 */
export function makeLineBuffer(onLine: (line: string) => Promise<void>) {
  let buf = ""
  return {
    handle(chunk: Buffer) {
      buf += chunk.toString()
      const lines = buf.split("\n")
      buf = lines.pop() ?? ""
      for (const line of lines) {
        onLine(line)
      }
    },
    flush() {
      if (buf) {
        onLine(buf)
        buf = ""
      }
    },
  }
}

export type LineBuffer = ReturnType<typeof makeLineBuffer>
