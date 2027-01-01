import { useEffect, useRef, useState } from "react";
import ExperiencePageLayout from "../components/ExperiencePageLayout";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Input from "../components/ui/Input";
import {
  getEmployerProfile,
  updateEmployerProfile,
} from "../api/employerProfile";

const EMPTY_PROFILE = {
  company_name: "",
  website: "",
  industry: "",
  company_size: "",
  location: "",
  description: "",
  contact_phone: "",
};

const TEXT_FIELDS = [
  { name: "company_name", label: "Company name", maxLength: 150, required: true },
  { name: "website", label: "Website", maxLength: 255, type: "url" },
  { name: "industry", label: "Industry", maxLength: 100 },
  { name: "company_size", label: "Company size", maxLength: 50 },
  { name: "location", label: "Location", maxLength: 150 },
  { name: "contact_phone", label: "Contact phone", maxLength: 50, type: "tel" },
];

function profileToFormValues(profile) {
  return Object.fromEntries(
    Object.keys(EMPTY_PROFILE).map((field) => [field, profile?.[field] ?? ""]),
  );
}

function getValidationErrors(values) {
  const errors = {};
  const companyName = values.company_name.trim();

  if (!companyName) {
    errors.company_name = "Company name is required.";
  } else if (companyName.length > 150) {
    errors.company_name = "Company name must be 150 characters or fewer.";
  }

  for (const field of TEXT_FIELDS) {
    if (values[field.name].length > field.maxLength) {
      errors[field.name] = `${field.label} must be ${field.maxLength} characters or fewer.`;
    }
  }
  if (values.description.length > 5000) {
    errors.description = "Description must be 5000 characters or fewer.";
  }

  const website = values.website.trim();
  if (website) {
    try {
      const url = new URL(website);
      if (!["http:", "https:"].includes(url.protocol) || !url.hostname) {
        errors.website = "Enter a valid HTTP or HTTPS URL.";
      }
    } catch {
      errors.website = "Enter a valid HTTP or HTTPS URL.";
    }
  }

  return errors;
}

export default function EmployerCompanyProfile() {
  const [values, setValues] = useState(EMPTY_PROFILE);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [apiError, setApiError] = useState("");
  const [success, setSuccess] = useState("");
  const savingRef = useRef(false);

  useEffect(() => {
    let active = true;

    getEmployerProfile()
      .then((response) => {
        if (active) setValues(profileToFormValues(response?.data));
      })
      .catch((requestError) => {
        if (!active) return;
        if (requestError.status === 404) {
          setValues(EMPTY_PROFILE);
          return;
        }
        setApiError(requestError.message || "Unable to load the company profile.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
    setApiError("");
    setSuccess("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (savingRef.current) return;

    const validationErrors = getValidationErrors(values);
    setErrors(validationErrors);
    setApiError("");
    setSuccess("");
    if (Object.keys(validationErrors).length > 0) return;

    savingRef.current = true;
    setSaving(true);
    const profile = Object.fromEntries(
      Object.entries(values).map(([field, value]) => [field, value.trim()]),
    );

    try {
      await updateEmployerProfile(profile);
      setSuccess("Company profile saved.");
    } catch (requestError) {
      setApiError(requestError.message || "Unable to save the company profile.");
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  return (
    <ExperiencePageLayout
      breadcrumbs={[
        { label: "Home", to: "/employer" },
        { label: "Company Profile" },
      ]}
      title="Company Profile"
    >
      <Card className="mt-4 p-5 sm:p-6">
        <div className="mb-5 border-b border-[#e1e6ef] pb-4">
          <h2 className="text-sm font-semibold text-[#172744]">Company details</h2>
          <p className="mt-1 text-sm leading-6 text-slate-600">
            Keep your hospitality organization’s information current for professionals
            and applicants.
          </p>
        </div>

        {loading && (
          <p role="status" className="mb-4 text-sm text-slate-600">
            Loading company profile...
          </p>
        )}
        {apiError && <div className="mb-4"><Alert>{apiError}</Alert></div>}
        {success && <div className="mb-4"><Alert type="success">{success}</Alert></div>}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            {TEXT_FIELDS.map((field) => (
              <Input
                key={field.name}
                id={`employer-${field.name}`}
                name={field.name}
                label={field.label}
                type={field.type || "text"}
                value={values[field.name]}
                onChange={handleChange}
                disabled={loading}
                maxLength={field.maxLength}
                required={field.required}
                error={errors[field.name]}
                autoComplete={field.name === "contact_phone" ? "tel" : undefined}
              />
            ))}
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="employer-description" className="text-sm font-medium text-slate-700">
              Description
            </label>
            <textarea
              id="employer-description"
              name="description"
              rows={5}
              maxLength={5000}
              value={values.description}
              onChange={handleChange}
              disabled={loading}
              aria-invalid={errors.description ? "true" : "false"}
              aria-describedby={errors.description ? "employer-description-error" : undefined}
              className={`w-full rounded-lg border bg-white px-3 py-2 text-base text-slate-900 outline-none placeholder:text-slate-400 focus:border-brand-600 focus:ring-2 focus:ring-brand-100 ${
                errors.description ? "border-red-500" : "border-slate-300"
              }`}
              placeholder="Share a short introduction to your organization."
            />
            {errors.description && (
              <p id="employer-description-error" className="text-sm text-red-600">
                {errors.description}
              </p>
            )}
            <p className="text-right text-xs text-slate-500">
              {values.description.length}/5000
            </p>
          </div>

          <div className="flex justify-end border-t border-[#e1e6ef] pt-4">
            <Button type="submit" disabled={loading || saving} className="min-h-10 px-4 text-sm">
              {saving ? "Saving..." : "Save company profile"}
            </Button>
          </div>
        </form>
      </Card>
    </ExperiencePageLayout>
  );
}
