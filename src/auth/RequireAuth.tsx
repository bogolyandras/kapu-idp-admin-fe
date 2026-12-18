import { useEffect, type ReactNode } from "react";
import { useAuth } from "./AuthProvider";

export function RequireAuth({ children }: { children: ReactNode }) {
  const { status, error, login, logout } = useAuth();

  useEffect(() => {
    if (status === "unauthenticated") void login();
  }, [status, login]);

  if (status === "authenticated") return <>{children}</>;
  if (status === "not-admin")
    return (
      <main className="center">
        <h1>Not an administrator</h1>
        <p>This account is not an administrator and cannot use this app.</p>
        <button onClick={() => void logout()}>Sign out</button>
      </main>
    );
  if (status === "error")
    return (
      <main className="center">
        <h1>Sign-in failed</h1>
        <p className="error">{error}</p>
        <button onClick={() => void login("/")}>Try again</button>
      </main>
    );
  return <main className="center">Signing in…</main>;
}
