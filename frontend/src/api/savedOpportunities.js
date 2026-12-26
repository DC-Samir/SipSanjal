import { api } from "./client";

export function getSavedOpportunities() {
  return api("/saved-opportunities");
}

export function saveOpportunity(id) {
  return api(`/saved-opportunities/${id}`, { method: "POST" });
}

export function removeSavedOpportunity(id) {
  return api(`/saved-opportunities/${id}`, { method: "DELETE" });
}
