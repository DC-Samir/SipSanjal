import {
  findOpportunityById,
  findSavedOpportunitiesByUserId,
  removeSavedOpportunityForUser,
  saveOpportunityForUser,
} from "../models/savedOpportunityModel.js";
import { AppError } from "../utils/AppError.js";

function getOpportunityId(req) {
  const rawId = req.params.opportunityId;
  const id = Number(rawId);
  if (!/^[1-9]\d*$/.test(rawId) || !Number.isSafeInteger(id)) {
    throw new AppError("Opportunity ID must be a positive integer", 400);
  }
  return id;
}

export async function listSavedOpportunities(req, res) {
  res.json(await findSavedOpportunitiesByUserId(req.userId));
}

export async function saveOpportunity(req, res) {
  const opportunityId = getOpportunityId(req);
  const opportunity = await findOpportunityById(opportunityId);
  if (!opportunity) throw new AppError("Opportunity not found", 404);

  // The unique database constraint is the final protection against duplicate saves.
  const saved = await saveOpportunityForUser(req.userId, opportunityId);
  if (!saved) {
    throw new AppError("This opportunity is already saved", 409);
  }
  res.status(201).json({
    message: "Opportunity saved",
    saved_id: saved.id,
    opportunity_id: opportunityId,
  });
}

export async function unsaveOpportunity(req, res) {
  const deleted = await removeSavedOpportunityForUser(
    req.userId,
    getOpportunityId(req),
  );
  if (!deleted) throw new AppError("Saved opportunity not found", 404);
  res.json({ message: "Opportunity removed from saved list" });
}
