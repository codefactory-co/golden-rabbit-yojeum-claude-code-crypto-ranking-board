import type { Metadata } from "next"
import { SessionProvider } from "next-auth/react"
import { auth } from "@/auth"
import { UserMenu } from "@/components/auth/UserMenu"
import "./globals.css"

export const metadata: Metadata = {
  title: "Crypto Ranking Board",
  description: "Real-time top 20 cryptocurrency rankings",
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth()

  return (
    <html lang="ko">
      <body>
        <SessionProvider session={session}>
          <header className="border-b border-border px-6 py-3 flex items-center justify-between">
            <span className="font-mono text-primary font-bold text-sm">
              CRYPTO RANKING
            </span>
            <UserMenu />
          </header>
          <main>{children}</main>
        </SessionProvider>
      </body>
    </html>
  )
}
