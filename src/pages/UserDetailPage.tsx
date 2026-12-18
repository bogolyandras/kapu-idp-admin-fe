import { useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { assignRole, deleteUser, getUser, listResources, listUserRoles, removeRole, resetPassword } from "../api/users";
import { ErrorBanner } from "../components/ErrorBanner";
import { errorText, useAsync } from "../useAsync";

export function UserDetailPage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const user = useAsync(() => getUser(id), [id]);
  const roles = useAsync(() => listUserRoles(id), [id]);
  const resources = useAsync(listResources, []);
  const [actionError, setActionError] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [pickRes, setPickRes] = useState("");
  const [pickRole, setPickRole] = useState("");

  async function run(fn: () => Promise<unknown>, ok?: string) {
    setActionError(null);
    setNotice(null);
    try {
      await fn();
      if (ok) setNotice(ok);
    } catch (e) {
      setActionError(errorText(e));
    }
  }

  const assignable = (resources.data ?? []).filter((r) => !r.builtin);
  const chosen = assignable.find((r) => r.id === pickRes);
  const u = user.data;

  const scopesFor = (res: string, role: string) =>
    resources.data?.find((r) => r.id === res)?.roles.find((r) => r.name === role)?.scopes ?? [];

  return (
    <>
      <p><Link to="/">← Users</Link></p>
      <ErrorBanner message={user.error ?? roles.error ?? resources.error ?? actionError} />
      {notice && <p className="ok">{notice}</p>}
      {u && (
        <>
          <h1>{u.username} {u.is_admin && <small>(admin)</small>}</h1>
          <p className="muted">{u.email} · created {new Date(u.created_at).toLocaleString()}</p>

          <h2>Roles</h2>
          <p className="muted">Role changes reach a user's token on its next refresh or login (up to 10 minutes).</p>
          <ul>
            {(roles.data ?? []).map((r) => (
              <li key={`${r.resource}/${r.role}`}>
                <strong>{r.resource}</strong> / {r.role}{" "}
                <span className="muted">{scopesFor(r.resource, r.role).join(", ")}</span>{" "}
                <button onClick={() => run(async () => { await removeRole(id, r.resource, r.role); roles.reload(); })}>Remove</button>
              </li>
            ))}
            {roles.data?.length === 0 && <li className="muted">No roles assigned.</li>}
          </ul>
          <form
            className="row"
            onSubmit={(e: FormEvent) => {
              e.preventDefault();
              void run(async () => { await assignRole(id, pickRes, pickRole); roles.reload(); });
            }}
          >
            <select required value={pickRes} onChange={(e) => { setPickRes(e.target.value); setPickRole(""); }}>
              <option value="">Resource…</option>
              {assignable.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
            <select required value={pickRole} onChange={(e) => setPickRole(e.target.value)} disabled={!chosen}>
              <option value="">Role…</option>
              {chosen?.roles.map((r) => <option key={r.name} value={r.name}>{r.name} ({r.scopes.join(", ")})</option>)}
            </select>
            <button>Assign</button>
          </form>

          <h2>Reset password</h2>
          <p className="muted">This also signs the user out everywhere.</p>
          <form
            className="row"
            onSubmit={(e: FormEvent) => {
              e.preventDefault();
              void run(async () => { await resetPassword(id, password); setPassword(""); }, "Password reset.");
            }}
          >
            <input required type="password" autoComplete="new-password" placeholder="New password" value={password} onChange={(e) => setPassword(e.target.value)} />
            <button>Reset</button>
          </form>

          <h2>Delete</h2>
          <button
            className="danger"
            disabled={u.is_admin}
            title={u.is_admin ? "Admins cannot be deleted" : undefined}
            onClick={() => {
              if (confirm(`Delete user ${u.username}?`)) void run(async () => { await deleteUser(id); navigate("/"); });
            }}
          >
            Delete user
          </button>
        </>
      )}
    </>
  );
}
