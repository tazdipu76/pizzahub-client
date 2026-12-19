import { headers } from "next/headers";
import { auth } from "./auth";
import { ensureMongoConnected } from "./mongo";

export const getTokenFromServer = async () => {
  await ensureMongoConnected().catch(() => undefined);
  const jwtToken = await auth.api.getToken({
    headers: await headers(),
  });

  const token = jwtToken?.token;

  return token;
};
