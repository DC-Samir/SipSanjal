import Layout from "./components/layout/Layout";
import { Routes, Route } from "react-router-dom";
import { api } from "./api/client";
import { lazy, Suspense, useEffect } from "react";
import GuestRoute from "./routes/GuestRoute";
import ProtectedRoute from "./routes/ProtectedRoute";
import RoleRoute from "./routes/RoleRoute";
import RequireProfilePhoto from "./routes/RequireProfilePhoto";

// Load each page only when its route is visited; shared layouts and guards stay eager.
const ManageOpportunities = lazy(() => import("./pages/ManageOpportunities"));
const Home = lazy(() => import("./pages/Home"));
const NotFound = lazy(() => import("./pages/NotFound"));
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const VerifyOTP = lazy(() => import("./pages/VerifyOTP"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const TermsAndConditions = lazy(() => import("./pages/TermsAndConditions"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const EmployerDashboard = lazy(() => import("./pages/EmployerDashboard"));
const MyExperiences = lazy(() => import("./pages/MyExperiences"));
const AddExperience = lazy(() => import("./pages/AddExperience"));
const ViewExperience = lazy(() => import("./pages/ViewExperience"));
const EditExperience = lazy(() => import("./pages/EditExperience"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const AdminUsers = lazy(() => import("./pages/AdminUsers"));
const EvidenceVerification = lazy(() => import("./pages/EvidenceVerification"));
const AdminOpportunities = lazy(() => import("./pages/AdminOpportunities"));
const AdminApplications = lazy(() => import("./pages/AdminApplications"));
const Profile = lazy(() => import("./pages/Profile"));
const EmployerCompanyProfile = lazy(() => import("./pages/EmployerCompanyProfile"));
const SkillsCertifications = lazy(() => import("./pages/SkillsCertifications"));
const FindOpportunities = lazy(() => import("./pages/FindOpportunities"));
const Applications = lazy(() => import("./pages/Applications"));
const OpportunityDetails = lazy(() => import("./pages/OpportunityDetails"));
const SearchProfessionals = lazy(() => import("./pages/SearchProfessionals"));
const Forbidden = lazy(() => import("./pages/Forbidden"));
const ProfilePhotoOnboarding = lazy(() => import("./pages/ProfilePhotoOnboarding"));

function PageLoading() {
  return (
    <div role="status" className="px-4 py-10 text-center text-sm text-slate-500">
      Loading page...
    </div>
  );
}

// Keep the fallback inside each route so the shared layout remains visible.
function renderPage(Page) {
  return (
    <Suspense fallback={<PageLoading />}>
      <Page />
    </Suspense>
  );
}
export default function App() {
  useEffect(() => {
    api("/health").then(console.log).catch(console.error);
  }, []);
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={renderPage(Home)} />

        <Route element={<GuestRoute />}>
          <Route path="/register" element={renderPage(Register)} />
          <Route path="/login" element={renderPage(Login)} />
          <Route path="/forgot-password" element={renderPage(ForgotPassword)} />
          <Route path="/verify-otp" element={renderPage(VerifyOTP)} />
          <Route path="/reset-password" element={renderPage(ResetPassword)} />
        </Route>
        <Route
          path="/terms-and-conditions"
          element={renderPage(TermsAndConditions)}
        />
        <Route path="/terms" element={renderPage(TermsAndConditions)} />
        <Route element={<ProtectedRoute />}>
          <Route
            path="/profile-photo-onboarding"
            element={renderPage(ProfilePhotoOnboarding)}
          />
          <Route path="/forbidden" element={renderPage(Forbidden)} />
          <Route element={<RequireProfilePhoto />}>
            <Route element={<RoleRoute profileTypes={["EMPLOYER"]} />}>
              <Route path="/employer" element={renderPage(EmployerDashboard)} />
              <Route path="/employer/profile" element={renderPage(EmployerCompanyProfile)} />
              <Route path="/employer/opportunities" element={renderPage(ManageOpportunities)} />
            </Route>
            <Route path="/profile" element={renderPage(Profile)} />
            <Route element={<RoleRoute roles={["ADMIN"]} profileTypes={["EMPLOYER"]} />}>
              <Route path="/professionals" element={renderPage(SearchProfessionals)} />
            </Route>

            <Route element={<RoleRoute profileTypes={["PROFESSIONAL"]} />}>
              <Route path="/dashboard" element={renderPage(Dashboard)} />
              <Route path="/credentials" element={renderPage(SkillsCertifications)} />
              <Route path="/opportunities" element={renderPage(FindOpportunities)} />
              <Route path="/opportunities/saved" element={renderPage(FindOpportunities)} />
              <Route path="/opportunities/:id" element={renderPage(OpportunityDetails)} />
              <Route path="/applications" element={renderPage(Applications)} />
            </Route>

            <Route element={<RoleRoute roles={["ADMIN"]} profileTypes={["PROFESSIONAL"]} />}>
              <Route path="/experiences" element={renderPage(MyExperiences)} />
              <Route path="/experiences/new" element={renderPage(AddExperience)} />
              <Route path="/experiences/:id" element={renderPage(ViewExperience)} />
              <Route path="/experiences/:id/edit" element={renderPage(EditExperience)} />
            </Route>
          </Route>
        </Route>
        <Route element={<ProtectedRoute role="ADMIN" />}>
          <Route path="/admin" element={renderPage(AdminDashboard)} />
          <Route path="/admin/users" element={renderPage(AdminUsers)} />
          <Route path="/admin/evidence" element={renderPage(EvidenceVerification)} />
          <Route path="/admin/opportunities" element={renderPage(AdminOpportunities)} />
          <Route path="/admin/applications" element={renderPage(AdminApplications)} />
        </Route>
        <Route path="*" element={renderPage(NotFound)} />
      </Route>
    </Routes>
  );
}
