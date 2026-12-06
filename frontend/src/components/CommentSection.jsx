import { useEffect, useState } from "react";
import api, { getErrorMessage } from "../api/axios.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import Avatar from "./Avatar.jsx";
import CommentItem, { SignInPrompt } from "./CommentItem.jsx";
import "./CommentSection.css";

// Full CRUD for comments on one video.
const CommentSection = ({ videoId }) => {
  const { user, isAuthenticated } = useAuth();
  const toast = useToast();
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState("");
  const [focused, setFocused] = useState(false);
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    api
      .get(`/videos/${videoId}/comments`)
      .then(({ data }) => !ignore && setComments(data.comments))
      .catch(() => !ignore && setComments([]))
      .finally(() => !ignore && setLoading(false));
    return () => {
      ignore = true;
    };
  }, [videoId]);

  const addComment = async (e) => {
    e.preventDefault();
    if (!text.trim()) {
      setError("Comment cannot be empty");
      return;
    }
    setPosting(true);
    try {
      const { data } = await api.post(`/videos/${videoId}/comments`, { text: text.trim() });
      setComments((list) => [data.comment, ...list]);
      setText("");
      setFocused(false);
      setError("");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setPosting(false);
    }
  };

  const saveComment = async (id, newText) => {
    try {
      const { data } = await api.put(`/comments/${id}`, { text: newText });
      setComments((list) => list.map((c) => (c._id === id ? data.comment : c)));
      toast("Comment updated");
      return true;
    } catch (err) {
      toast(getErrorMessage(err));
      return false;
    }
  };

  const deleteComment = async (id) => {
    try {
      await api.delete(`/comments/${id}`);
      setComments((list) => list.filter((c) => c._id !== id));
      toast("Comment deleted");
    } catch (err) {
      toast(getErrorMessage(err));
    }
  };

  return (
    <section className="comments">
      <h3>
        {comments.length} Comment{comments.length === 1 ? "" : "s"}
      </h3>

      {isAuthenticated ? (
        <form className="comment-form" onSubmit={addComment}>
          <Avatar src={user.avatar} name={user.username} size={40} />
          <div className="comment-input">
            <input
              type="text"
              placeholder="Add a comment..."
              value={text}
              maxLength={1000}
              onFocus={() => setFocused(true)}
              onChange={(e) => {
                setText(e.target.value);
                setError("");
              }}
              aria-label="Add a comment"
            />
            {error && <span className="field-error">{error}</span>}
            {(focused || text) && (
              <div className="comment-form-actions">
                <button
                  type="button"
                  className="pill-btn"
                  onClick={() => {
                    setText("");
                    setFocused(false);
                    setError("");
                  }}
                >
                  Cancel
                </button>
                <button type="submit" className="pill-btn blue" disabled={posting || !text.trim()}>
                  {posting ? "Posting..." : "Comment"}
                </button>
              </div>
            )}
          </div>
        </form>
      ) : (
        <SignInPrompt />
      )}

      {loading ? (
        <p className="muted">Loading comments...</p>
      ) : (
        <div className="comment-list">
          {comments.map((c) => (
            <CommentItem
              key={c._id}
              comment={c}
              isOwn={Boolean(user) && c.user?._id === user._id}
              onSave={saveComment}
              onDelete={deleteComment}
            />
          ))}
          {comments.length === 0 && <p className="muted">No comments yet. Be the first!</p>}
        </div>
      )}
    </section>
  );
};

export default CommentSection;
