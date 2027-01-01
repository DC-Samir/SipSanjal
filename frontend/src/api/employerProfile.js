import { api } from "./client";

export function getEmployerProfile() {
  return api("/employer/profile");
}

export function updateEmployerProfile(profile) {
  return api("/employer/profile", { method: "PUT", body: profile });
}
