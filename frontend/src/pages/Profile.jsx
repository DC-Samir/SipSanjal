import { useCallback, useState } from "react";
import { useAuth } from "../hooks/useAuth";
import Avatar from "../components/ui/Avatar";
import AvatarUploader from "../components/profile/AvatarUploader";
import Alert from "../components/ui/Alert";

export default function Profile() {
  const { user } = useAuth();
  const [hasPhoto, setHasPhoto] = useState(false);
  const [photoLoadError, setPhotoLoadError] = useState("");
  const canManagePhoto =
    user?.role === "USER" &&
    ["PROFESSIONAL", "EMPLOYER"].includes(user?.profile_type);

  const handlePhotoStatus = useCallback(({ hasPhoto: photoExists, error }) => {
    setHasPhoto(photoExists);
    setPhotoLoadError(error);
  }, []);

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
      <p className="text-xs text-slate-500">Home <span className="px-1.5">/</span> Profile</p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#172744]">Profile</h1>

      <section className="mt-5 rounded-xl border border-[#e1e6ef] bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <Avatar name={user?.name || "User"} size="large" onPhotoStatus={handlePhotoStatus} />
          <div className="min-w-0">
            <h2 className="text-lg font-semibold text-[#172744]">{user?.name || "Your account"}</h2>
            <p className="mt-1 break-words text-sm text-slate-600">{user?.email}</p>
            <p className="mt-1 text-xs text-slate-500">{user?.profile_type || user?.role || "Account"}</p>
          </div>
        </div>

        {photoLoadError && (
          <div className="mt-4">
            <Alert>{photoLoadError}</Alert>
          </div>
        )}

        {canManagePhoto ? (
          <AvatarUploader hasPhoto={hasPhoto} allowDelete={false} />
        ) : (
          <p className="mt-5 border-t border-[#e1e6ef] pt-4 text-sm text-slate-600">
            Profile photo uploads are available to professional and employer accounts.
          </p>
        )}
      </section>
    </main>
  );
}
