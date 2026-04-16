"use client"

import Link from "next/link"
import { useSession, signOut } from "next-auth/react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

export function UserMenu() {
  const { data: sessionData, status } = useSession()

  if (status === "loading") {
    return <div className="h-8 w-8 rounded-full bg-gray-800 animate-pulse" />
  }

  if (!sessionData?.user) {
    return (
      <Link href="/login">
        <Button
          variant="outline"
          size="sm"
          className="border-gray-700 text-gray-300 hover:bg-gray-800 hover:text-white"
        >
          로그인
        </Button>
      </Link>
    )
  }

  const userInitials = sessionData.user.name
    ? sessionData.user.name.slice(0, 2).toUpperCase()
    : "??"

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="flex items-center gap-2 rounded-md p-1 hover:bg-gray-800">
          <Avatar className="h-8 w-8">
            <AvatarImage src={sessionData.user.image ?? undefined} />
            <AvatarFallback className="bg-green-400 text-black text-xs">
              {userInitials}
            </AvatarFallback>
          </Avatar>
          <span className="text-sm font-medium">{sessionData.user.name}</span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="bg-gray-900 border-gray-700">
        <DropdownMenuItem asChild className="text-gray-300 hover:bg-gray-800 focus:bg-gray-800 cursor-pointer">
          <Link href="/settings">설정</Link>
        </DropdownMenuItem>
        <DropdownMenuItem
          className="text-red-400 hover:bg-gray-800 focus:bg-gray-800 cursor-pointer"
          onClick={() => signOut({ callbackUrl: "/" })}
        >
          로그아웃
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
