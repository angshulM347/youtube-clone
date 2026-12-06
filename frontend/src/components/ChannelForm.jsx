import { useState } from "react";
import { validateChannelForm } from "../utils/validation.js";
import { getErrorMessage, getFieldErrors } from "../api/axios.js";

// Shared by the "Create channel" page and the "Customize channel" modal.
const ChannelForm = ({ initial = {}, submitLabel, onSubmit, onCancel, formId }) => {
  const [form, setForm] = useState({
    channelName: initial.channelName || "",
    description: initial.description || "",
    channelBanner: initial.channelBanner || "",
    channelAvatar: initial.channelAvatar || "",
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);

  const set = (name, value) => {
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((e) => ({ ...e, [name]: undefined }));
  };

  const submit = async (e) => {
    e.preventDefault();
    const found = validateChannelForm(form);
    setErrors(found);
    if (Object.keys(found).length) return;

    setSaving(true);
    setServerError("");
    try {
      await onSubmit({
        channelName: form.channelName.trim(),
        description: form.description.trim(),
        channelBanner: form.channelBanner.trim(),
        channelAvatar: form.channelAvatar.trim(),
      });
    } catch (err) {
      setErrors(getFieldErrors(err));
      setServerError(getErrorMessage(err));
      setSaving(false);
    }
  };

  const input = (name, label, props = {}) => (
    <div className={`field ${errors[name] ? "has-error" : ""}`}>
      <label htmlFor={`cf-${name}`}>{label}</label>
      <input
        id={`cf-${name}`}
        value={form[name]}
        onChange={(e) => set(name, e.target.value)}
        {...props}
      />
      {errors[name] && <span className="field-error">{errors[name]}</span>}
    </div>
  );

  return (
    <form id={formId} onSubmit={submit} noValidate>
      {serverError && <div className="form-alert error">{serverError}</div>}
      {input("channelName", "Channel name (required)", { maxLength: 50, placeholder: "e.g. Code with John" })}
      <div className={`field ${errors.description ? "has-error" : ""}`}>
        <label htmlFor="cf-description">Description</label>
        <textarea
          id="cf-description"
          rows={4}
          maxLength={1000}
          value={form.description}
          onChange={(e) => set("description", e.target.value)}
          placeholder="Tell viewers what your channel is about"
        />
        {errors.description && <span className="field-error">{errors.description}</span>}
      </div>
      {input("channelBanner", "Banner image URL (optional)", { placeholder: "https://..." })}
      {input("channelAvatar", "Channel picture URL (optional)", { placeholder: "https://..." })}

      <div className="form-actions">
        {onCancel && (
          <button type="button" className="pill-btn" onClick={onCancel} disabled={saving}>
            Cancel
          </button>
        )}
        <button type="submit" className="pill-btn blue" disabled={saving}>
          {saving ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
};

export default ChannelForm;
