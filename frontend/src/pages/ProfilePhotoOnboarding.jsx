import { Navigate, useLocation, useNavigate } from "react-router-dom";
import AvatarUploader from "../components/profile/AvatarUploader";
import ExperiencePageLayout from "../components/ExperiencePageLayout";
import { useAuth } from "../hooks/useAuth";

export default function ProfilePhotoOnboarding() {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const isEligibleUser =
    user?.role === "USER" &&
    ["PROFESSIONAL", "EMPLOYER"].includes(user.profile_type);

  if (!isEligibleUser) return <Navigate to="/dashboard" replace />;

  function handleUploaded() {
    const destination = location.state?.from;
    if (destination?.pathname && destination.pathname !== "/profile-photo-onboarding") {
      navigate(
        {
          pathname: destination.pathname,
          search: destination.search || "",
          hash: destination.hash || "",
        },
        { replace: true },
      );
      return;
    }
    navigate("/dashboard", { replace: true });
  }

  return (
    <ExperiencePageLayout
      breadcrumbs={[{ label: "Profile setup" }]}
      title="Add your profile photo"
    >
      <section className="mt-4 rounded-xl border border-[#e1e6ef] bg-white p-4 shadow-sm sm:p-6">
        <h2 className="text-sm font-semibold text-[#172744]">
          A profile photo is required to continue
        </h2>
        <p className="mt-1 text-xs leading-5 text-slate-500">
          Upload a JPEG, PNG, or WebP image up to 5 MB. You can replace it later,
          but professional and employer accounts must keep a photo on their profile.
        </p>
        <AvatarUploader
          hasPhoto={false}
          allowDelete={false}
          onUploaded={handleUploaded}
        />
      </section>
    </ExperiencePageLayout>
  );
}
