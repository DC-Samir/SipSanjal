import path from "node:path";
import { unlink } from "node:fs/promises";
import { PROFILE_PHOTO_STORAGE_DIR } from "../config/paths.js";

const STORED_PROFILE_PHOTO_FILENAME =
  /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}\.(jpg|jpeg|png|webp)$/i;

// Database references must be generated filenames, never filesystem paths.
export function getProfilePhotoStoragePath(filename) {
  if (
    typeof filename !== "string" ||
    filename !== path.basename(filename) ||
    !STORED_PROFILE_PHOTO_FILENAME.test(filename)
  ) {
    throw new Error("Invalid stored profile photo filename");
  }
  return path.join(PROFILE_PHOTO_STORAGE_DIR, filename);
}

export async function removeProfilePhotoFile(filename) {
  try {
    await unlink(getProfilePhotoStoragePath(filename));
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
}
