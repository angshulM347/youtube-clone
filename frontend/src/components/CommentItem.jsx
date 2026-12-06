import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { MdMoreVert, MdEdit, MdDeleteOutline } from "react-icons/md";
import Avatar from "./Avatar.jsx";
import { timeAgo } from "../utils/format.js";

const CommentItem = ({ comment, isOwn, onSave, onDelete }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(comment.text);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const onClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const startEdit = () => {
    setText(comment.text);
    setEditing(true);
    setMenuOpen(false);
  };

  const save = async () => {
    if (!text.trim()) {
      setError("Comment cannot be empty");
      return;
    }
    setBusy(true);
    const ok = await onSave(comment._id, text.trim());
    setBusy(false);
    if (ok) {
      setEditing(false);
      setError("");
    }
  };

  const remove = async () => {
    setMenuOpen(false);
    if (window.confirm("Delete this comment permanently?")) await onDelete(comment._id);
  };

  const user = comment.user || {};

  return (
    <div className="comment">
      <Avatar src={user.avatar} name={user.username} size={40} />
      <div className="comment-main">
        <div className="comment-head">
          <strong>@{user.username}</strong>
          <span>
            {timeAgo(comment.createdAt)}
            {comment.edited && " (edited)"}
          </span>
        </div>

        {editing ? (
          <div className="comment-edit">
            <textarea
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                setError("");
              }}
              rows={2}
              maxLength={1000}
              autoFocus
            />
            {error && <span className="field-error">{error}</span>}
            <div className="comment-edit-actions">
              <button className="pill-btn" onClick={() => setEditing(false)} disabled={busy}>
                Cancel
              </button>
              <button
                className="pill-btn blue"
                onClick={save}
                disabled={busy || text.trim() === comment.text}
              >
                Save
              </button>
            </div>
          </div>
        ) : (
          <p className="comment-text">{comment.text}</p>
        )}
      </div>

      {isOwn && !editing && (
        <div className="comment-menu" ref={menuRef}>
          <button
            className="icon-btn"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Comment actions"
          >
            <MdMoreVert />
          </button>
          {menuOpen && (
            <div className="menu-pop">
              <button onClick={startEdit}>
                <MdEdit /> Edit
              </button>
              <button onClick={remove}>
                <MdDeleteOutline /> Delete
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export const SignInPrompt = () => (
  <p className="comment-signin">
    <Link to="/login">Sign in</Link> to add a comment.
  </p>
);

export default CommentItem;
