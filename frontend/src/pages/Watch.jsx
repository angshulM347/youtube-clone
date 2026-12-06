import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { BiLike, BiSolidLike, BiDislike, BiSolidDislike } from "react-icons/bi";
import { PiShareFat } from "react-icons/pi";
import api, { getErrorMessage } from "../api/axios.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import VideoPlayer from "../components/VideoPlayer.jsx";
import VideoCard from "../components/VideoCard.jsx";
import CommentSection from "../components/CommentSection.jsx";
import Avatar from "../components/Avatar.jsx";
import Loader from "../components/Loader.jsx";
import { formatCount, formatDate, timeAgo } from "../utils/format.js";
import "./Watch.css";

const Watch = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const toast = useToast();

  const [video, setVideo] = useState(null);
  const [related, setRelated] = useState([]);
  const [subscribed, setSubscribed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expanded, setExpanded] = useState(false);
  const [voting, setVoting] = useState(false);
  const viewed = useRef(null);

  // Load the video and the up-next list.
  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError("");
    setExpanded(false);

    api
      .get(`/videos/${id}`)
      .then(async ({ data }) => {
        if (ignore) return;
        setVideo(data.video);
        setSubscribed(data.isSubscribed);
        const { data: list } = await api.get("/videos");
        if (ignore) return;
        const others = list.videos.filter((v) => v._id !== id);
        // Same-category videos first, then everything else.
        others.sort(
          (a, b) => (b.category === data.video.category) - (a.category === data.video.category)
        );
        setRelated(others.slice(0, 20));
      })
      .catch((err) => !ignore && setError(getErrorMessage(err)))
      .finally(() => !ignore && setLoading(false));

    return () => {
      ignore = true;
    };
  }, [id, user?._id]);

  // Count one view per page visit (the ref stops StrictMode double counting).
  useEffect(() => {
    if (viewed.current === id) return;
    viewed.current = id;
    api
      .post(`/videos/${id}/view`)
      .then(({ data }) => setVideo((v) => (v && v._id === id ? { ...v, views: data.views } : v)))
      .catch(() => {});
  }, [id]);

  const requireLogin = () => {
    if (isAuthenticated) return false;
    navigate("/login", { state: { from: `/watch/${id}` } });
    return true;
  };

  const vote = async (type) => {
    if (requireLogin() || voting) return;
    setVoting(true);
    try {
      const { data } = await api.put(`/videos/${id}/${type}`);
      setVideo((v) => ({ ...v, ...data }));
    } catch (err) {
      toast(getErrorMessage(err));
    } finally {
      setVoting(false);
    }
  };

  const toggleSubscribe = async () => {
    if (requireLogin()) return;
    try {
      const { data } = await api.put(`/channels/${video.channel._id}/subscribe`);
      setSubscribed(data.isSubscribed);
      setVideo((v) => ({ ...v, channel: { ...v.channel, subscribers: data.subscribers } }));
      toast(data.isSubscribed ? "Subscription added" : "Subscription removed");
    } catch (err) {
      toast(getErrorMessage(err));
    }
  };

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast("Link copied to clipboard");
    } catch {
      toast(window.location.href);
    }
  };

  if (loading && !video) return <Loader />;
  if (error) {
    return (
      <div className="page-center">
        <h2>This video isn&apos;t available</h2>
        <p>{error}</p>
        <Link to="/" className="pill-btn dark">
          Go home
        </Link>
      </div>
    );
  }
  if (!video) return null;

  const channel = video.channel || {};
  const isOwner = user && String(channel.owner) === String(user._id);

  return (
    <div className="watch">
      <div className="watch-main">
        <VideoPlayer url={video.videoUrl} poster={video.thumbnailUrl} title={video.title} />

        <h1 className="watch-title">{video.title}</h1>

        <div className="watch-bar">
          <div className="watch-channel">
            <Link to={`/channel/${channel._id}`}>
              <Avatar src={channel.channelAvatar} name={channel.channelName} size={40} />
            </Link>
            <div className="watch-channel-text">
              <Link to={`/channel/${channel._id}`} className="watch-channel-name">
                {channel.channelName}
              </Link>
              <span>{formatCount(channel.subscribers)} subscribers</span>
            </div>
            {isOwner ? (
              <Link to={`/channel/${channel._id}`} className="pill-btn">
                Manage videos
              </Link>
            ) : (
              <button
                className={`pill-btn ${subscribed ? "" : "dark"}`}
                onClick={toggleSubscribe}
              >
                {subscribed ? "Subscribed" : "Subscribe"}
              </button>
            )}
          </div>

          <div className="watch-actions">
            <div className="vote-pill">
              <button
                onClick={() => vote("like")}
                disabled={voting}
                aria-pressed={video.likedByMe}
                aria-label="Like this video"
              >
                {video.likedByMe ? <BiSolidLike /> : <BiLike />}
                <span>{formatCount(video.likes)}</span>
              </button>
              <span className="divider" />
              <button
                onClick={() => vote("dislike")}
                disabled={voting}
                aria-pressed={video.dislikedByMe}
                aria-label="Dislike this video"
              >
                {video.dislikedByMe ? <BiSolidDislike /> : <BiDislike />}
                <span>{formatCount(video.dislikes)}</span>
              </button>
            </div>
            <button className="pill-btn" onClick={share}>
              <PiShareFat size={20} /> Share
            </button>
          </div>
        </div>

        <div
          className={`description ${expanded ? "open" : ""}`}
          onClick={() => !expanded && setExpanded(true)}
        >
          <div className="description-stats">
            {video.views.toLocaleString()} views &nbsp;
            <span title={formatDate(video.uploadDate)}>{timeAgo(video.uploadDate)}</span>
            &nbsp;
            <Link
              to={`/?category=${encodeURIComponent(video.category)}`}
              className="tag"
              onClick={(e) => e.stopPropagation()}
            >
              #{video.category}
            </Link>
          </div>
          <p className="description-text">{video.description || "No description."}</p>
          <button
            className="more-btn"
            onClick={(e) => {
              e.stopPropagation();
              setExpanded((x) => !x);
            }}
          >
            {expanded ? "Show less" : "...more"}
          </button>
        </div>

        <CommentSection videoId={video._id} />
      </div>

      <aside className="watch-side">
        {related.map((v) => (
          <VideoCard key={v._id} video={v} layout="row" />
        ))}
      </aside>
    </div>
  );
};

export default Watch;
