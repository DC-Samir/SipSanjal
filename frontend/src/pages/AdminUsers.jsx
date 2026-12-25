import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAdminUserById, getAdminUsers } from "../api/adminUsers";
import AdminPageLayout from "../components/layout/AdminPageLayout";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";

const PAGE_SIZE = 10;
const selectClassName =
  "min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-base text-slate-900 outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-100";

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Not available"
    : new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(date);
}

function UserDetailsDialog({ userId, onClose }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getAdminUserById(userId)
      .then((data) => {
        if (active) setUser(data.user);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || "Unable to load user details.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [userId]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="user-details-title"
        className="w-full max-w-lg rounded-xl bg-white p-5 shadow-xl sm:p-6"
      >
        <div className="flex items-start justify-between gap-4">
          <h2 id="user-details-title" className="text-lg font-semibold text-[#172744]">
            User details
          </h2>
          <Button type="button" variant="ghost" className="min-h-9 px-3 text-sm" onClick={onClose}>
            Close
          </Button>
        </div>
        {loading ? (
          <p className="mt-5 text-sm text-slate-600" role="status">Loading user details...</p>
        ) : error ? (
          <div className="mt-5"><Alert>{error}</Alert></div>
        ) : user ? (
          <dl className="mt-5 grid gap-4 sm:grid-cols-2">
            {[
              ["Name", user.name],
              ["Email", user.email],
              ["Role", user.role],
              ["Profile type", user.profile_type || "Not set"],
              ["Registered", formatDate(user.created_at)],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</dt>
                <dd className="mt-1 break-words text-sm text-[#172744]">{value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </section>
    </div>
  );
}

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: PAGE_SIZE, total: 0, totalPages: 0 });
  const [draft, setDraft] = useState({ search: "", role: "", profile_type: "" });
  const [filters, setFilters] = useState({ search: "", role: "", profile_type: "" });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedUserId, setSelectedUserId] = useState(null);

  useEffect(() => {
    let active = true;
    getAdminUsers({ ...filters, page, limit: PAGE_SIZE })
      .then((data) => {
        if (!Array.isArray(data.users) || !data.pagination) {
          throw new Error("The server returned an invalid users response.");
        }
        if (active) {
          setUsers(data.users);
          setPagination(data.pagination);
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || "Unable to load users.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [filters, page]);

  function handleSearch(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setPage(1);
    setFilters({ ...draft });
  }

  function handleFilterChange(event) {
    const { name, value } = event.target;
    setDraft((current) => ({ ...current, [name]: value }));
  }

  function handleRetry() {
    setError("");
    setLoading(true);
    setFilters((current) => ({ ...current }));
  }

  return (
    <AdminPageLayout
      breadcrumbs={[{ label: "Home", to: "/" }, { label: "Admin Dashboard", to: "/admin" }, { label: "Users" }]}
      title="Users Management"
      action={(
        <Button as={Link} to="/admin" variant="outline" className="min-h-9 px-3 text-sm">
          Back to Dashboard
        </Button>
      )}
    >
      <form onSubmit={handleSearch} className="mt-5 grid gap-3 rounded-xl border border-[#e1e6ef] bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-[minmax(220px,2fr)_1fr_1fr_auto] lg:items-end">
        <Input
          id="admin-users-search"
          name="search"
          label="Search name or email"
          value={draft.search}
          onChange={handleFilterChange}
          placeholder="Search users"
        />
        <div className="flex flex-col gap-1.5">
          <label htmlFor="admin-users-role" className="text-sm font-medium text-slate-700">Role</label>
          <select id="admin-users-role" name="role" className={selectClassName} value={draft.role} onChange={handleFilterChange}>
            <option value="">All roles</option>
            <option value="ADMIN">ADMIN</option>
            <option value="USER">USER</option>
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="admin-users-profile-type" className="text-sm font-medium text-slate-700">Profile type</label>
          <select id="admin-users-profile-type" name="profile_type" className={selectClassName} value={draft.profile_type} onChange={handleFilterChange}>
            <option value="">All profile types</option>
            <option value="PROFESSIONAL">PROFESSIONAL</option>
            <option value="EMPLOYER">EMPLOYER</option>
          </select>
        </div>
        <Button type="submit" className="min-h-11">Search</Button>
      </form>

      <section aria-label="Users" className="mt-5">
        {!loading && !error && (
          <p className="mb-3 text-sm text-slate-600" aria-live="polite">
            {pagination.total.toLocaleString()} users · Page {pagination.page} of {pagination.totalPages}
          </p>
        )}
        {error && (
          <div className="mb-3 space-y-3">
            <Alert>{error}</Alert>
            <button type="button" onClick={handleRetry} className="text-sm font-semibold text-[#14325C] underline underline-offset-2">Try again</button>
          </div>
        )}
        {loading ? (
          <div role="status" className="rounded-xl border border-[#e1e6ef] bg-white px-4 py-8 text-center text-sm text-slate-500">Loading users...</div>
        ) : !error && users.length === 0 ? (
          <div className="rounded-xl border border-[#e1e6ef] bg-white px-4 py-8 text-center text-sm text-slate-500">No users match your search and filters.</div>
        ) : !error && (
          <>
            <div className="overflow-x-auto rounded-xl border border-[#e1e6ef] bg-white shadow-sm">
              <table className="w-full min-w-[760px] divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-semibold">Name</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Email</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Role</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Profile type</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Registered</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {users.map((user) => (
                    <tr key={user.id} className="text-[#263957]">
                      <td className="px-4 py-3 font-medium">{user.name}</td>
                      <td className="px-4 py-3">{user.email}</td>
                      <td className="px-4 py-3">{user.role}</td>
                      <td className="px-4 py-3">{user.profile_type || "—"}</td>
                      <td className="px-4 py-3">{formatDate(user.created_at)}</td>
                      <td className="px-4 py-3">
                        <Button type="button" variant="outline" className="min-h-9 px-3 text-sm" onClick={() => setSelectedUserId(user.id)}>
                          View Details
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <nav aria-label="User list pagination" className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-slate-600">Page {pagination.page} of {pagination.totalPages}</p>
              <div className="flex gap-2">
                <Button type="button" variant="outline" disabled={loading || page <= 1} onClick={() => { setLoading(true); setPage((current) => current - 1); }}>Previous</Button>
                <Button type="button" variant="outline" disabled={loading || page >= pagination.totalPages} onClick={() => { setLoading(true); setPage((current) => current + 1); }}>Next</Button>
              </div>
            </nav>
          </>
        )}
      </section>
      {selectedUserId !== null && (
        <UserDetailsDialog userId={selectedUserId} onClose={() => setSelectedUserId(null)} />
      )}
    </AdminPageLayout>
  );
}
