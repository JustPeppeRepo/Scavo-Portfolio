import { headers } from "next/headers";
import { getAuth } from "@/lib/auth/auth";

export type AdminSession = {
  user: {
    id: string;
    email: string;
    name: string;
  };
};

/** Sessione valida lato server; null se non autenticato. */
export async function getAdminSession(): Promise<AdminSession | null> {
  const session = await getAuth().api.getSession({
    headers: await headers(),
  });
  if (!session?.user?.id || !session.user.email) return null;
  return {
    user: {
      id: session.user.id,
      email: session.user.email,
      name: session.user.name ?? session.user.email,
    },
  };
}

/** Blocca accesso admin se la sessione non è valida. */
export async function requireAdminSession(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) {
    throw new Error("UNAUTHORIZED");
  }
  return session;
}
