import { NextResponse } from "next/server"

export const dynamic = "force-dynamic"
import { prismaClient } from "@/lib/prisma"
import { hashPassword } from "@/lib/auth-utils"
import { registerSchema } from "@/lib/validations/auth"

export async function POST(request: Request) {
  const body = await request.json()

  const parsed = registerSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.errors[0].message },
      { status: 400 }
    )
  }

  const { name, email, password } = parsed.data

  const existingUser = await prismaClient.user.findUnique({
    where: { email },
  })

  if (existingUser) {
    return NextResponse.json(
      { error: "이미 사용 중인 이메일입니다" },
      { status: 409 }
    )
  }

  const hashedPassword = await hashPassword(password)

  await prismaClient.user.create({
    data: { name, email, password: hashedPassword },
  })

  return NextResponse.json({ success: true }, { status: 201 })
}
