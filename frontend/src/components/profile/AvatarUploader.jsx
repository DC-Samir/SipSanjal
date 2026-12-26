import { useEffect, useRef, useState } from "react";
import { useAuth } from "../../hooks/useAuth";
import { deleteProfilePhoto, uploadProfilePhoto } from "../../api/profile";
import Alert from "../ui/Alert";
import Button from "../ui/Button";

const MAX_PHOTO_SIZE = 5 * 1024 * 1024;
const allowedPhotoTypes = new Map([
  [".jpg", "image/jpeg"],
  [".jpeg", "image/jpeg"],
  [".png", "image/png"],
  [".webp", "image/webp"],
]);

export default function AvatarUploader({
  hasPhoto,
  allowDelete = false,
  onUploaded,
}) {
  const { refreshProfilePhoto } = useAuth();
  const inputRef = useRef(null);
  const previewUrlRef = useRef("");
  const [photoFile, setPhotoFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => () => {
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
  }, []);

  function clearPreview() {
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    previewUrlRef.current = "";
    setPreviewUrl("");
    setPhotoFile(null);
  }

  function handleFileChange(event) {
    const file = event.target.files?.[0];
    setError("");
    setMessage("");
    if (!file) {
      clearPreview();
      return;
    }

    const extension = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
    if (allowedPhotoTypes.get(extension) !== file.type) {
      clearPreview();
      event.target.value = "";
      setError("Choose a JPEG, PNG, or WebP image.");
      return;
    }
    if (file.size > MAX_PHOTO_SIZE) {
      clearPreview();
      event.target.value = "";
      setError("Profile photos must be 5 MB or smaller.");
      return;
    }

    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    previewUrlRef.current = URL.createObjectURL(file);
    setPreviewUrl(previewUrlRef.current);
    setPhotoFile(file);
  }

  async function handleUpload(event) {
    event.preventDefault();
    if (!photoFile) {
      setError("Choose a photo before uploading.");
      return;
    }

    const formData = new FormData();
    formData.append("photo", photoFile);
    setUploading(true);
    setError("");
    setMessage("");
    try {
      await uploadProfilePhoto(formData);
      clearPreview();
      if (inputRef.current) inputRef.current.value = "";
      refreshProfilePhoto();
      setMessage("Profile photo updated.");
      onUploaded?.();
    } catch (requestError) {
      setError(requestError.message || "Unable to upload your profile photo.");
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm("Delete your profile photo?")) return;

    setDeleting(true);
    setError("");
    setMessage("");
    try {
      await deleteProfilePhoto();
      clearPreview();
      if (inputRef.current) inputRef.current.value = "";
      refreshProfilePhoto();
      setMessage("Profile photo deleted.");
    } catch (requestError) {
      setError(requestError.message || "Unable to delete your profile photo.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <section aria-label="Profile photo controls" className="mt-5 border-t border-[#e1e6ef] pt-5">
      <form onSubmit={handleUpload} className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <label htmlFor="profile-photo-file" className="min-w-0 flex-1 text-sm font-medium text-slate-700">
          {hasPhoto ? "Replace profile photo" : "Upload profile photo"}
          <input
            ref={inputRef}
            id="profile-photo-file"
            type="file"
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="mt-1.5 block w-full text-sm text-slate-600 file:mr-3 file:rounded-md file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-slate-700 hover:file:bg-slate-200"
          />
        </label>
        <Button type="submit" disabled={!photoFile || uploading || deleting} className="min-h-10 px-4 text-sm">
          {uploading ? "Uploading..." : hasPhoto ? "Replace photo" : "Upload photo"}
        </Button>
        {hasPhoto && allowDelete && (
          <Button type="button" variant="outline" disabled={uploading || deleting} onClick={handleDelete} className="min-h-10 px-4 text-sm">
            {deleting ? "Deleting..." : "Delete photo"}
          </Button>
        )}
      </form>

      {previewUrl && (
        <div className="mt-4 flex items-center gap-3" aria-live="polite">
          <img src={previewUrl} alt="Selected profile photo preview" className="size-16 rounded-full border border-[#e1e6ef] object-cover" />
          <p className="text-sm text-slate-600">Preview before upload</p>
        </div>
      )}
      {error && <div className="mt-3"><Alert>{error}</Alert></div>}
      {message && <div className="mt-3"><Alert type="success">{message}</Alert></div>}
    </section>
  );
}
