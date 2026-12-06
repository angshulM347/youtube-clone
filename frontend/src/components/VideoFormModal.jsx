import { useState } from "react";
import Modal from "./Modal.jsx";
import api, { getErrorMessage, getFieldErrors } from "../api/axios.js";
import { validateVideoForm } from "../utils/validation.js";
import { getYouTubeId, isValidUrl } from "../utils/format.js";

const OTHER = "__other__";

// Used for both uploading a new video and editing an existing one.
const VideoFormModal = ({ video, channelId, categories, onClose, onSaved }) => {
  const isEdit = Boolean(video);
  const knownCategory = !video || categories.includes(video.category);

  const [form, setForm] = useState({
    title: video?.title || "",
    description: video?.description || "",
    videoUrl: video?.videoUrl || "",
    thumbnailUrl: video?.thumbnailUrl || "",
    category: knownCategory ? video?.category || "" : OTHER,
    customCategory: knownCategory ? "" : video.category,
    duration: video?.duration || "",
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);

  const set = (name, value) => {
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((e) => ({ ...e, [name]: undefined }));
  };

  // Fill in the thumbnail automatically for YouTube links.
  const onVideoUrlBlur = () => {
    const ytId = getYouTubeId(form.videoUrl);
    if (ytId && !form.thumbnailUrl) set("thumbnailUrl", `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`);
  };

  const finalCategory = form.category === OTHER ? form.customCategory.trim() : form.category;

  const submit = async (e) => {
    e?.preventDefault();
    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      videoUrl: form.videoUrl.trim(),
      thumbnailUrl: form.thumbnailUrl.trim(),
      category: finalCategory,
      duration: form.duration.trim(),
    };
    const found = validateVideoForm(payload);
    if (form.category === OTHER && !form.customCategory.trim()) {
      found.customCategory = "Type a category name";
      delete found.category;
    }
    setErrors(found);
    if (Object.keys(found).length) return;

    setSaving(true);
    setServerError("");
    try {
      const { data } = isEdit
        ? await api.put(`/videos/${video._id}`, payload)
        : await api.post("/videos", { ...payload, channelId });
      onSaved(data.video, isEdit);
    } catch (err) {
      setErrors(getFieldErrors(err));
      setServerError(getErrorMessage(err));
      setSaving(false);
    }
  };

  const field = (name, label, props = {}) => (
    <div className={`field ${errors[name] ? "has-error" : ""}`}>
      <label htmlFor={`vf-${name}`}>{label}</label>
      <input
        id={`vf-${name}`}
        value={form[name]}
        onChange={(e) => set(name, e.target.value)}
        {...props}
      />
      {errors[name] && <span className="field-error">{errors[name]}</span>}
    </div>
  );

  return (
    <Modal
      title={isEdit ? "Edit video" : "Upload video"}
      onClose={onClose}
      footer={
        <>
          <button className="pill-btn" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button className="pill-btn blue" onClick={submit} disabled={saving}>
            {saving ? "Saving..." : isEdit ? "Save changes" : "Publish"}
          </button>
        </>
      }
    >
      <form onSubmit={submit} noValidate className="video-form">
        {serverError && <div className="form-alert error">{serverError}</div>}

        {field("title", "Title (required)", { maxLength: 100, placeholder: "Add a title that describes your video" })}

        <div className={`field ${errors.description ? "has-error" : ""}`}>
          <label htmlFor="vf-description">Description</label>
          <textarea
            id="vf-description"
            rows={4}
            value={form.description}
            maxLength={5000}
            onChange={(e) => set("description", e.target.value)}
            placeholder="Tell viewers about your video"
          />
          {errors.description && <span className="field-error">{errors.description}</span>}
        </div>

        {field("videoUrl", "Video URL (YouTube link or direct .mp4)", {
          placeholder: "https://www.youtube.com/watch?v=... or https://.../video.mp4",
          onBlur: onVideoUrlBlur,
        })}
        {field("thumbnailUrl", "Thumbnail URL", { placeholder: "https://.../thumbnail.jpg" })}

        {isValidUrl(form.thumbnailUrl) && (
          <img className="thumb-preview" src={form.thumbnailUrl} alt="Thumbnail preview" />
        )}

        <div className="form-row">
          <div className={`field ${errors.category ? "has-error" : ""}`}>
            <label htmlFor="vf-category">Category (required)</label>
            <select
              id="vf-category"
              value={form.category}
              onChange={(e) => set("category", e.target.value)}
            >
              <option value="">Select a category</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
              <option value={OTHER}>Other (type your own)</option>
            </select>
            {errors.category && <span className="field-error">{errors.category}</span>}
          </div>
          {field("duration", "Duration (optional)", { placeholder: "e.g. 12:34", maxLength: 10 })}
        </div>

        {form.category === OTHER &&
          field("customCategory", "New category name", { maxLength: 30, placeholder: "e.g. Fitness" })}
      </form>
    </Modal>
  );
};

export default VideoFormModal;
