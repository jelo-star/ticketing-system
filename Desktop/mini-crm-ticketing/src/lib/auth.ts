import crypto from "crypto";
import { type NextRequest, NextResponse } from "next/server";

const SECRET = process.env.SESSION_SECRET || "super-secret-crm-key-12345678901234567890123456789012"; // Must be at least 32 chars
const COOKIE_NAME = "crm_session";

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: "admin" | "agent" | "client";
}

export function generateSalt(): string {
  return crypto.randomBytes(16).toString("hex");
}

export function hashPassword(password: string, salt: string): string {
  return crypto.pbkdf2Sync(password, salt, 1000, 64, "sha512").toString("hex");
}

export function encryptSession(user: SessionUser): string {
  const data = JSON.stringify(user);
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv("aes-256-cbc", Buffer.from(SECRET.slice(0, 32)), iv);
  let encrypted = cipher.update(data, "utf8", "hex");
  encrypted += cipher.final("hex");
  return iv.toString("hex") + ":" + encrypted;
}

export function decryptSession(token: string): SessionUser | null {
  try {
    const [ivHex, encryptedText] = token.split(":");
    if (!ivHex || !encryptedText) return null;
    
    const iv = Buffer.from(ivHex, "hex");
    const decipher = crypto.createDecipheriv("aes-256-cbc", Buffer.from(SECRET.slice(0, 32)), iv);
    let decrypted = decipher.update(encryptedText, "hex", "utf8");
    decrypted += decipher.final("utf8");
    return JSON.parse(decrypted);
  } catch (err) {
    return null;
  }
}

export function getSessionUser(request: NextRequest): SessionUser | null {
  const cookie = request.cookies.get(COOKIE_NAME);
  if (!cookie?.value) return null;
  return decryptSession(cookie.value);
}

export function setSessionCookie(response: NextResponse, user: SessionUser) {
  const encrypted = encryptSession(user);
  response.cookies.set(COOKIE_NAME, encrypted, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 1 week
  });
}

export function clearSessionCookie(response: NextResponse) {
  response.cookies.set(COOKIE_NAME, "", {
    path: "/",
    maxAge: 0,
  });
}
