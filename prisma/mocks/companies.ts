import { Prisma } from "@generated/prisma/client"

export function createManyCompanies(): Prisma.CompanyCreateManyInput[] {
  return [
    {
      slug: "stripe",
      name: "Stripe",
      website: "https://stripe.com",
      location: "San Francisco, CA",
      size: "1000–5000",
      category: "Private",
      stack: ["Ruby", "JavaScript", "Go", "React"],
      valuesNotes: "High engineering bar, strong payments infrastructure focus",
    },
    {
      slug: "linear",
      name: "Linear",
      website: "https://linear.app",
      location: "Remote",
      size: "50–200",
      category: "Private",
      stack: ["TypeScript", "React", "GraphQL", "PostgreSQL"],
      valuesNotes: "Strong opinions on craft and speed; great design culture",
    },
    {
      slug: "vercel",
      name: "Vercel",
      website: "https://vercel.com",
      location: "Remote",
      size: "200–500",
      category: "Private",
      stack: ["Next.js", "TypeScript", "Go", "Rust"],
      valuesNotes: "Open-source heavy, frontend-focused, fast-moving",
    },
    {
      slug: "monzo",
      name: "Monzo",
      website: "https://monzo.com",
      location: "London, UK",
      size: "1000–5000",
      category: "Private",
      stack: ["Go", "Kubernetes", "React", "PostgreSQL"],
      valuesNotes: "Mission-driven fintech; engineering-led culture",
    },
    {
      slug: "figma",
      name: "Figma",
      website: "https://figma.com",
      location: "San Francisco, CA",
      size: "500–1000",
      category: "Public",
      stack: ["C++", "TypeScript", "React", "WebAssembly"],
      valuesNotes:
        "Collaborative design tooling; strong frontend and systems engineering",
    },
  ]
}
