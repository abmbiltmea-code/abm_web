import { NextRequest } from "next/server";
import * as jose from "jose";
import { getJwtSecret } from "@/lib/jwtSecret";

export async function verifyAdmin(request: NextRequest) {
  const token = request.cookies.get("adminToken")?.value;
  const secret = getJwtSecret();
  if (!token || !secret) return false;

  try {
    await jose.jwtVerify(token, secret);
    return true;
  } catch {
    // expired or tampered token
    return false;
  }
}
