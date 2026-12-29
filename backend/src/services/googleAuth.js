import { OAuth2Client } from "google-auth-library";

const client = new OAuth2Client();

/**
 * Checks the signed token that Google gives the browser, and returns the email
 * address inside it. The token must be signed by Google, issued for this
 * website and not expired. Never trust an email address sent by the browser.
 */
export const emailFromGoogle = async (credential) => {
  const audience = process.env.GOOGLE_CLIENT_ID;
  if (!audience) {
    // Without this setting, tokens issued for other websites would be accepted.
    console.error("GOOGLE_CLIENT_ID is not set, so Google sign-in is off");
    throw new Error("Google sign-in is not available at the moment");
  }
  if (typeof credential !== "string" || !credential)
    throw new Error("Google sign-in failed, please try again");

  let payload;
  try {
    const ticket = await client.verifyIdToken({ idToken: credential, audience });
    payload = ticket.getPayload();
  } catch (error) {
    // Log the reason only: the full message can contain the token.
    console.error("Google token refused:", String(error.message).split(":")[0]);
    throw new Error("Google sign-in failed, please try again");
  }
  if (!payload?.email || !payload.email_verified)
    throw new Error("Google email not verified");
  return payload.email;
};
