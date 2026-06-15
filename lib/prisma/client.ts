import { PrismaClient } from "@generated/prisma/client"
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3"

const globalForPrisma = global as unknown as {
  prisma: PrismaClient
}

const url = process.env.DATABASE_URL
if (!url) throw new Error("DATABASE_URL is not set")
const adapter = new PrismaBetterSqlite3({
  url: url.replace(/^file:/, ""),
})

const prisma = globalForPrisma.prisma || new PrismaClient({ adapter })

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma

export default prisma
