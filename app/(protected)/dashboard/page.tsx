import { auth } from "@/auth"
import { redirect } from "next/navigation"
import CryptoRankingBoard from "@/crypto-ranking-board"

export default async function DashboardPage() {
  const session = await auth()
  if (!session) redirect("/login")

  return <CryptoRankingBoard />
}
