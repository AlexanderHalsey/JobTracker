import { config } from "dotenv"
import path from "node:path"
import { defineConfig } from "prisma/config"

config({ path: ".env.example" })

export default defineConfig({
  schema: path.join("prisma", "models"),
  migrations: {
    path: path.join("prisma", "migrations"),
    seed: "ts-node --transpile-only prisma/seed.ts",
  },
  datasource: {
    url: process.env["DATABASE_URL"],
  },
})
