import { createUrlWhereCodec } from "@/lib/url/where"
import type { InferValues } from "@/lib/url/codec"

import { APPLICATION_STATUSES } from "@/models"
import type { Prisma } from "@/prisma/generated/prisma/browser"

export const APPLICATION_SEARCH_FIELDS = [
  "company.name",
  "role",
  "jobBoard",
  "listingUrl",
  "notes",
] as const

const w = createUrlWhereCodec<Prisma.ApplicationWhereInput>()

const codecs = {
  company: w.multiString({ param: "company", field: "company.slug" }),
  status: w.multiEnum({
    param: "status",
    field: "status",
    values: APPLICATION_STATUSES,
  }),
  role: w.textContains({ param: "role", field: "role" }),
  jobBoard: w.textContains({ param: "jobBoard", field: "jobBoard" }),
  listing: w.textContains({ param: "listing", field: "listingUrl" }),
  applied: w.dateRange({ param: "applied", field: "appliedAt" }),
  q: w.textSearch({ param: "q", fields: APPLICATION_SEARCH_FIELDS }),
}

const { q: applicationSearch, ...filterCodecs } = codecs

// Full collection — for the server: parse + toWhere (includes search).
export const applicationQuery = w.compose(codecs)
// Filter-only view — for the popover: write / clear / count never touch `q`.
export const applicationFilters = w.compose(filterCodecs)
// Search-only view — for the search box: write / clear / count only cares about `q`.
export { applicationSearch }

export type ApplicationFilterValues = InferValues<typeof applicationFilters>
