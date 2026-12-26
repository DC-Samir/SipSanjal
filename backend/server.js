import opportunityRoutes from "./src/routes/opportunityRoutes.js";
import applicationRoutes from "./src/routes/applicationRoutes.js";
import express from "express";
import studentsRoutes from "./src/routes/studentRoutes.js"
import experiencesRoutes from "./src/routes/experienceRoutes.js";
import { logger } from "./src/middleware/logger.js";
import { notFound } from "./src/middleware/notFound.js";
import { errorHandler } from "./src/middleware/errorHandler.js";
import { initDb } from "./src/config/initDb.js";
import { seedAdmin } from "./src/config/seedAdmin.js";
import cookieParser from "cookie-parser";
import authRoutes from "./src/routes/authRoutes.js"
import adminRoutes from "./src/routes/adminRoutes.js";
import evidenceRoutes from "./src/routes/evidenceRoutes.js";
import profileRoutes from "./src/routes/profileRoutes.js";
import credentialRoutes from "./src/routes/credentialRoutes.js";
import savedOpportunityRoutes from "./src/routes/savedOpportunityRoutes.js";
import professionalDirectoryRoutes from "./src/routes/professionalDirectoryRoutes.js";
import { protect } from "./src/middleware/authMiddleware.js";
import cors from "cors";

const app = express();
const PORT = 8000;
const clientUrl = new URL(process.env.CLIENT_URL);
const allowedOrigins = new Set([clientUrl.origin]);
if (clientUrl.hostname === "localhost" || clientUrl.hostname === "127.0.0.1") {
  const loopbackAlias = new URL(clientUrl);
  loopbackAlias.hostname =
    clientUrl.hostname === "localhost" ? "127.0.0.1" : "localhost";
  allowedOrigins.add(loopbackAlias.origin);
}

app.use(logger);

app.use(
  cors({
    origin: [...allowedOrigins],
    credentials: true,
  })
);

app.use(express.json());
app.use(cookieParser());

app.get("/", (req, res) => {
  res.send("Backend says hello to you!");
});

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "Server is healthy",
  });
});

app.get("/api/about", (req, res) => {
  res.json({
    project: "class",
    version: "v1.2.1",
  });
});

app.use("/api/students",protect, studentsRoutes);
app.use("/api/experiences", experiencesRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/admin/evidence", evidenceRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/credentials", credentialRoutes);
app.use("/api/saved-opportunities", savedOpportunityRoutes);
app.use("/api/professionals", professionalDirectoryRoutes);

app.use("/api/opportunities", opportunityRoutes);
app.use("/api/applications", applicationRoutes);
app.use(notFound);
app.use(errorHandler);

// app.listen(PORT, () => {
//   console.log(`Server is runnin on ${PORT}`);
// });
async function start() {
  try{
    await initDb();
    await seedAdmin();
    app.listen(PORT, ()=>{
      console.log(`Server started at ${PORT}`)
    });
  }catch(error){
    console.error("Could not start the server: ", error.message);
    process.exit();
  }
}
start()
