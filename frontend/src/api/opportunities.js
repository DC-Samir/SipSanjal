import { api } from "./client";

export const getMyOpportunities = () => api("/opportunities/mine");
export const getOpenOpportunities = () => api("/opportunities");
export const createOpportunity = (body) => api("/opportunities", { method: "POST", body });
export const updateOpportunity = (id, body) => api(`/opportunities/${id}`, { method: "PUT", body });
export const deleteOpportunity = (id) => api(`/opportunities/${id}`, { method: "DELETE" });

export const getAdminOpportunities = ({ search = "", status = "ALL", page = 1, limit = 10 } = {}) => {
  const params = new URLSearchParams({ status, page: String(page), limit: String(limit) });
  if (search) params.set("search", search);
  return api(`/opportunities/admin?${params}`);
};

export const updateAdminOpportunityStatus = (id, status) =>
  api(`/opportunities/admin/${id}/status`, {
    method: "PATCH",
    body: { status },
  });

export const deleteAdminOpportunity = (id) =>
  api(`/opportunities/admin/${id}`, { method: "DELETE" });
