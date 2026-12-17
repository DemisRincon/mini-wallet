/** @jest-environment node */
import { describe, expect, it } from "@jest/globals";
import { DECOY_PASSWORD_HASH, hashPassword, verifyPassword } from "./password";

describe("password hashing", () => {
  it("verifies the password it hashed and rejects any other", async () => {
    const stored = await hashPassword("Demo1234!");
    await expect(verifyPassword("Demo1234!", stored)).resolves.toBe(true);
    await expect(verifyPassword("demo1234!", stored)).resolves.toBe(false);
    await expect(verifyPassword("", stored)).resolves.toBe(false);
  });

  it("uses a random salt: the same password never hashes the same", async () => {
    const [a, b] = await Promise.all([hashPassword("Demo1234!"), hashPassword("Demo1234!")]);
    expect(a).not.toBe(b);
    expect(a).toMatch(/^scrypt\$16384\$8\$1\$[\w-]+\$[\w-]{43}$/);
  });

  it("never stores the password itself", async () => {
    expect(await hashPassword("Demo1234!")).not.toContain("Demo1234!");
  });

  it("treats the same text in another Unicode form as the same password", async () => {
    const stored = await hashPassword("Contraseña");
    await expect(verifyPassword("Contraseña", stored)).resolves.toBe(true);
  });

  it.each([
    ["empty", ""],
    ["another algorithm", "bcrypt$10$abc$def"],
    ["missing fields", "scrypt$16384$8$1$salt"],
    ["extra fields", `${DECOY_PASSWORD_HASH}$extra`],
    ["non-numeric parameters", "scrypt$x$8$1$c2FsdA$aGFzaA"],
    ["a hash of the wrong length", "scrypt$16384$8$1$c2FsdA$aGFzaA"],
  ])("rejects a malformed stored value (%s)", async (_, stored) => {
    await expect(verifyPassword("Demo1234!", stored)).resolves.toBe(false);
  });

  it("the decoy hash is well formed and matches no password", async () => {
    await expect(verifyPassword("Demo1234!", DECOY_PASSWORD_HASH)).resolves.toBe(false);
    await expect(verifyPassword("", DECOY_PASSWORD_HASH)).resolves.toBe(false);
  });
});
