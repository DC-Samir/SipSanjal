import ManageOpportunities from "./pages/ManageOpportunities";
import Home from "./pages/Home";
import Layout from "./components/layout/Layout";
import { Routes, Route } from "react-router-dom";
import NotFound from "./pages/NotFound";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import VerifyOTP from "./pages/VerifyOTP";
import ResetPassword from "./pages/ResetPassword";
import TermsAndConditions from "./pages/TermsAndConditions";
import { api } from "./api/client";
import { useEffect } from "react";
import Dashboard from "./pages/Dashboard";
import MyExperiences from "./pages/MyExperiences";
import AddExperience from "./pages/AddExperience";
import ViewExperience from "./pages/ViewExperience";
import EditExperience from "./pages/EditExperience";
import GuestRoute from "./routes/GuestRoute";
import ProtectedRoute from "./routes/ProtectedRoute";
import AdminDashboard from "./pages/AdminDashboard";
import AdminUsers from "./pages/AdminUsers";
import EvidenceVerification from "./pages/EvidenceVerification";
import AdminOpportunities from "./pages/AdminOpportunities";
import AdminApplications from "./pages/AdminApplications";
import Profile from "./pages/Profile";
import SkillsCertifications from "./pages/SkillsCertifications";
import FindOpportunities from "./pages/FindOpportunities";
import Applications from "./pages/Applications";
import OpportunityDetails from "./pages/OpportunityDetails";
import SearchProfessionals from "./pages/SearchProfessionals";
import Forbidden from "./pages/Forbidden";
import RoleRoute from "./routes/RoleRoute";
import RequireProfilePhoto from "./routes/RequireProfilePhoto";
import ProfilePhotoOnboarding from "./pages/ProfilePhotoOnboarding";
export default function App() {
  useEffect(() => {
    api("/health").then(console.log).catch(console.error);
  }, []);
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />

        <Route element={<GuestRoute />}>
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/verify-otp" element={<VerifyOTP />} />
          <Route path="/reset-password" element={<ResetPassword />} />
        </Route>
        <Route
          path="/terms-and-conditions"
          element={<TermsAndConditions />}
        />
        <Route path="/terms" element={<TermsAndConditions />} />
        <Route element={<ProtectedRoute />}>
          <Route
            path="/profile-photo-onboarding"
            element={<ProfilePhotoOnboarding />}
          />
          <Route path="/forbidden" element={<Forbidden />} />
          <Route element={<RequireProfilePhoto />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/credentials" element={<SkillsCertifications />} />
            <Route path="/opportunities" element={<FindOpportunities />} />
            <Route path="/opportunities/saved" element={<FindOpportunities />} />
            <Route path="/opportunities/:id" element={<OpportunityDetails />} />
            <Route path="/applications" element={<Applications />} />
            <Route element={<RoleRoute roles={["ADMIN"]} profileTypes={["EMPLOYER"]} />}>
              <Route path="/professionals" element={<SearchProfessionals />} />
            </Route>
            <Route path="/employer/opportunities" element={<ManageOpportunities />} />
            <Route path="/experiences" element={<MyExperiences />} />
            <Route element={<RoleRoute roles={["ADMIN"]} profileTypes={["PROFESSIONAL"]} />}>
              <Route path="/experiences/new" element={<AddExperience />} />
              <Route path="/experiences/:id/edit" element={<EditExperience />} />
            </Route>
            <Route path="/experiences/:id" element={<ViewExperience />} />
          </Route>
        </Route>
        <Route element={<ProtectedRoute role="ADMIN" />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/users" element={<AdminUsers />} />
          <Route path="/admin/evidence" element={<EvidenceVerification />} />
          <Route path="/admin/opportunities" element={<AdminOpportunities />} />
          <Route path="/admin/applications" element={<AdminApplications />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
