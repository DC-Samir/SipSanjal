import { useState } from "react";
import Button from "../ui/Button";
import Input from "../ui/Input";

const EMPTY_CREDENTIAL = {
  credential_name: "",
  issuing_organization: "",
  issue_date: "",
  expiry_date: "",
  credential_id: "",
  credential_url: "",
  description: "",
};

function getDateInputValue(value) {
  return value ? String(value).slice(0, 10) : "";
}

export default function CredentialForm({
  credential,
  saving,
  error,
  onCancel,
  onSubmit,
}) {
  const [values, setValues] = useState(() =>
    credential
      ? {
          credential_name: credential.credential_name || "",
          issuing_organization: credential.issuing_organization || "",
          issue_date: getDateInputValue(credential.issue_date),
          expiry_date: getDateInputValue(credential.expiry_date),
          credential_id: credential.credential_id || "",
          credential_url: credential.credential_url || "",
          description: credential.description || "",
        }
      : EMPTY_CREDENTIAL,
  );

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    // Optional values are sent as empty strings; the API normalizes them to null.
    onSubmit({
      ...values,
      credential_name: values.credential_name.trim(),
      issuing_organization: values.issuing_organization.trim(),
      credential_id: values.credential_id.trim(),
      credential_url: values.credential_url.trim(),
      description: values.description.trim(),
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          id="credential-name"
          name="credential_name"
          label="Credential name"
          value={values.credential_name}
          onChange={handleChange}
          maxLength={150}
          required
        />
        <Input
          id="credential-issuer"
          name="issuing_organization"
          label="Issuing organization"
          value={values.issuing_organization}
          onChange={handleChange}
          maxLength={150}
          required
        />
        <Input
          id="credential-issue-date"
          name="issue_date"
          label="Issue date"
          type="date"
          value={values.issue_date}
          onChange={handleChange}
          required
        />
        <Input
          id="credential-expiry-date"
          name="expiry_date"
          label="Expiry date (optional)"
          type="date"
          value={values.expiry_date}
          onChange={handleChange}
          min={values.issue_date || undefined}
        />
        <Input
          id="credential-reference"
          name="credential_id"
          label="Credential ID (optional)"
          value={values.credential_id}
          onChange={handleChange}
          maxLength={100}
        />
        <Input
          id="credential-url"
          name="credential_url"
          label="Credential URL (optional)"
          type="url"
          value={values.credential_url}
          onChange={handleChange}
          maxLength={2048}
          placeholder="https://"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="credential-description" className="text-sm font-medium text-slate-700">
          Description (optional)
        </label>
        <textarea
          id="credential-description"
          name="description"
          rows={4}
          maxLength={4000}
          value={values.description}
          onChange={handleChange}
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 outline-none placeholder:text-slate-400 focus:border-brand-600 focus:ring-2 focus:ring-brand-100"
          placeholder="Add a short note about this credential"
        />
      </div>

      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}

      <div className="flex flex-wrap justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? "Saving..." : credential ? "Save changes" : "Add credential"}
        </Button>
      </div>
    </form>
  );
}
