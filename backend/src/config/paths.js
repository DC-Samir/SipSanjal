import path from "node:path";
import { fileURLToPath } from "node:url";

const backendRoot = fileURLToPath(new URL("../../", import.meta.url));

// Keep submitted documents in a private backend directory that is not served as static content.
export const EVIDENCE_STORAGE_DIR = path.join(backendRoot, "storage", "evidence");
