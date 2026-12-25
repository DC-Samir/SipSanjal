import * as Opportunity from "../models/opportunityModel.js";
import { AppError } from "../utils/AppError.js";

function check(body = {}) {
  for (const field of ["position", "description", "location", "deadline"]) {
    if (!String(body[field] ?? "").trim()) throw new AppError(`${field} is required`, 400);
  }
  if (Number.isNaN(Date.parse(body.deadline))) throw new AppError("Invalid deadline", 400);
  const years = Number(body.required_experience || 0);
  if (!Number.isInteger(years) || years < 0 || years > 50) {
    throw new AppError("Invalid required experience", 400);
  }
  if (body.status && !["OPEN", "CLOSED"].includes(body.status)) {
    throw new AppError("Invalid status", 400);
  }
  return body;
}
function parseId(value) {
  if (!/^[1-9]\d{0,8}$/.test(value)) throw new AppError("Invalid id", 400);
  return Number(value);
}

export async function listOpen(req, res) {
  res.json(await Opportunity.findOpen());
}
export async function listMine(req, res) {
  res.json(await Opportunity.findByEmployer(req.userId));
}

export async function listForAdmin(req, res) {
  const rawSearch = req.query.search ?? "";
  const status = req.query.status ?? "ALL";
  const page = parsePositiveInteger(req.query.page, "page", 1);
  const limit = parsePositiveInteger(req.query.limit, "limit", 10, 100);
  if (typeof rawSearch !== "string" || rawSearch.length > 100) {
    throw new AppError("Search must be a string of 100 characters or fewer", 400);
  }
  if (!new Set(["ALL", "OPEN", "CLOSED", "EXPIRED"]).has(status)) {
    throw new AppError("Invalid opportunity status filter", 400);
  }
  if (!Number.isSafeInteger((page - 1) * limit)) {
    throw new AppError("page is out of range", 400);
  }

  const result = await Opportunity.findAllForAdmin({
    search: rawSearch.trim(),
    status,
    limit,
    offset: (page - 1) * limit,
  });
  res.json({
    data: result.rows,
    pagination: {
      page,
      limit,
      total: result.total,
      totalPages: Math.ceil(result.total / limit),
    },
  });
}

function parsePositiveInteger(value, name, defaultValue, maximum) {
  if (value === undefined) return defaultValue;
  if (typeof value !== "string" || !/^[1-9]\d*$/.test(value)) {
    throw new AppError(`${name} must be a positive integer`, 400);
  }
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || (maximum && parsed > maximum)) {
    throw new AppError(`${name} is out of range`, 400);
  }
  return parsed;
}

export async function updateStatusForAdmin(req, res) {
  const status = req.body?.status;
  if (status !== "OPEN" && status !== "CLOSED") {
    throw new AppError("Status must be OPEN or CLOSED", 400);
  }
  const row = await Opportunity.updateStatusByAdmin(parseId(req.params.id), status);
  if (!row) throw new AppError("Opportunity not found", 404);
  res.json(row);
}

export async function deleteForAdmin(req, res) {
  const row = await Opportunity.removeByAdmin(parseId(req.params.id));
  if (!row) throw new AppError("Opportunity not found", 404);
  res.json({ message: "Opportunity deleted" });
}

export async function createOne(req, res) {
  res.status(201).json(await Opportunity.create(req.userId, check(req.body)));
}
export async function updateOne(req, res) {
  const row = await Opportunity.update(parseId(req.params.id), req.userId, check(req.body));
  if (!row) throw new AppError("Opportunity not found", 404);
  res.json(row);
}
export async function deleteOne(req, res) {
  const row = await Opportunity.remove(parseId(req.params.id), req.userId);
  if (!row) throw new AppError("Opportunity not found", 404);
  res.json({ message: "Opportunity deleted" });
}
