import { inferAdditionalFields, jwtClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import type { auth } from "./auth";

export const authClient = createAuthClient({
  // Only NEXT_PUBLIC_* vars reach the browser; BETTER_AUTH_URL is server-side
  // only. Unset here means "same origin" (correct for the deployed client).
  baseURL: process.env.NEXT_PUBLIC_BETTER_AUTH_URL,
  plugins: [jwtClient(), inferAdditionalFields<typeof auth>()],
});
