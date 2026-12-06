import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { MdOutlineVideoCall, MdEdit } from "react-icons/md";
import api, { getErrorMessage } from "../api/axios.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import Avatar from "../components/Avatar.jsx";
import Loader from "../components/Loader.jsx";
import VideoCard from "../components/VideoCard.jsx";
import VideoFormModal from "../components/VideoFormModal.jsx";
import ChannelForm from "../components/ChannelForm.jsx";
import Modal from "../components/Modal.jsx";
import { formatCount } from "../utils/format.js";
import "./Channel.css";

const TABS = ["Videos", "About"];

const Channel = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const { isAuthenticated, user } = useAuth();
  const toast = useToast();

  const [data, setData] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("Videos");
  const [sort, setSort] = useState("latest");
  const [videoModal, setVideoModal] = useState(null); // null | "new" | video object
  const [editChannel, setEditChannel] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    setError("");
    return api
      .get(`/channels/${id}`)
      .then(({ data: res }) => setData(res))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    load();
  }, [load, user?._id]);

  useEffect(() => {
    api
      .get("/videos/categories")
      .then(({ data: res }) => setCategories(res.categories))
      .catch(() => {});
  }, []);

  // The header "Create" button links here with ?upload=1 to open the upload dialog.
  useEffect(() => {
    if (params.get("upload") && data?.isOwner) {
      setVideoModal("new");
      params.delete("upload");
      setParams(params, { replace: true });
    }
  }, [params, data, setParams]);

  if (loading && !data) return <Loader />;
  if (error) {
    return (
      <div className="page-center">
        <h2>Channel not found</h2>
        <p>{error}</p>
        <Link to="/" className="pill-btn dark">
          Go home
        </Link>
      </div>
    );
  }
  if (!data) return null;

  const { channel, videos, isOwner, isSubscribed } = data;

  const sorted = [...videos].sort((a, b) => {
    if (sort === "popular") return b.views - a.views;
    if (sort === "oldest") return new Date(a.uploadDate) - new Date(b.uploadDate);
    return new Date(b.uploadDate) - new Date(a.uploadDate);
  });

  const onVideoSaved = (video, isEdit) => {
    setData((d) => ({
      ...d,
      videos: isEdit
        ? d.videos.map((v) => (v._id === video._id ? video : v))
        : [video, ...d.videos],
    }));
    if (!categories.includes(video.category)) setCategories((c) => [...c, video.category]);
    setVideoModal(null);
    toast(isEdit ? "Video updated" : "Video published");
  };

  const deleteVideo = async (video) => {
    if (!window.confirm(`Delete "${video.title}"? This also removes its comments.`)) return;
    try {
      await api.delete(`/videos/${video._id}`);
      setData((d) => ({ ...d, videos: d.videos.filter((v) => v._id !== video._id) }));
      toast("Video deleted");
    } catch (err) {
      toast(getErrorMessage(err));
    }
  };

  const saveChannel = async (form) => {
    const { data: res } = await api.put(`/channels/${channel._id}`, form);
    setData((d) => ({ ...d, channel: { ...d.channel, ...res.channel, owner: d.channel.owner } }));
    setEditChannel(false);
    toast("Channel updated");
  };

  const toggleSubscribe = async () => {
    if (!isAuthenticated) {
      navigate("/login", { state: { from: `/channel/${id}` } });
      return;
    }
    try {
      const { data: res } = await api.put(`/channels/${channel._id}/subscribe`);
      setData((d) => ({
        ...d,
        isSubscribed: res.isSubscribed,
        channel: { ...d.channel, subscribers: res.subscribers },
      }));
    } catch (err) {
      toast(getErrorMessage(err));
    }
  };

  return (
    <div className="channel-page">
      <div
        className="channel-banner"
        style={channel.channelBanner ? { backgroundImage: `url("${channel.channelBanner}")` } : undefined}
      />

      <div className="channel-head">
        <Avatar
          src={channel.channelAvatar}
          name={channel.channelName}
          size={160}
          className="channel-avatar"
        />
        <div className="channel-info">
          <h1>{channel.channelName}</h1>
          <p className="channel-sub">
            <strong>@{channel.handle}</strong> &bull; {formatCount(channel.subscribers)} subscribers
            &bull; {videos.length} video{videos.length === 1 ? "" : "s"}
          </p>
          {channel.description && (
            <p className="channel-desc clamp-2" onClick={() => setTab("About")}>
              {channel.description}
            </p>
          )}
          <div className="channel-buttons">
            {isOwner ? (
              <>
                <button className="pill-btn" onClick={() => setEditChannel(true)}>
                  <MdEdit /> Customise channel
                </button>
                <button className="pill-btn dark" onClick={() => setVideoModal("new")}>
                  <MdOutlineVideoCall size={20} /> Upload video
                </button>
              </>
            ) : (
              <button
                className={`pill-btn ${isSubscribed ? "" : "dark"}`}
                onClick={toggleSubscribe}
              >
                {isSubscribed ? "Subscribed" : "Subscribe"}
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="channel-tabs" role="tablist">
        {TABS.map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            className={tab === t ? "active" : ""}
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "Videos" && (
        <div className="channel-videos">
          {videos.length > 0 && (
            <div className="sort-chips">
              {[
                ["latest", "Latest"],
                ["popular", "Popular"],
                ["oldest", "Oldest"],
              ].map(([key, label]) => (
                <button
                  key={key}
                  className={`chip ${sort === key ? "active" : ""}`}
                  onClick={() => setSort(key)}
                >
                  {label}
                </button>
              ))}
            </div>
          )}

          {videos.length === 0 ? (
            <div className="page-center">
              <h2>{isOwner ? "Upload your first video" : "No videos yet"}</h2>
              {isOwner && (
                <>
                  <p>Paste a YouTube link or a direct video URL to publish it on your channel.</p>
                  <button className="pill-btn blue" onClick={() => setVideoModal("new")}>
                    Upload video
                  </button>
                </>
              )}
            </div>
          ) : (
            <div className="video-grid">
              {sorted.map((v) => (
                <VideoCard
                  key={v._id}
                  video={v}
                  showChannel={false}
                  onEdit={isOwner ? (video) => setVideoModal(video) : undefined}
                  onDelete={isOwner ? deleteVideo : undefined}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "About" && (
        <div className="channel-about">
          <h3>Description</h3>
          <p>{channel.description || "This channel has no description yet."}</p>
          <h3>Stats</h3>
          <ul>
            <li>Created by @{channel.owner?.username}</li>
            <li>Joined {new Date(channel.createdAt).toLocaleDateString()}</li>
            <li>{formatCount(channel.subscribers)} subscribers</li>
            <li>
              {videos.reduce((sum, v) => sum + v.views, 0).toLocaleString()} total views
            </li>
          </ul>
        </div>
      )}

      {videoModal && (
        <VideoFormModal
          video={videoModal === "new" ? null : videoModal}
          channelId={channel._id}
          categories={categories}
          onClose={() => setVideoModal(null)}
          onSaved={onVideoSaved}
        />
      )}

      {editChannel && (
        <Modal title="Customise channel" onClose={() => setEditChannel(false)}>
          <ChannelForm
            initial={channel}
            submitLabel="Save"
            onSubmit={saveChannel}
            onCancel={() => setEditChannel(false)}
          />
        </Modal>
      )}
    </div>
  );
};

export default Channel;
