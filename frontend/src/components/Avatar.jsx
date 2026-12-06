import { useState } from "react";

const COLORS = ["#e91e63", "#9c27b0", "#3f51b5", "#009688", "#ff5722", "#795548", "#607d8b", "#2e7d32"];

const colorFor = (name = "") => {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) hash = (hash * 31 + name.charCodeAt(i)) % 997;
  return COLORS[hash % COLORS.length];
};

// Shows the image if there is one, otherwise a coloured circle with the first letter.
const Avatar = ({ src, name = "?", size = 36, className = "" }) => {
  const [failed, setFailed] = useState(false);
  const style = { width: size, height: size, minWidth: size, borderRadius: "50%" };

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={name}
        style={{ ...style, objectFit: "cover" }}
        className={className}
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    <span
      className={className}
      aria-label={name}
      style={{
        ...style,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        background: colorFor(name),
        color: "#fff",
        fontWeight: 500,
        fontSize: size * 0.45,
        userSelect: "none",
      }}
    >
      {name.charAt(0).toUpperCase()}
    </span>
  );
};

export default Avatar;
