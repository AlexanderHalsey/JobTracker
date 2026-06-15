import { PrismaClient } from "@generated/prisma/client"
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3"
import { createManyApplications, createManyCompanies } from "./mocks"

const url = process.env.DATABASE_URL
if (!url) throw new Error("DATABASE_URL is not set")
const prisma = new PrismaClient({
  adapter: new PrismaBetterSqlite3({ url: url.replace(/^file:/, "") }),
})

async function main() {
  await prisma.application.deleteMany()
  await prisma.company.deleteMany()

  const companies = await prisma.company.createManyAndReturn({
    data: createManyCompanies(),
    select: { id: true, slug: true },
  })
  await prisma.application.createMany({
    data: createManyApplications(
      companies.reduce((acc, c) => ({ ...acc, [c.slug]: c.id }), {}),
    ),
  })
  // Uncomment to seed the search action.
  // await prisma.action.createMany({
  //   data: [
  //     {
  //       name: "search",
  //       description: "Run the full search pipeline for the day",
  //       command: "~/scripts/run-search.sh",
  //     },
  //   ],
  // })
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
