import { useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { assignRole, deleteUser, getUser, listResources, listUserGroups, listUserRoles, removeRole, resetPassword } from "../api/users";
import { ErrorBanner } from "../components/ErrorBanner";
import { groupsLostOnRemove } from "../groups";
import { errorText, useAsync } from "../useAsync";

export function UserDetailPage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const user = useAsync(() => getUser(id), [id]);
  const roles = useAsync(() => listUserRoles(id), [id]);
  const groups = useAsync(() => listUserGroups(id), [id]);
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

  const roleDef = (res: string, role: string) =>
    resources.data?.find((r) => r.id === res)?.roles.find((r) => r.name === role);
  const describe = (d?: { scopes: string[]; groups?: string[] }) =>
    d ? `scopes: ${d.scopes.join(", ") || "—"}; groups: ${(d.groups ?? []).join(", ") || "—"}` : "";
  const reloadAll = () => { roles.reload(); groups.reload(); };

  function confirmRemove(res: string, role: string) {
    const lost = groupsLostOnRemove(resources.data ?? [], roles.data ?? [], res, role);
    const extra = lost.length ? `\n\nThis also removes ${lost.map((g) => `group "${g}" on ${res}`).join(", ")}.` : "";
    if (confirm(`Remove role ${res} / ${role}?${extra}`)) {
      void run(async () => { await removeRole(id, res, role); reloadAll(); });
    }
  }

  return (
    <>
      <p><Link to="/">← Users</Link></p>
      <ErrorBanner message={user.error ?? roles.error ?? groups.error ?? resources.error ?? actionError} />
      {notice && <p className="ok">{notice}</p>}
      {u && (
        <>
          <h1>{u.username} {u.is_admin && <small>(admin)</small>}</h1>
          <p className="muted">{u.email} · created {new Date(u.created_at).toLocaleString()}</p>

          <h2>Roles</h2>
          <p className="muted">Role and group changes reach an app on its next sign-in or token refresh (up to 10 minutes).</p>
          <ul>
            {(roles.data ?? []).map((r) => (
              <li key={`${r.resource}/${r.role}`}>
                <strong>{r.resource}</strong> / {r.role}{" "}
                <span className="muted">{describe(roleDef(r.resource, r.role))}</span>{" "}
                <button onClick={() => confirmRemove(r.resource, r.role)}>Remove</button>
              </li>
            ))}
            {roles.data?.length === 0 && <li className="muted">No roles assigned.</li>}
          </ul>
          <form
            className="row"
            onSubmit={(e: FormEvent) => {
              e.preventDefault();
              void run(async () => { await assignRole(id, pickRes, pickRole); reloadAll(); });
            }}
          >
            <select required value={pickRes} onChange={(e) => { setPickRes(e.target.value); setPickRole(""); }}>
              <option value="">Resource…</option>
              {assignable.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
            <select required value={pickRole} onChange={(e) => setPickRole(e.target.value)} disabled={!chosen}>
              <option value="">Role…</option>
              {chosen?.roles.map((r) => <option key={r.name} value={r.name}>{r.name} ({describe(r)})</option>)}
            </select>
            <button>Assign</button>
          </form>

          <h2>Effective groups</h2>
          <p className="muted">Derived from the roles above; read-only.</p>
          <ul>
            {(groups.data ?? []).map((g) => (
              <li key={`${g.resource}/${g.group}`}><strong>{g.resource}</strong> / {g.group}</li>
            ))}
            {groups.data?.length === 0 && <li className="muted">No groups.</li>}
          </ul>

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
