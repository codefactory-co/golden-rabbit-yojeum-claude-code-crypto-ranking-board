/**
 * @jest-environment node
 *
 * Tests for the /api/auth/register POST route.
 *
 * We mock prismaClient and hashPassword so no real DB or bcrypt calls occur.
 * Uses node environment so the Web Request/Response APIs are available.
 */

// Must mock before importing the route module
jest.mock("@/lib/prisma", () => ({
  prismaClient: {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
  },
}))

jest.mock("@/lib/auth-utils", () => ({
  hashPassword: jest.fn().mockResolvedValue("hashed-password-value"),
}))

import { POST } from "@/app/api/auth/register/route"
import { prismaClient } from "@/lib/prisma"

const mockFindUnique = prismaClient.user.findUnique as jest.MockedFunction<
  typeof prismaClient.user.findUnique
>
const mockCreate = prismaClient.user.create as jest.MockedFunction<
  typeof prismaClient.user.create
>

function buildJsonRequest(body: Record<string, unknown>): Request {
  return new Request("http://localhost/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })
}

describe("POST /api/auth/register", () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it("returns 201 and success:true when registration is valid", async () => {
    mockFindUnique.mockResolvedValue(null)
    mockCreate.mockResolvedValue({} as never)

    const validRegistrationBody = {
      name: "홍길동",
      email: "hong@example.com",
      password: "Password1",
      confirmPassword: "Password1",
    }

    const response = await POST(buildJsonRequest(validRegistrationBody))
    const responseBody = await response.json()

    expect(response.status).toBe(201)
    expect(responseBody).toEqual({ success: true })
  })

  it("returns 400 when name is too short", async () => {
    const invalidRegistrationBody = {
      name: "홍",
      email: "hong@example.com",
      password: "Password1",
      confirmPassword: "Password1",
    }

    const response = await POST(buildJsonRequest(invalidRegistrationBody))
    const responseBody = await response.json()

    expect(response.status).toBe(400)
    expect(responseBody).toHaveProperty("error")
  })

  it("returns 400 when email is invalid", async () => {
    const invalidRegistrationBody = {
      name: "홍길동",
      email: "not-an-email",
      password: "Password1",
      confirmPassword: "Password1",
    }

    const response = await POST(buildJsonRequest(invalidRegistrationBody))
    const responseBody = await response.json()

    expect(response.status).toBe(400)
    expect(responseBody).toHaveProperty("error")
  })

  it("returns 400 when password is too short", async () => {
    const invalidRegistrationBody = {
      name: "홍길동",
      email: "hong@example.com",
      password: "Pass1",
      confirmPassword: "Pass1",
    }

    const response = await POST(buildJsonRequest(invalidRegistrationBody))
    const responseBody = await response.json()

    expect(response.status).toBe(400)
    expect(responseBody).toHaveProperty("error")
  })

  it("returns 400 when password has no uppercase letter", async () => {
    const invalidRegistrationBody = {
      name: "홍길동",
      email: "hong@example.com",
      password: "password1",
      confirmPassword: "password1",
    }

    const response = await POST(buildJsonRequest(invalidRegistrationBody))
    const responseBody = await response.json()

    expect(response.status).toBe(400)
    expect(responseBody).toHaveProperty("error")
  })

  it("returns 400 when password has no digit", async () => {
    const invalidRegistrationBody = {
      name: "홍길동",
      email: "hong@example.com",
      password: "PasswordOnly",
      confirmPassword: "PasswordOnly",
    }

    const response = await POST(buildJsonRequest(invalidRegistrationBody))
    const responseBody = await response.json()

    expect(response.status).toBe(400)
    expect(responseBody).toHaveProperty("error")
  })

  it("returns 400 when passwords do not match", async () => {
    const invalidRegistrationBody = {
      name: "홍길동",
      email: "hong@example.com",
      password: "Password1",
      confirmPassword: "Password2",
    }

    const response = await POST(buildJsonRequest(invalidRegistrationBody))
    const responseBody = await response.json()

    expect(response.status).toBe(400)
    expect(responseBody).toHaveProperty("error")
  })

  it("returns 409 when email is already registered", async () => {
    mockFindUnique.mockResolvedValue({
      id: "existing-user-id",
      email: "hong@example.com",
    } as never)

    const validRegistrationBody = {
      name: "홍길동",
      email: "hong@example.com",
      password: "Password1",
      confirmPassword: "Password1",
    }

    const response = await POST(buildJsonRequest(validRegistrationBody))
    const responseBody = await response.json()

    expect(response.status).toBe(409)
    expect(responseBody).toEqual({ error: "이미 사용 중인 이메일입니다" })
  })

  it("calls prismaClient.user.create with hashed password on success", async () => {
    mockFindUnique.mockResolvedValue(null)
    mockCreate.mockResolvedValue({} as never)

    const validRegistrationBody = {
      name: "홍길동",
      email: "hong@example.com",
      password: "Password1",
      confirmPassword: "Password1",
    }

    await POST(buildJsonRequest(validRegistrationBody))

    expect(mockCreate).toHaveBeenCalledWith({
      data: {
        name: "홍길동",
        email: "hong@example.com",
        password: "hashed-password-value",
      },
    })
  })
})
