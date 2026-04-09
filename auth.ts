import NextAuth from "next-auth"
import { PrismaAdapter } from "@auth/prisma-adapter"
import Google from "next-auth/providers/google"
import GitHub from "next-auth/providers/github"
import Credentials from "next-auth/providers/credentials"
import type { Provider } from "next-auth/providers"
import { prismaClient } from "@/lib/prisma"
import { verifyPassword } from "@/lib/auth-utils"
import { loginSchema } from "@/lib/validations/auth"

const kakaoProvider: Provider = {
  id: "kakao",
  name: "Kakao",
  type: "oauth",
  authorization: "https://kauth.kakao.com/oauth/authorize?scope=profile_nickname,profile_image,account_email",
  token: "https://kauth.kakao.com/oauth/token",
  userinfo: "https://kapi.kakao.com/v2/user/me",
  clientId: process.env.AUTH_KAKAO_ID,
  clientSecret: process.env.AUTH_KAKAO_SECRET,
  profile(kakaoProfile) {
    return {
      id: String(kakaoProfile.id),
      name: kakaoProfile.kakao_account?.profile?.nickname ?? null,
      email: kakaoProfile.kakao_account?.email ?? null,
      image: kakaoProfile.kakao_account?.profile?.profile_image_url ?? null,
    }
  },
}

const naverProvider: Provider = {
  id: "naver",
  name: "Naver",
  type: "oauth",
  authorization: "https://nid.naver.com/oauth2.0/authorize",
  token: "https://nid.naver.com/oauth2.0/token",
  userinfo: "https://openapi.naver.com/v1/nid/me",
  clientId: process.env.AUTH_NAVER_ID,
  clientSecret: process.env.AUTH_NAVER_SECRET,
  profile(naverProfile) {
    return {
      id: naverProfile.response.id,
      name: naverProfile.response.name ?? null,
      email: naverProfile.response.email ?? null,
      image: naverProfile.response.profile_image ?? null,
    }
  },
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  adapter: PrismaAdapter(prismaClient),
  session: { strategy: "jwt" },
  providers: [
    Google,
    GitHub,
    kakaoProvider,
    naverProvider,
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials)
        if (!parsed.success) return null

        const existingUser = await prismaClient.user.findUnique({
          where: { email: parsed.data.email },
        })
        if (!existingUser?.password) return null

        const passwordMatches = await verifyPassword(
          parsed.data.password,
          existingUser.password
        )
        if (!passwordMatches) return null

        return {
          id: existingUser.id,
          email: existingUser.email,
          name: existingUser.name,
          image: existingUser.image,
          role: existingUser.role,
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as typeof user & { role: string }).role
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub!
        ;(session.user as typeof session.user & { role: string }).role =
          token.role as string
      }
      return session
    },
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
})
