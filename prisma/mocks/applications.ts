import { ApplicationStatus, Prisma } from "@generated/prisma/client"

export function createManyApplications(
  slugToId: Record<string, string>,
): Prisma.ApplicationCreateManyInput[] {
  return [
    {
      companyId: slugToId["stripe"],
      role: "Software Engineer",
      status: ApplicationStatus.pending,
      appliedAt: new Date("2026-03-01"),
      jobBoard: "LinkedIn",
      listingUrl: "https://stripe.com/jobs/software-engineer",
    },
    {
      companyId: slugToId["stripe"],
      role: "Frontend Engineer",
      status: ApplicationStatus.interviewing,
      appliedAt: new Date("2026-02-20"),
      jobBoard: "Stripe careers",
      notes: "Phone screen done. Waiting on take-home.",
    },
    {
      companyId: slugToId["linear"],
      role: "Full Stack Engineer",
      status: ApplicationStatus.offer,
      appliedAt: new Date("2026-01-15"),
      jobBoard: "Linear careers",
      notes: "Offer received 2026-02-10. Decision pending.",
    },
    {
      companyId: slugToId["vercel"],
      role: "Software Engineer II",
      status: ApplicationStatus.denied,
      appliedAt: new Date("2026-01-28"),
      jobBoard: "LinkedIn",
      notes:
        "Rejected after final round. Feedback: strong but overstaffed in this area.",
    },
    {
      companyId: slugToId["monzo"],
      role: "Backend Engineer",
      status: ApplicationStatus.pending,
      appliedAt: new Date("2026-03-10"),
      jobBoard: "Monzo careers",
    },
    {
      companyId: slugToId["monzo"],
      role: "Senior Software Engineer",
      status: ApplicationStatus.withdrawn,
      appliedAt: new Date("2026-02-05"),
      jobBoard: "LinkedIn",
      notes: "Withdrew — salary band too low.",
    },
    {
      companyId: slugToId["figma"],
      role: "Software Engineer",
      status: ApplicationStatus.interviewing,
      appliedAt: new Date("2026-02-28"),
      jobBoard: "Figma careers",
      notes: "Technical screen scheduled for next week.",
    },
  ]
}
