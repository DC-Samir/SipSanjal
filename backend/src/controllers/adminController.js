import { getAdminDashboardData } from "../models/adminDashboardModel.js";
import { findById, listUsers } from "../models/userModel.js";
import { AppError } from "../utils/AppError.js";

export async function getDashboard(req, res) {
  const dashboard = await getAdminDashboardData();
  res.json(dashboard);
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

export async function getUsers(req, res) {
  const page = parsePositiveInteger(req.query.page, "page", 1);
  const limit = parsePositiveInteger(req.query.limit, "limit", 20, 100);
  if (!Number.isSafeInteger((page - 1) * limit)) {
    throw new AppError("page is out of range", 400);
  }

  const rawSearch = req.query.search;
  if (rawSearch !== undefined && typeof rawSearch !== "string") {
    throw new AppError("search must be a string", 400);
  }
  const search = rawSearch?.trim() || "";
  if (search.length > 200) {
    throw new AppError("search must be 200 characters or fewer", 400);
  }

  const role = req.query.role;
  if (role !== undefined && !["ADMIN", "USER"].includes(role)) {
    throw new AppError("role must be ADMIN or USER", 400);
  }

  const profileType = req.query.profile_type;
  if (
    profileType !== undefined &&
    !["PROFESSIONAL", "EMPLOYER"].includes(profileType)
  ) {
    throw new AppError(
      "profile_type must be PROFESSIONAL or EMPLOYER",
      400,
    );
  }

  const result = await listUsers({ page, limit, search, role, profileType });
  res.json({
    users: result.users,
    pagination: {
      page,
      limit,
      total: result.total,
      totalPages: Math.ceil(result.total / limit),
    },
  });
}

export async function getUserById(req, res) {
  const rawId = req.params.id;
  if (typeof rawId !== "string" || !/^[1-9]\d*$/.test(rawId)) {
    throw new AppError("User ID must be a positive integer", 400);
  }
  const id = Number(rawId);
  if (!Number.isSafeInteger(id)) {
    throw new AppError("User ID must be a positive integer", 400);
  }

  const user = await findById(id);
  if (!user) {
    throw new AppError("User not found", 404);
  }
  res.json({ user });
}
