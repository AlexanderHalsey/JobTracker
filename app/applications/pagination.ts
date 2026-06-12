import { createUrlPaginationCodec } from "@/lib/url/pagination"

export const applicationPagination = createUrlPaginationCodec({
  defaultPageSize: 10,
})
