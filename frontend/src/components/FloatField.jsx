import { MdErrorOutline } from "react-icons/md";

// Outlined input with a floating label (Google account style).
// placeholder=" " is required for the :placeholder-shown CSS trick.
const FloatField = ({ id, label, error, type = "text", ...props }) => (
  <div className={`float-field ${error ? "has-error" : ""}`}>
    <input
      id={id}
      name={id}
      type={type}
      placeholder=" "
      aria-invalid={Boolean(error)}
      aria-describedby={error ? `${id}-error` : undefined}
      {...props}
    />
    <label htmlFor={id}>{label}</label>
    {error && (
      <span className="field-error" id={`${id}-error`}>
        <MdErrorOutline /> {error}
      </span>
    )}
  </div>
);

export default FloatField;
