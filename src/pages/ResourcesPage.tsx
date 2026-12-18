import { listResources } from "../api/users";
import { ErrorBanner } from "../components/ErrorBanner";
import { useAsync } from "../useAsync";

export function ResourcesPage() {
  const { data, error, loading } = useAsync(listResources, []);
  return (
    <>
      <h1>Resources</h1>
      <ErrorBanner message={error} />
      {loading && !data && <p>Loading…</p>}
      {data?.map((r) => (
        <section key={r.id} className="card">
          <h2>{r.name} {r.builtin && <small>(built-in)</small>}</h2>
          <p className="muted">{r.audience}</p>
          <p>Scopes: {r.scopes.join(", ") || "—"}</p>
          <p>Groups: {(r.groups ?? []).join(", ") || "—"}</p>
          <ul>
            {r.roles.map((role) => (
              <li key={role.name}>
                <strong>{role.name}</strong>: {role.scopes.join(", ")}
                {(role.groups ?? []).length > 0 && <span className="muted"> · groups: {role.groups!.join(", ")}</span>}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
