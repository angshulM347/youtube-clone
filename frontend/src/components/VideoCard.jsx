import { Link } from "react-router-dom";
import { MdEdit, MdDeleteOutline } from "react-icons/md";
import Avatar from "./Avatar.jsx";
import { formatViews, timeAgo } from "../utils/format.js";
import "./VideoCard.css";

// layout: "grid" (home / channel) or "row" (up-next list on the watch page)
// onEdit / onDelete are passed on the owner's channel page to show manage buttons.
const VideoCard = ({ video, layout = "grid", showChannel = true, onEdit, onDelete }) => {
  const channel = video.channel || {};
  const watchUrl = `/watch/${video._id}`;
  const channelUrl = channel._id ? `/channel/${channel._id}` : "#";

  return (
    <article className={`video-card ${layout}`}>
      <Link to={watchUrl} className="thumb-wrap">
        <img src={video.thumbnailUrl} alt={video.title} loading="lazy" className="thumb" />
        {video.duration && <span className="duration">{video.duration}</span>}
      </Link>

      <div className="card-body">
        {showChannel && layout === "grid" && (
          <Link to={channelUrl} className="card-avatar">
            <Avatar src={channel.channelAvatar} name={channel.channelName} size={36} />
          </Link>
        )}
        <div className="card-meta">
          <Link to={watchUrl} className="card-title clamp-2" title={video.title}>
            {video.title}
          </Link>
          {showChannel && (
            <Link to={channelUrl} className="card-channel">
              {channel.channelName}
            </Link>
          )}
          <span className="card-stats">
            {formatViews(video.views)} &bull; {timeAgo(video.uploadDate)}
          </span>
          {video.category && layout === "grid" && !showChannel && (
            <span className="card-category">{video.category}</span>
          )}
        </div>
      </div>

      {(onEdit || onDelete) && (
        <div className="card-actions">
          {onEdit && (
            <button className="pill-btn" onClick={() => onEdit(video)}>
              <MdEdit /> Edit
            </button>
          )}
          {onDelete && (
            <button className="pill-btn danger" onClick={() => onDelete(video)}>
              <MdDeleteOutline /> Delete
            </button>
          )}
        </div>
      )}
    </article>
  );
};

export default VideoCard;
