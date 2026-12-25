import { open } from "node:fs/promises";
import path from "node:path";
import { AppError } from "../utils/AppError.js";
import { removeEvidenceFile } from "../utils/files.js";

const expectedSignatures = {
  ".pdf": (bytes) => bytes.toString("ascii", 0, 5) === "%PDF-",
  ".jpg": (bytes) => bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff,
  ".jpeg": (bytes) => bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff,
  ".png": (bytes) => bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])),
};

export async function checkEvidenceFileSignature(req, res, next) {
  if (!req.file) return next(new AppError("Select an evidence document to upload.", 400));

  let file;
  try {
    const extension = path.extname(req.file.filename).toLowerCase();
    const signatureMatches = expectedSignatures[extension];
    if (!signatureMatches) throw new AppError("This evidence format is not supported.", 400);

    file = await open(req.file.path, "r");
    const header = Buffer.alloc(8);
    const { bytesRead } = await file.read(header, 0, header.length, 0);
    await file.close();
    file = null;

    if (bytesRead < 3 || !signatureMatches(header)) {
      throw new AppError("The file contents do not match the selected document type.", 400);
    }
    return next();
  } catch (error) {
    if (file) await file.close();
    await removeEvidenceFile(req.file.filename);
    return next(error);
  }
}
