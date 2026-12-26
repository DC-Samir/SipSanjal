import { api } from "./client";

export function searchProfessionals({
  search = "",
  country = "",
  job_title = "",
  department = "",
  skills = "",
  page = 1,
  limit = 10,
} = {}) {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  for (const [key, value] of Object.entries({
    search,
    country,
    job_title,
    department,
    skills,
  })) {
    if (value.trim()) params.set(key, value.trim());
  }
  return api(`/professionals?${params.toString()}`);
}
