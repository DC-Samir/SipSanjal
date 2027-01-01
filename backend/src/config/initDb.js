import { createOpportunitiesTable } from "../models/opportunityModel.js";
import { createApplicationsTable } from "../models/applicationModel.js";
import { ensureDatabase, testConnection } from "./db.js";
import { createUsersTable } from "../models/userModel.js";
import { createHospitalityExperiencesTable } from "../models/hospitalityExperienceModel.js";
import { createHospitalityEvidenceTable } from "../models/hospitalityEvidenceModel.js";
import { createCredentialsTable } from "../models/credentialModel.js";
import { createSavedOpportunitiesTable } from "../models/savedOpportunityModel.js";
import { createEmployerProfilesTable } from "../models/employerProfileModel.js";
export async function initDb() {
await ensureDatabase();
await testConnection();
await createUsersTable();
await createEmployerProfilesTable();
await createHospitalityExperiencesTable();
await createHospitalityEvidenceTable();
await createOpportunitiesTable();
await createSavedOpportunitiesTable();
await createApplicationsTable();
await createCredentialsTable();
}
