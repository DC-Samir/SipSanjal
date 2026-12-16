const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const REQUIRED_TEXT_FIELDS = [
  ["country", "Country"],
  ["company_name", "Company name"],
  ["department", "Department"],
  ["job_title", "Job title"],
  ["responsibilities", "Responsibilities"],
];
const ARRAY_FIELDS = ["skills", "certifications"];

function isValidDate(value) {
  if (
    typeof value !== "string" ||
    !ISO_DATE_REGEX.test(value) ||
    Number(value.slice(0, 4)) < 1
  ) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);
  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}

export function validateExperience(body) {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return "Experience details are required";
  }

  for (const [field, label] of REQUIRED_TEXT_FIELDS) {
    if (typeof body[field] !== "string" || !body[field].trim()) {
      return `${label} is required`;
    }
  }

  if (!isValidDate(body.start_date)) {
    return "A valid start date is required";
  }

  const endDate = body.end_date === "" ? null : body.end_date;
  if (
    endDate !== undefined &&
    endDate !== null &&
    !isValidDate(endDate)
  ) {
    return "End date must be a valid date";
  }

  if (endDate && endDate < body.start_date) {
    return "End date cannot be earlier than start date";
  }

  if (
    body.currently_working !== undefined &&
    typeof body.currently_working !== "boolean"
  ) {
    return "Currently working must be a boolean";
  }

  if ((body.currently_working ?? false) && endDate != null) {
    return "End date must be empty when currently working";
  }

  for (const field of ARRAY_FIELDS) {
    if (
      body[field] !== undefined &&
      (!Array.isArray(body[field]) ||
        body[field].some(
          (value) => typeof value !== "string" || !value.trim(),
        ))
    ) {
      return `${field} must be an array of non-empty strings`;
    }
  }

  return null;
}
