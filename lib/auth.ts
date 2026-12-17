import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "cv_admin";
const ttlSeconds = 60 * 60 * 8;

const key = () => {
  const s = process.env.SESSION_SECRET || "";
  if (s.length < 32) return null;
  return new TextEncoder().encode(s);
};

export async function createSession() {
  const k = key();
  if (!k) throw new Error("SESSION_SECRET is missing or shorter than 32 characters");
  return new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${ttlSeconds}s`)
    .setAudience("cravattino-admin")
    .sign(k);
}

export async function verifySession(token: string | undefined) {
  const k = key();
  if (!token || !k) return false;
  try {
    const { payload } = await jwtVerify(token, k, { audience: "cravattino-admin", algorithms: ["HS256"] });
    return payload.role === "admin";
  } catch {
    return false;
  }
}

export const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict" as const,
  path: "/",
  maxAge: ttlSeconds
};
