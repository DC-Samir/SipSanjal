import {
  APPLICATION_STATUSES,
  createApplication,
  findApplicationDetailsById,
  findApplicationsByProfessionalId,
  findApplicationsForAdmin,
  updateApplicationStatus,
} from "../models/applicationModel.js";
import { AppError } from "../utils/AppError.js";

function parsePositiveInteger(value, label) {
  if (typeof value !== "string" || !/^[1-9]\d{0,8}$/.test(value)) {
    throw new AppError(`${label} must be a positive integer`, 400);
  }
  return Number(value);
}

export async function submitApplication(req, res) {
  const opportunityId = parsePositiveInteger(
    typeof req.body?.opportunity_id === "number"
      ? String(req.body.opportunity_id)
      : req.body?.opportunity_id,
    "Opportunity ID",
  );

  try {
    const application = await createApplication(req.userId, opportunityId);
    if (!application) {
      throw new AppError("This opportunity is not open for applications", 400);
    }
    res.status(201).json({ message: "Application submitted", data: application });
  } catch (error) {
    if (error.code === "23505" && error.constraint === "applications_professional_opportunity_unique") {
      throw new AppError("You have already applied to this opportunity", 409);
    }
    throw error;
  }
}

export async function listMyApplications(req, res) {
  res.json(await findApplicationsByProfessionalId(req.userId));
}

export async function listApplicationsForAdmin(req, res) {
  const search = req.query.search ?? "";
  const status = req.query.status ?? "ALL";
  const page = req.query.page === undefined ? 1 : Number(req.query.page);
  const pageSize = req.query.pageSize === undefined ? 10 : Number(req.query.pageSize);

  if (typeof search !== "string" || search.length > 100) {
    throw new AppError("Search must be a string of 100 characters or fewer", 400);
  }
  if (!APPLICATION_STATUSES.includes(status) && status !== "ALL") {
    throw new AppError("Invalid application status filter", 400);
  }
  if (!Number.isSafeInteger(page) || page < 1) {
    throw new AppError("Page must be a positive integer", 400);
  }
  if (!Number.isSafeInteger(pageSize) || pageSize < 1 || pageSize > 100) {
    throw new AppError("Page size must be between 1 and 100", 400);
  }

  const result = await findApplicationsForAdmin({
    search: search.trim(),
    status,
    limit: pageSize,
    offset: (page - 1) * pageSize,
  });
  res.json({
    data: result.rows,
    pagination: {
      page,
      pageSize,
      total: result.total,
      totalPages: Math.ceil(result.total / pageSize),
    },
  });
}

export async function getApplicationDetailsForAdmin(req, res) {
  const id = parsePositiveInteger(req.params.id, "Application ID");
  const application = await findApplicationDetailsById(id);
  if (!application) throw new AppError("Application not found", 404);
  res.json({ data: application });
}

export async function updateApplicationStatusForAdmin(req, res) {
  const id = parsePositiveInteger(req.params.id, "Application ID");
  const status = req.body?.status;
  if (!APPLICATION_STATUSES.includes(status)) {
    throw new AppError("Invalid application status", 400);
  }
  const application = await updateApplicationStatus(id, status);
  if (!application) throw new AppError("Application not found", 404);
  res.json({ message: "Application status updated", data: application });
}
