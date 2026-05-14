"use server"

import { updateTag } from "next/cache"
import prisma from "./prisma"

import type { ApplicationStatus } from "@/models"

export async function updateApplicationStatus(
  id: string,
  status: ApplicationStatus,
) {
  await prisma.application.update({
    where: { id },
    data: { status },
  })
  updateTag(`application:${id}`)
  updateTag("applications")
}
