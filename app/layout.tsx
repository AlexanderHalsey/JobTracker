import type { Metadata } from "next"
import { Suspense } from "react"
import { Geist, Geist_Mono, Inter } from "next/font/google"

import Providers from "./providers"
import { MainNav } from "@/components/main-nav"
import { getAction } from "@/lib/server"

import "@/lib/forms/zod-config"
import { cn } from "@/lib/utils"
import "./globals.css"

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" })

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  title: "Job Tracker",
  description:
    "A simple job application tracker built with Next.js 13 and React Hook Form.",
  icons: {
    icon: "/favicon.svg",
  },
}

async function Nav() {
  const searchAction = await getAction("search")
  return <MainNav showSearch={!!searchAction} />
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      className={cn(
        "h-full",
        "antialiased",
        geistSans.variable,
        geistMono.variable,
        "font-sans",
        inter.variable,
      )}
    >
      <body className="min-h-full flex flex-col">
        <Providers>
          <Suspense fallback={<MainNav showSearch={false} />}>
            <Nav />
          </Suspense>
          {children}
        </Providers>
      </body>
    </html>
  )
}
