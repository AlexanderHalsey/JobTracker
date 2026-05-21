import { z } from "zod"

z.config({
  customError: (iss) => {
    if (
      iss.code === "invalid_type" ||
      (iss.origin === "string" && iss.code === "too_small" && iss.input === "")
    ) {
      return "Required"
    }
  },
})
