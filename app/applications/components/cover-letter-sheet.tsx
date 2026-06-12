"use client"

import { useRef, useState } from "react"

import { useActionStream } from "@/lib/actions/streams"
import { ActionSheet } from "@/components/action-sheet"
import { Button, Textarea } from "@/components/ui"

type CoverLetterSheetProps = {
  jobTitle?: string
  companyName?: string
  companyCategory?: string
  companyDescription?: string
  companyValues?: string
  listingUrl?: string
  seniority?: string
  techStack?: string[]
  remotePolicy?: string
  contract?: string
  salary?: string
  techFit?: string
  valuesFit?: string
  onAccept: (text: string) => void
}

export default function CoverLetterSheet({
  jobTitle,
  companyName,
  companyCategory,
  companyDescription,
  companyValues,
  listingUrl,
  seniority,
  techStack,
  remotePolicy,
  contract,
  salary,
  techFit,
  valuesFit,
  onAccept,
}: CoverLetterSheetProps) {
  const [open, setOpen] = useState(false)
  const [feedback, setFeedback] = useState("")
  const prevLetterRef = useRef<string | undefined>(undefined)

  const { run, abort, latestResult, ...state } = useActionStream("coverLetter")

  const baseParams = {
    JOB_TITLE: jobTitle,
    COMPANY_NAME: companyName,
    COMPANY_CATEGORY: companyCategory,
    COMPANY_DESCRIPTION: companyDescription,
    COMPANY_VALUES: companyValues,
    LISTING_URL: listingUrl,
    SENIORITY: seniority,
    TECH_STACK: techStack?.join(", "),
    REMOTE_POLICY: remotePolicy,
    CONTRACT: contract,
    SALARY: salary,
    TECH_FIT: techFit,
    VALUES_FIT: valuesFit,
  }

  function handleGenerate() {
    prevLetterRef.current = undefined
    run(baseParams)
  }

  function handleRerun() {
    const currentLetter = latestResult?.text ?? prevLetterRef.current
    prevLetterRef.current = currentLetter
    run({ ...baseParams, CURRENT_LETTER: currentLetter, FEEDBACK: feedback })
    setFeedback("")
  }

  function handleAccept() {
    if (latestResult) {
      onAccept(latestResult.text)
      setOpen(false)
    }
  }

  const isRunning = state.status === "running"
  const hasStarted = state.status !== "idle"
  const hasResult = !!latestResult

  return (
    <ActionSheet
      title="Generate Cover Letter"
      open={open}
      onOpenChange={setOpen}
      trigger={
        <Button type="button" variant="outline" size="sm">
          {hasResult ? "View" : "Generate"}
        </Button>
      }
      state={state}
      abort={abort}
      result={latestResult?.text}
      footer={
        !hasStarted ? (
          <Button size="lg" className="w-full" onClick={handleGenerate}>
            Generate
          </Button>
        ) : (
          <div className="flex gap-2 w-full">
            <Button
              size="lg"
              variant="outline"
              className="flex-1"
              onClick={handleRerun}
            >
              Re-run
            </Button>
            {hasResult && (
              <Button size="lg" className="flex-1" onClick={handleAccept}>
                Accept
              </Button>
            )}
          </div>
        )
      }
    >
      {hasStarted && !isRunning && (
        <Textarea
          value={feedback}
          onChange={(e) => setFeedback(e.target.value)}
          placeholder="Enter feedback for the next iteration…"
          rows={3}
        />
      )}
    </ActionSheet>
  )
}
