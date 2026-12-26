import { api } from "./client";

export function getCredentials() {
  return api("/credentials");
}

export function getCredential(id) {
  return api(`/credentials/${id}`);
}

export function createCredential(body) {
  return api("/credentials", { method: "POST", body });
}

export function updateCredential(id, body) {
  return api(`/credentials/${id}`, { method: "PUT", body });
}

export function deleteCredential(id) {
  return api(`/credentials/${id}`, { method: "DELETE" });
}
