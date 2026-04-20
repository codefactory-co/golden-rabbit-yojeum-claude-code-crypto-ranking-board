import NextAuth from "next-auth"
import { authConfig } from "@/auth.config"
import { NextResponse } from "next/server"

const { auth } = NextAuth(authConfig)

const publicRoutes = ["/", "/login", "/register"]
const adminRoutes = ["/admin"]

export default auth((req) => {
  const { nextUrl, auth: session } = req
  const isLoggedIn = !!session?.user
  const userRole = (session?.user as typeof session.user & { role?: string })?.role

  const isPublicRoute = publicRoutes.includes(nextUrl.pathname)
  const isAdminRoute = adminRoutes.some((route) =>
    nextUrl.pathname.startsWith(route)
  )

  if (isAdminRoute && userRole !== "ADMIN") {
    return NextResponse.rewrite(new URL("/403", req.url))
  }

  if (!isLoggedIn && !isPublicRoute) {
    return NextResponse.redirect(new URL("/login", req.url))
  }

  if (
    isLoggedIn &&
    (nextUrl.pathname === "/" ||
      nextUrl.pathname === "/login" ||
      nextUrl.pathname === "/register")
  ) {
    return NextResponse.redirect(new URL("/dashboard", req.url))
  }

  return NextResponse.next()
})

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\.png$).*)"],
}
