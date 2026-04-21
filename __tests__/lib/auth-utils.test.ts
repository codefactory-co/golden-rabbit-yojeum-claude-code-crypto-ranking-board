import { hashPassword, verifyPassword } from "@/lib/auth-utils"

describe("hashPassword", () => {
  it("returns a bcrypt hash string", async () => {
    const hashedPassword = await hashPassword("secret123")
    expect(hashedPassword).toMatch(/^\$2[aby]\$/)
  })

  it("returns a different hash for the same input (salt randomness)", async () => {
    const firstHash = await hashPassword("secret123")
    const secondHash = await hashPassword("secret123")
    expect(firstHash).not.toBe(secondHash)
  })
})

describe("verifyPassword", () => {
  it("returns true when password matches the hash", async () => {
    const hashedPassword = await hashPassword("secret123")
    const isMatch = await verifyPassword("secret123", hashedPassword)
    expect(isMatch).toBe(true)
  })

  it("returns false when password does not match the hash", async () => {
    const hashedPassword = await hashPassword("secret123")
    const isMatch = await verifyPassword("wrong-password", hashedPassword)
    expect(isMatch).toBe(false)
  })
})
