import { api } from "./client";

const APPLICATION_STATUSES = ["SUBMITTED", "IN_REVIEW", "ACCEPTED", "REJECTED"];

export function submitApplication(opportunityId) {
  return api("/applications", {
    method: "POST",
    body: { opportunity_id: opportunityId },
  });
}

export function getMyApplications() {
  return api("/applications/mine");
}

export function getAdminApplications({ search = "", status = "ALL", page = 1, pageSize = 10 } = {}) {
  const params = new URLSearchParams({ search, status, page: String(page), pageSize: String(pageSize) });
  return api(`/admin/applications?${params}`);
}

export function getAdminApplicationById(id) {
  return api(`/admin/applications/${id}`);
}

export function updateAdminApplicationStatus(id, status) {
  if (!APPLICATION_STATUSES.includes(status)) {
    throw new Error("Choose a valid application status.");
  }
  return api(`/admin/applications/${id}/status`, {
    method: "PATCH",
    body: { status },
  });
}
