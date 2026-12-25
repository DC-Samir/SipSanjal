import { useEffect, useState } from "react";
import { getProfilePhoto } from "../../api/profile";
import { useAuth } from "../../hooks/useAuth";

const sizeClasses = {
  small: "size-7 text-[9px]",
  medium: "size-10 text-xs",
  large: "size-24 text-2xl",
};

function getInitials(name = "") {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "U"
  );
}

export default function Avatar({
  name = "User",
  size = "medium",
  onPhotoStatus,
  className = "",
}) {
  const { user, profilePhotoVersion } = useAuth();
  const [photoUrl, setPhotoUrl] = useState("");

  useEffect(() => {
    let active = true;
    let objectUrl;

    getProfilePhoto()
      .then((photo) => {
        if (!["image/jpeg", "image/png", "image/webp"].includes(photo.type)) {
          throw new Error("The server returned an unsupported profile photo.");
        }
        if (!active) return;
        objectUrl = URL.createObjectURL(photo);
        setPhotoUrl(objectUrl);
        onPhotoStatus?.({ hasPhoto: true, error: "" });
      })
      .catch((error) => {
        if (!active) return;
        setPhotoUrl("");
        onPhotoStatus?.({
          hasPhoto: false,
          error: error.status === 404 ? "" : error.message || "Unable to load your profile photo.",
        });
      });

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [user?.id, profilePhotoVersion, onPhotoStatus]);

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#14325C] font-semibold text-white ${sizeClasses[size] || sizeClasses.medium} ${className}`}
      role="img"
      aria-label={`${name} avatar`}
    >
      {photoUrl ? (
        <img src={photoUrl} alt="" className="size-full object-cover" />
      ) : (
        getInitials(name)
      )}
    </span>
  );
}
