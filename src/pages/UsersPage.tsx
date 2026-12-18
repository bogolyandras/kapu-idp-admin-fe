import { useMemo, useState, type FormEvent } from "react";
import { Link } from "react-router";
import { createUser, listUsers } from "../api/users";
import { ErrorBanner } from "../components/ErrorBanner";
import { errorText, useAsync } from "../useAsync";

export function UsersPage() {
  const { data, error, loading, reload } = useAsync(listUsers, []);
  const [filter, setFilter] = useState("");
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const users = useMemo(() => {
    const f = filter.trim().toLowerCase();
    return (data ?? [])
      .filter((u) => !f || u.username.toLowerCase().includes(f) || u.email.toLowerCase().includes(f))
      .sort((a, b) => a.username.localeCompare(b.username));
  }, [data, filter]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setFormError(null);
    try {
      await createUser(form);
      setForm({ username: "", email: "", password: "" });
      reload();
    } catch (err) {
      setFormError(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <h1>Users</h1>
      <ErrorBanner message={error} />
      <input placeholder="Filter by username or email" value={filter} onChange={(e) => setFilter(e.target.value)} />
      {loading && !data ? <p>Loading…</p> : (
        <table>
          <thead><tr><th>Username</th><th>Email</th><th>Admin</th><th>Created</th></tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td><Link to={`/users/${u.id}`}>{u.username}</Link></td>
                <td>{u.email}</td>
                <td>{u.is_admin ? "yes" : ""}</td>
                <td>{new Date(u.created_at).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <h2>Create user</h2>
      <form onSubmit={submit} className="stack">
        <input required placeholder="Username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
        <input required type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <input required type="password" autoComplete="new-password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <ErrorBanner message={formError} />
        <button disabled={busy}>Create</button>
      </form>
    </>
  );
}
