import path from "node:path";
import { unlink } from "node:fs/promises";
import { EVIDENCE_STORAGE_DIR } from "../config/paths.js";

const ALLOWED_EXTENSIONS = new Set([".pdf", ".jpg", ".jpeg", ".png"]);

// Database values are generated filenames, never paths supplied by the user.
export function getEvidenceStoragePath(filename) {
  if (
    typeof filename !== "string" ||
    filename !== path.basename(filename) ||
    !ALLOWED_EXTENSIONS.has(path.extname(filename).toLowerCase())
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
