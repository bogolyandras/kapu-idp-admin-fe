import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { User } from "oidc-client-ts";
import { userManager } from "./userManager";
import { onNotAdmin } from "../api/client";

type Status = "loading" | "authenticated" | "unauthenticated" | "not-admin" | "error";

interface AuthState {
  status: Status;
  user: User | null;
  error: string | null;
  login: (returnTo?: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

// Guards against running the one-shot callback twice (e.g. StrictMode).
let callbackPromise: Promise<User | undefined> | null = null;

async function init(): Promise<{ user: User | null; returnTo: string | null }> {
  if (location.pathname === "/callback") {
    callbackPromise ??= userManager.signinCallback();
    const user = (await callbackPromise) ?? null;
    const state = user?.state as { returnTo?: string } | undefined;
    return { user, returnTo: state?.returnTo ?? "/" };
  }
  const user = await userManager.getUser();
  return { user: user && !user.expired ? user : null, returnTo: null };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>("loading");
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    init()
      .then(({ user, returnTo }) => {
        if (cancelled) return;
        setUser(user);
        setStatus(user ? "authenticated" : "unauthenticated");
        if (returnTo) history.replaceState(null, "", returnTo);
      })
      .catch((e: unknown) => {
        if (cancelled) return;
        setError(e instanceof Error ? e.message : "Sign-in failed");
        setStatus("error");
      });
    const offUser = userManager.events.addUserLoaded((u) => setUser(u));
    const offNotAdmin = onNotAdmin(() => setStatus("not-admin"));
    return () => {
      cancelled = true;
      offUser();
      offNotAdmin();
    };
  }, []);

  const value: AuthState = {
    status,
    user,
    error,
    login: (returnTo = location.pathname + location.search) =>
      userManager.signinRedirect({ state: { returnTo } }),
    logout: async () => {
      const idToken = user?.id_token;
      await userManager.removeUser();
      await userManager.signoutRedirect({ id_token_hint: idToken });
    },
  };
  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth outside AuthProvider");
  return ctx;
}
