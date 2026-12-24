import { getTokenFromServer } from "./getTokenServer";
import { ensureMongoConnected } from "./mongo";

// Server Components only: fetch Express APIs using the session JWT (Bearer)
// rather than forwarding cookies. Returns null token when there is no
// session, so callers can redirect to login before rendering.
export async function getServerHeaders(
  init: RequestInit = {},
): Promise<{ headers: Headers; token: string | null }> {
  const headersObj = new Headers(init.headers);
  await ensureMongoConnected().catch(() => undefined);
  let token: string | null = null;
  try {
    token = (await getTokenFromServer()) ?? null;
  } catch {
    token = null;
  }
  if (token) headersObj.set("Authorization", `Bearer ${token}`);
  if (
    init.body &&
    typeof init.body === "string" &&
    !headersObj.has("Content-Type")
  ) {
    headersObj.set("Content-Type", "application/json");
  }
  return { headers: headersObj, token };
}
