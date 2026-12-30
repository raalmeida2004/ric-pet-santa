import { useSyncExternalStore } from "react";
import { createAuthClient } from "better-auth/react";
import { usernameClient } from "better-auth/client/plugins";
import { nextCookies } from "better-auth/next-js";

const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_BASE_URL!,
  emailAndPassword: {
    enabled: true,
  },
  plugins: [usernameClient(), nextCookies()],
});

export const { signIn, signUp, signOut, getSession } = authClient;

const neverChanges = () => () => {};

/**
 * Who is signed in. The server can't know, so it draws the page as "still checking".
 * The browser sometimes has the answer before React takes over the page, and React
 * complains when the two don't match, so the first draw says "still checking" too.
 */
export function useSession(): ReturnType<typeof authClient.useSession> {
  const session = authClient.useSession();
  const isTakenOver = useSyncExternalStore(neverChanges, () => true, () => false);
  return isTakenOver ? session : { ...session, data: null, isPending: true };
}
