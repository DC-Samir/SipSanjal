import { api, apiFile } from "./client";

export function getProfilePhoto() {
  return apiFile("/profile/photo");
}

export function uploadProfilePhoto(formData) {
  return api("/profile/photo", { method: "POST", body: formData });
}

export function deleteProfilePhoto() {
  return api("/profile/photo", { method: "DELETE" });
}
