import { api } from "./client";

export function getEvidence() {
  return api("/admin/evidence");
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
