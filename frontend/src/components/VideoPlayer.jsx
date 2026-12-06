import { getYouTubeId } from "../utils/format.js";

// Plays YouTube links in an embedded player and anything else (mp4/webm) natively.
const VideoPlayer = ({ url, poster, title }) => {
  const ytId = getYouTubeId(url);

  if (ytId) {
    return (
      <div className="player">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${ytId}?autoplay=1&rel=0`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  }

  return (
    <div className="player">
      <video key={url} src={url} poster={poster} controls autoPlay playsInline>
        Your browser does not support HTML5 video.
      </video>
    </div>
  );
};

export default VideoPlayer;
