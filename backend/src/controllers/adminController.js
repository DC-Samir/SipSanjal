import { getAdminDashboardData } from "../models/adminDashboardModel.js";

export async function getDashboard(req, res) {
  const dashboard = await getAdminDashboardData();
  res.json(dashboard);
}
