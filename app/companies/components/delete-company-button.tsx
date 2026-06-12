"use client"

import { useCallback } from "react"

import Link from "next/link"
import { useRouter } from "next/navigation"

import { deleteCompany } from "@/lib/server/actions"
import { unwrap } from "@/lib/server/unwrap"

import { usePendingActions } from "@/app/providers"
import { useConfirmDialog } from "@/components/confirm-dialog"
import { Button } from "@/components/ui"

import type { Company } from "@/models"

export default function DeleteCompanyButton({ company }: { company: Company }) {
  const { schedule } = usePendingActions()
  const { confirm } = useConfirmDialog()
  const router = useRouter()

  const applicationCount = company.applications.length

  const onDelete = useCallback(() => {
    schedule("deleteCompany", company.slug, {
      message: "Company deleted",
      commit: () => deleteCompany(company.slug).then(unwrap),
    })
    router.push("/applications")
  }, [company.slug, schedule, router])

  return (
    <Button
      variant="destructive"
      icon="delete02"
      onClick={() =>
        confirm({
          title: "Delete company?",
          description:
            applicationCount > 0 ? (
              <>
                {company.name} still has {applicationCount} application
                {applicationCount === 1 ? "" : "s"}. Delete them first.{" "}
                <Link
                  href={`/applications?company=${company.slug}`}
                  className="text-primary underline-offset-4 hover:underline"
                >
                  Manage applications
                </Link>
              </>
            ) : (
              `This permanently deletes ${company.name}. This action cannot be undone.`
            ),
          confirmDisabled: applicationCount > 0,
          confirmLabel: "Delete",
          confirmVariant: "destructive",
          action: onDelete,
        })
      }
    >
      Delete
    </Button>
  )
}
