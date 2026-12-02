// Server-side reCAPTCHA (v2 checkbox) verification.
// Only import from server code (server actions / route handlers): it reads the secret key.

const VERIFY_URL = "https://www.google.com/recaptcha/api/siteverify";

export const RECAPTCHA_FAILED_MESSAGE =
  "Captcha verification failed. Please complete the captcha and try again.";

/**
 * Verifies a reCAPTCHA token with Google.
 * Fails closed: returns false if the token is missing/invalid/expired,
 * if Google can't be reached, or if RECAPTCHA_SECRET_KEY is not configured.
 */
export async function verifyRecaptcha(
  token: string | null | undefined,
): Promise<boolean> {
  const secret = process.env.RECAPTCHA_SECRET_KEY;
  if (!secret) {
    console.error(
      "[recaptcha] RECAPTCHA_SECRET_KEY is not set. Form submissions are being rejected.",
    );
    return false;
  }
  if (!token) return false;

  try {
    const res = await fetch(VERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret, response: token }),
      cache: "no-store",
    });
    const data = (await res.json()) as {
      success?: boolean;
      "error-codes"?: string[];
    };

    if (!data.success) {
      console.warn("[recaptcha] Verification failed:", data["error-codes"]);
    }
    return data.success === true;
  } catch (error) {
    console.error("[recaptcha] Could not reach Google to verify token:", error);
    return false;
  }
}
