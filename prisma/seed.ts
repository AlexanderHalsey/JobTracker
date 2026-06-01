import { PrismaClient } from "@generated/prisma/client"
import { PrismaPg } from "@prisma/adapter-pg"
import { createManyApplications, createManyCompanies } from "./mocks"

const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: process.env.DATABASE_URL,
  }),
})

async function main() {
  const companies = await prisma.company.createManyAndReturn({
    data: createManyCompanies(),
    skipDuplicates: true,
    select: { id: true, slug: true },
  })
  await prisma.application.createMany({
    data: createManyApplications(
      companies.reduce((acc, c) => ({ ...acc, [c.slug]: c.id }), {}),
    ),
    skipDuplicates: true,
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
