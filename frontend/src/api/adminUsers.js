import { api } from "./client";

export function getAdminUsers({
  page = 1,
  limit = 10,
  search = "",
  role = "",
  profile_type = "",
} = {}) {
  const query = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (search.trim()) query.set("search", search.trim());
  if (role) query.set("role", role);
  if (profile_type) query.set("profile_type", profile_type);
  return api(`/admin/users?${query.toString()}`);
}

export function getAdminUserById(id) {
  return api(`/admin/users/${encodeURIComponent(id)}`);
}
