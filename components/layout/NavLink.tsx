"use client"

import type { ReactNode } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"

interface NavLinkProps {
  href: string
  children: ReactNode
}

export function NavLink({ href, children }: NavLinkProps) {
  const pathname = usePathname()
  const isActive = pathname === href || pathname.startsWith(href + "/")

  return (
    <Link
      href={href}
      className={`font-mono text-sm font-bold transition-colors ${
        isActive
          ? "text-primary"
          : "text-muted-foreground hover:text-primary"
      }`}
    >
      {children}
    </Link>
  )
}
