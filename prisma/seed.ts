import { config } from "dotenv"
import { PrismaClient } from "@generated/prisma/client"
import { PrismaPg } from "@prisma/adapter-pg"
import { createManyApplications, createManyCompanies } from "./mocks"

config({ path: ".env.example" })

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
