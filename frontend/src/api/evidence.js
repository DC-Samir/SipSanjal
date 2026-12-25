import { api, apiFile } from "./client";

export function getEvidence({ page = 1, limit = 10 } = {}) {
  const query = new URLSearchParams({ page: String(page), limit: String(limit) });
  return api(`/admin/evidence?${query.toString()}`);
}

export function getEvidenceById(id) {
  return api(`/admin/evidence/${id}`);
}

export function updateEvidenceVerification(id, verificationStatus, adminRemarks = null) {
  return api(`/admin/evidence/${id}/verification`, {
    method: "PATCH",
    body: { verification_status: verificationStatus, admin_remarks: adminRemarks },
  });
}

export function getExperienceEvidence(experienceId) {
  return api(`/experiences/${experienceId}/evidence`);
}

export function uploadExperienceEvidence(experienceId, formData) {
  return api(`/experiences/${experienceId}/evidence`, {
    method: "POST",
    body: formData,
  });
}

export function getEvidenceDocument(id) {
  return apiFile(`/admin/evidence/${id}/document`);
}

export function downloadEvidenceDocument(id) {
  return apiFile(`/admin/evidence/${id}/document?download=true`);
}
