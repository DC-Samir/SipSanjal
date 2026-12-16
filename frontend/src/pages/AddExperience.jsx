import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/client";
import ExperienceForm from "../components/ExperienceForm";
import ExperiencePageLayout from "../components/ExperiencePageLayout";

export default function AddExperience() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");

  async function handleSubmit(experience) {
    setSubmitting(true);
    setServerError("");
    try {
      await api("/experiences", { method: "POST", body: experience });
      navigate("/experiences", { replace: true });
    } catch (requestError) {
      setServerError(requestError.message || "Unable to save this experience.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ExperiencePageLayout
      breadcrumbs={[
        { label: "Home", to: "/dashboard" },
        { label: "Experience Passport", to: "/experiences" },
        { label: "Add Experience" },
      ]}
      title="Add Experience"
    >
      <ExperienceForm
        onSubmit={handleSubmit}
        submitting={submitting}
        serverError={serverError}
        submitLabel="Add experience"
      />
    </ExperiencePageLayout>
  );
}
