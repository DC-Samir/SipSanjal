import path from "node:path";
import { unlink } from "node:fs/promises";
import { EVIDENCE_STORAGE_DIR } from "../config/paths.js";

const STORED_EVIDENCE_FILENAME = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}\.(pdf|jpe?g|png)$/i;

// Database values are generated filenames, never paths supplied by the user.
export function getEvidenceStoragePath(filename) {
  if (
    typeof filename !== "string" ||
    filename !== path.basename(filename) ||
    !STORED_EVIDENCE_FILENAME.test(filename)
  ) {
    throw new Error("Invalid stored evidence filename");
  }
  return path.join(EVIDENCE_STORAGE_DIR, filename);
}

export async function removeEvidenceFile(filename) {
  try {
    await unlink(getEvidenceStoragePath(filename));
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
}
