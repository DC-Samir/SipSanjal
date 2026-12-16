import { useState } from "react";
import { Link } from "react-router-dom";
import Alert from "./ui/Alert";
import Button from "./ui/Button";
import Input from "./ui/Input";

const requiredTextFields = [
  ["job_title", "Job title"],
  ["company_name", "Company name"],
  ["department", "Department"],
  ["country", "Country"],
  ["responsibilities", "Responsibilities"],
];

function toFormValues(experience = {}) {
  return {
    job_title: experience.job_title || "",
    company_name: experience.company_name || "",
    department: experience.department || "",
    country: experience.country || "",
    start_date: experience.start_date
      ? String(experience.start_date).slice(0, 10)
      : "",
    end_date: experience.end_date ? String(experience.end_date).slice(0, 10) : "",
    currently_working: Boolean(experience.currently_working),
    responsibilities: experience.responsibilities || "",
    skills: Array.isArray(experience.skills)
      ? experience.skills.join(", ")
      : "",
    certifications: Array.isArray(experience.certifications)
      ? experience.certifications.join(", ")
      : "",
  };
}

function isValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}

function getValidationErrors(values) {
  const errors = {};
  for (const [field, label] of requiredTextFields) {
    if (!values[field].trim()) errors[field] = `${label} is required`;
  }

  if (!isValidDate(values.start_date)) {
    errors.start_date = "A valid start date is required";
  }
  if (values.end_date && !isValidDate(values.end_date)) {
    errors.end_date = "End date must be a valid date";
  } else if (values.end_date && values.end_date < values.start_date) {
    errors.end_date = "End date cannot be earlier than start date";
  }
  if (values.currently_working && values.end_date) {
    errors.end_date = "End date must be empty when currently working";
  }

  return errors;
}

function toStringArray(value) {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function toExperiencePayload(values) {
  return {
    job_title: values.job_title.trim(),
    company_name: values.company_name.trim(),
    department: values.department.trim(),
    country: values.country.trim(),
    start_date: values.start_date,
    end_date: values.currently_working ? null : values.end_date || null,
    currently_working: values.currently_working,
    responsibilities: values.responsibilities.trim(),
    skills: toStringArray(values.skills),
    certifications: toStringArray(values.certifications),
  };
}

export default function ExperienceForm({
  initialValues,
  onSubmit,
  submitting = false,
  serverError = "",
  submitLabel = "Save experience",
}) {
  const [values, setValues] = useState(() => toFormValues(initialValues));
  const [errors, setErrors] = useState({});

  function handleChange(event) {
    const { name, type, checked, value } = event.target;
    setValues((currentValues) => ({
      ...currentValues,
      [name]: type === "checkbox" ? checked : value,
      ...(name === "currently_working" && checked ? { end_date: "" } : {}),
    }));
    setErrors((currentErrors) => ({
      ...currentErrors,
      [name]: "",
      ...(name === "start_date" ||
      (name === "currently_working" && checked)
        ? { end_date: "" }
        : {}),
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const validationErrors = getValidationErrors(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;
    await onSubmit(toExperiencePayload(values));
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="mt-4 rounded-xl border border-[#e1e6ef] bg-white p-4 shadow-sm sm:p-6"
    >
      {serverError && (
        <div className="mb-4">
          <Alert>{serverError}</Alert>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          id="job_title"
          name="job_title"
          label="Job title"
          value={values.job_title}
          onChange={handleChange}
          error={errors.job_title}
          required
        />
        <Input
          id="company_name"
          name="company_name"
          label="Company name"
          value={values.company_name}
          onChange={handleChange}
          error={errors.company_name}
          required
        />
        <Input
          id="department"
          name="department"
          label="Department"
          value={values.department}
          onChange={handleChange}
          error={errors.department}
          required
        />
        <Input
          id="country"
          name="country"
          label="Country"
          value={values.country}
          onChange={handleChange}
          error={errors.country}
          required
        />
        <Input
          id="start_date"
          name="start_date"
          type="date"
          label="Start date"
          value={values.start_date}
          onChange={handleChange}
          error={errors.start_date}
          required
        />
        <Input
          id="end_date"
          name="end_date"
          type="date"
          label="End date"
          value={values.end_date}
          onChange={handleChange}
          error={errors.end_date}
          min={values.start_date || undefined}
          disabled={values.currently_working}
        />
      </div>

      <label className="mt-4 flex w-fit items-center gap-2 text-sm font-medium text-slate-700">
        <input
          type="checkbox"
          name="currently_working"
          checked={values.currently_working}
          onChange={handleChange}
          className="size-4 rounded border-slate-300 accent-[#14325C]"
        />
        I currently work here
      </label>

      <div className="mt-4 flex flex-col gap-1.5">
        <label
          htmlFor="responsibilities"
          className="text-sm font-medium text-slate-700"
        >
          Responsibilities
        </label>
        <textarea
          id="responsibilities"
          name="responsibilities"
          value={values.responsibilities}
          onChange={handleChange}
          aria-invalid={errors.responsibilities ? "true" : "false"}
          required
          rows={5}
          className={`w-full rounded-lg border bg-white px-3 py-2 text-base text-slate-900 outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-100 ${
            errors.responsibilities ? "border-red-500" : "border-slate-300"
          }`}
        />
        {errors.responsibilities && (
          <p className="text-sm text-red-600">{errors.responsibilities}</p>
        )}
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Input
            id="skills"
            name="skills"
            label="Skills"
            value={values.skills}
            onChange={handleChange}
            placeholder="e.g. Guest relations, Opera PMS"
          />
          <p className="text-xs text-slate-500">
            Optional. Separate skills with commas.
          </p>
        </div>
        <div className="flex flex-col gap-1.5">
          <Input
            id="certifications"
            name="certifications"
            label="Certifications"
            value={values.certifications}
            onChange={handleChange}
            placeholder="e.g. Food safety, First aid"
          />
          <p className="text-xs text-slate-500">
            Optional. Separate certifications with commas.
          </p>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap justify-end gap-3 border-t border-[#e1e6ef] pt-4">
        <Button
          as={Link}
          to="/experiences"
          variant="outline"
          className="min-h-10 px-4 text-sm"
        >
          Cancel
        </Button>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex min-h-10 items-center justify-center rounded-lg bg-[#14325C] px-4 text-sm font-semibold text-white hover:bg-[#102947] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
}
