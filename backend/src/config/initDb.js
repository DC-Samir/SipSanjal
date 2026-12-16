import { ensureDatabase, testConnection } from "./db.js";
import { createUsersTable } from "../models/userModel.js";
import { createHospitalityExperiencesTable } from "../models/hospitalityExperienceModel.js";
export async function initDb() {
await ensureDatabase();
await testConnection();
await createUsersTable();
await createHospitalityExperiencesTable();
}